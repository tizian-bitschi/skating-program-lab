<script setup lang="ts">
import ActionIcon from './ActionIcon.vue';
import {assessmentInput} from './library-assessments';
import ProgramLibrary from './ProgramLibrary.vue';
import TrainingSheet from './TrainingSheet.vue';
import StepGenerator from './StepGenerator.vue';
import {categorySummary} from './category-summary';
import {appText} from './app-text';
import {usePlanHistory} from './plan-history';
import {restoreOccurrences} from './program-entries';
import {abilityText} from './ability-text';
import SourceReference from './SourceReference.vue';
import {connectionIdentity,connectionCode,connectionText} from './connection-text';
import { computed,nextTick,onMounted,onUnmounted,ref,watch } from 'vue';
import ManualEditor from './ManualEditor.vue';
import ConnectionBuilder from './ConnectionBuilder.vue';
import RestrictionList from './RestrictionList.vue';
import SearchRequirements from './SearchRequirements.vue';
import PlanningSearch from './PlanningSearch.vue';
import { type ProgramEntry,type Form,type Profile,type Repertoire,type Limit,emptyLimits,fetchJson,assessProgram } from './api';
import { type Locale,type TextKey,browserLocale,formName,text,keepForSuggestions } from './i18n';
import {parseWorkspace,serializeWorkspace,workspaceKey,workspaceText,type Workspace} from './workspace';
const editor=ref<InstanceType<typeof ManualEditor>>(),entries=ref<ProgramEntry[]>([]),complete=ref(false),excludedConnections=ref<string[]>([]),allowMixedDirections=ref(false);
const exclusionLabels=computed(()=>connectionText[locale.value]);
const exclusionNotice=ref<{key:string;removed:number}| 'undone'>();
const exclusionFeedback=computed(()=>{
 const notice=exclusionNotice.value;if(!notice)return '';if(notice==='undone')return exclusionLabels.value.undone;
 return `${exclusionLabels.value.excluded}: ${connectionCode(notice.key)}. ${exclusionLabels.value.removed}: ${notice.removed}.`;
});
const exclusionUndo=ref<{key:string;before:ProgramEntry[];removed:ProgramEntry[]}>();
function replaceProgram(next:ProgramEntry[]){entries.value=next;editor.value?.editEntries(next);}
const releasedIds=ref(new Set<string>());
watch(entries,(next,previous)=>{
 for(const entry of next){
  if(entry.retained)releasedIds.value.delete(entry.id);
  else if(previous.some(old=>old.id===entry.id && old.retained))releasedIds.value.add(entry.id);
 }
});
function setRequired(id:string,required:boolean){
 replaceProgram(entries.value.map(entry=>entry.id===id?{...entry,retained:required}:entry));
}
function changeExclusions(keys:string[]){
 abilityUndo.value=undefined;abilityNotice.value=undefined;
 const added=keys.filter(key=>!excludedConnections.value.includes(key));
 exclusionUndo.value=undefined;
 if(!added.length)exclusionNotice.value=undefined;
 excludedConnections.value=keys;
 for(const key of added){
  const before=entries.value.map(entry=>({...entry}));
  const removed=before.filter(entry=>connectionIdentity(entry.elementKey)===connectionIdentity(key));
  replaceProgram(before.filter(entry=>!removed.some(item=>item.id===entry.id)));
  exclusionUndo.value={key,before,removed};
  exclusionNotice.value={key,removed:removed.length};
 }
}
function excludeConnection(key:string){
 if(!excludedConnections.value.some(saved=>connectionIdentity(saved)===connectionIdentity(key)))changeExclusions([...excludedConnections.value,key]);
}
async function undoExclusion(){
 const undo=exclusionUndo.value;if(!undo)return;
 const restored=restoreOccurrences(entries.value,undo.before,undo.removed);
 excludedConnections.value=excludedConnections.value.filter(key=>key!==undo.key);
 replaceProgram(restored);exclusionUndo.value=undefined;exclusionNotice.value='undone';
 await nextTick();document.getElementById('exclusion-feedback')?.focus({preventScroll:true});
}
const loadingWorkspace=ref(true),ready=ref(false),storageState=ref<'conflict'|'pending'|'saved'|'access'|'save'|'invalid'|'context'>();
function onProgramChange(next:ProgramEntry[],fullyDescribed:boolean){entries.value=next;complete.value=fullyDescribed;}
const locale=ref<Locale>(browserLocale());
const t=(key:TextKey)=>text(locale.value,key);
const profiles=ref<Profile[]>([]),selected=ref(''),repertoire=ref<Repertoire>(),limits=ref(emptyLimits());
const pending=ref(false),failure=ref(false);let revision=0;
const primaryPanels=['library','program','suggestions'] as const;
const panels=[...primaryPanels,'training','steps','ability','exclusions','sources'] as const;
type Panel=typeof panels[number];
function isPrimary(panel:Panel):panel is typeof primaryPanels[number]{
 return primaryPanels.some(id=>id===panel);
}
const narrow=ref(matchMedia('(max-width:1099px)').matches);
const activePanel=ref<Panel>('program'),search=ref<InstanceType<typeof PlanningSearch>>();
const abilitySettings=ref<HTMLDetailsElement>();
const categoryControl=ref<HTMLSelectElement>();
const phoneLayout=matchMedia('(max-width:1099px)');
const panelCopy={
 en:{
  more:'More options',mixed:'Allow mixed rotation directions within a connection',navigation:'Planning areas',
  ability:'Ability',program:'My program',suggestions:'Suggestions',exclusions:'Exclusions',
  calculate:'Find highest base value',paused:'Paused',
  required:'Which elements stay?',help:'New entries are marked. Clear a mark to allow replacement in suggestions.',
  spins:['No flying entry or change of foot','Change of foot','Flying entry','Flying entry and change of foot'],
  same:'Same direction',both:'Mixed directions allowed'
 },
 de:{
  more:'Weitere Optionen',mixed:'Verschiedene Drehrichtungen in Sprungkombinationen und Sprungsequenzen zulassen',navigation:'Planungsbereiche',
  ability:'Können',program:'Meine Kür',suggestions:'Vorschläge',exclusions:'Ausschlüsse',
  calculate:'Höchsten Basiswert suchen',paused:'Pausiert',
  required:'Welche Elemente bleiben?',help:'Neue Einträge sind markiert. Entferne den Haken, damit Vorschläge den Eintrag ersetzen dürfen.',
  spins:['Ohne Einsprung und Fußwechsel','Mit Fußwechsel','Mit Einsprung','Mit Einsprung und Fußwechsel'],
  same:'Gleiche Drehrichtung',both:'Gemischte Drehrichtungen erlaubt'
 },
 ru:{
  more:'Дополнительные настройки',mixed:'Разрешить разные направления вращения в каскадах и комбинациях',navigation:'Разделы планирования',
  ability:'Навыки',program:'Моя программа',suggestions:'Варианты',exclusions:'Исключения',
  calculate:'Найти максимальную базовую стоимость',paused:'Пауза',
  required:'Какие элементы останутся?',help:'Новые элементы отмечены. Снимите отметку, чтобы разрешить замену в вариантах.',
  spins:['Без прыжка и смены ноги','Со сменой ноги','С прыжка','С прыжка со сменой ноги'],
  same:'Одно направление',both:'Разные направления разрешены'
 }
};
const keepSummary=computed(()=>{
 const codes=entries.value.filter(entry=>entry.retained).map(entry=>entry.code);
 const copy={
  en:['All entries stay','All entries can change','Keep'],
  de:['Alle Elemente bleiben','Alle Elemente sind austauschbar','Bleiben'],
  ru:['Все элементы сохранятся','Все элементы можно заменить','Сохранить']
 }[locale.value];
 if(codes.length===entries.value.length)return copy[0];
 return codes.length?copy[2]+' · '+codes.join(' · '):copy[1];
});
const hasPlan=computed(()=>Boolean(entries.value.length || excludedConnections.value.length || allowMixedDirections.value
 || Object.keys(limits.value.jumps).length || Object.keys(limits.value.spins).length || limits.value.steps
 || Object.keys(limits.value.unlevelledElements).length));
const stageText=computed(()=>({
 de:{name:'Name der Kür',solo:'Nur Solosprünge',soloName:'Solosprünge',assistedSolo:'Kür mit Solosprüngen suchen'},
 en:{name:'Program name',solo:'Solo jumps only',soloName:'Solo jumps',assistedSolo:'Find a program with solo jumps'},
 ru:{name:'Название',solo:'Только отдельные прыжки',soloName:'Отдельные прыжки',assistedSolo:'Подобрать программу с отдельными прыжками'}
}[locale.value]));
const draftName=ref('');
const pathLabels=computed(()=>({
 de:{guide:'Gib deine Elemente in der Reihenfolge ein, in der du sie läufst.',limits:'Welche Elemente kannst du?'},
 en:{guide:'Add your elements in skating order.',limits:'Which elements can you do?'},
 ru:{guide:'Добавьте элементы в порядке исполнения.',limits:'Какие элементы вы выполняете?'}
}[locale.value]));
const panelLabels=computed(()=>panelCopy[locale.value]);
const readingPositions:Partial<Record<Panel,number>>={};
const ui=computed(()=>appText[locale.value]);
const library=ref<InstanceType<typeof ProgramLibrary>>();
const more=ref(false);
const programName=computed(()=>draftName.value.trim()||library.value?.activeName||ui.value.unnamed);
const toast=ref('');
watch(()=>library.value?.error,()=>{toast.value='';});
let toastTimer:ReturnType<typeof setTimeout>;
function notify(text:string){
 clearTimeout(toastTimer);
 toast.value=text;
 toastTimer=setTimeout(()=>{toast.value='';},3500);
}
function savedPanel(state:unknown):Panel|undefined{
 const id=(state as {planningPanel?:unknown}|null)?.planningPanel;
 return panels.find(panel=>panel===id);
}
function comparisonChanged(open:boolean){
 if(open&&!history.state?.comparison){
  history.pushState({planningPanel:'suggestions',comparison:true,fromList:true},'');
 }else if(!open&&history.state?.comparison){
  if(history.state.fromList)history.back();
  else history.replaceState({planningPanel:'suggestions'},'');
 }
}
const originalRestoration=history.scrollRestoration;
activePanel.value=savedPanel(history.state)??'program';

let practiceFromSheet=false;
async function showPanel(panel:Panel,source:'menu'|'history'|'practice'='menu'){
 toast.value='';
 more.value=false;
 const returning=panel==='training'&&activePanel.value==='steps'&&practiceFromSheet;
 practiceFromSheet=source==='practice';
 if(source==='menu'&&panel==='suggestions')settingCaller=undefined;
 const changed=panel!==activePanel.value;
 if(changed)readingPositions[activePanel.value]=window.scrollY;
 if(changed&&source!=='history')history.pushState({planningPanel:panel,comparison:panel==='suggestions'&&!!search.value?.comparisonOpen},'');
 activePanel.value=panel;
 await nextTick();
 if(panel==='ability'&&abilitySettings.value)abilitySettings.value.open=true;
 if(panel==='exclusions'){
  const builder=document.querySelector<HTMLDetailsElement>('#area-exclusions .connection-builder');
  if(builder)builder.open=true;
 }
 window.scrollTo(0,changed?readingPositions[panel]??0:0);
 const button=document.getElementById(returning?'practise-steps':'panel-'+panel);
 const target=button?.getClientRects().length ? button : document.getElementById('panel-more');
 target?.focus({preventScroll:true});
}
const exclusionsBuilder=ref<InstanceType<typeof ConnectionBuilder>>();
let settingCaller:{button:HTMLElement;group:string}|undefined;
async function reviewSetting(panel:'program'|'ability'|'exclusions'|'sources',event:Event,target?:'rotation'|Form|number){
 settingCaller={button:event.currentTarget as HTMLElement,group:panel};
 if(typeof target==='object'){
  activeGroup.value=groups.find(([group])=>formGroups(group).some(part=>part.forms.includes(target)))![0];
 }
 await showPanel(panel);
 if(target==='rotation')document.querySelector<HTMLDetailsElement>('.rotation-options')!.open=true;
 const targets={
  program:'#program',sources:'#area-sources h1',
  exclusions:'#area-exclusions [data-restore], #area-exclusions .connection-builder>summary',
  ability:target==='rotation'?'.rotation-preference input':'.group-selector [aria-pressed=true]'
 };
 const control=typeof target==='object'?document.getElementById('fader-'+target.id):
  typeof target==='number'?document.querySelectorAll<HTMLElement>('#area-exclusions [data-restore]')[target]:
  document.querySelector<HTMLElement>(targets[panel]);
 control?.focus();
 control?.scrollIntoView({block:'center'});
}
async function restorePanel(event:PopStateEvent){
 if(event.state?.picker||editor.value?.pickerOpen)return;
 const panel=savedPanel(event.state);
 if(!panel)return;
 const list=search.value;
 if(panel!==activePanel.value)await showPanel(panel,'history');
 if(panel==='suggestions'&&list){
  if(settingCaller){
   const {button,group}=settingCaller;
   const fallback=document.getElementById('review-'+group)??document.getElementById('suggestions');
   (button.isConnected?button:fallback)?.focus();
  }
  settingCaller=undefined;
  if(event.state?.comparison && list.comparedCount>=2)await list.openComparison();
  else if(list.comparisonOpen)await list.closeComparison();
 }
}
function layoutChanged(){narrow.value=phoneLayout.matches;more.value=false;}
function shortcuts(event:KeyboardEvent){
 if(event.key==='Escape'&&more.value){more.value=false;document.getElementById('panel-more')?.focus();return;}
 if(event.defaultPrevented||event.altKey||!(event.ctrlKey||event.metaKey)||editor.value?.pickerOpen)return;
 if(event.target instanceof HTMLElement&&event.target.closest('input:not([type=checkbox],[type=range]), textarea, [contenteditable]'))return;
 const key=event.key.toLowerCase();
 if(key==='z'||key==='y'){
  event.preventDefault();
  moveHistory(key==='y'||event.shiftKey);
 }
}
function workspaceChanged(event:StorageEvent){
 if(!ready.value||event.storageArea!==localStorage||(event.key!==workspaceKey&&event.key!==null))return;
 ready.value=false;
 storageState.value='conflict';
 toast.value='';
}
onMounted(()=>{
 window.addEventListener('storage',workspaceChanged);
 history.scrollRestoration='manual';
 history.replaceState({planningPanel:activePanel.value},'');
 window.addEventListener('keydown',shortcuts);
 window.addEventListener('popstate',restorePanel);
 phoneLayout.addEventListener('change',layoutChanged);
 if(activePanel.value!=='program')void showPanel(activePanel.value,'history');
});
onUnmounted(()=>{
 window.removeEventListener('storage',workspaceChanged);
 clearTimeout(toastTimer);
 window.removeEventListener('keydown',shortcuts);
 window.removeEventListener('popstate',restorePanel);
 phoneLayout.removeEventListener('change',layoutChanged);
 history.scrollRestoration=originalRestoration;
});
async function calculate(){
 if(search.value)search.value.comparisonOpen=false;
 readingPositions.suggestions=0;
 await showPanel('suggestions');
 await search.value?.calculate();
}
async function adoptProgram(next:ProgramEntry[],position:number){
 abilityUndo.value=undefined;changedAbilityForms.clear();exclusionUndo.value=undefined;
 editor.value?.adoptEntries(next,position);readingPositions.program=0;await showPanel('program');
 document.querySelector<HTMLElement>('[data-testid=adoption-feedback]')?.focus({preventScroll:true});
}
const profile=computed(()=>profiles.value.find(p=>p.context.profile===selected.value));
const rules=computed(()=>profile.value&&categorySummary(locale.value,profile.value.label));
const groups=[['jump','jumps'],['spin','spins'],['other','other']] as const;
function limit(form:Form):Limit|undefined {if(form.family==='jump')return limits.value.jumps[form.id];if(form.family==='spin')return limits.value.spins[form.id];if(form.family==='step')return limits.value.steps;const enabled=limits.value.unlevelledElements[form.id];return enabled===undefined?undefined:{enabled};}
function setLimit(form:Form,value?:Limit){
 if(form.family==='step'){limits.value.steps=value;return;}
 if(form.family==='unlevelled'){if(value)limits.value.unlevelledElements[form.id]=value.enabled;else delete limits.value.unlevelledElements[form.id];return;}
 const settings=form.family==='jump'?limits.value.jumps:limits.value.spins;
 if(value)settings[form.id]=value;else delete settings[form.id];
}
const changedAbilityForms=new Set<string>();
const abilityUndo=ref<{form:Form;previous?:Limit;before:ProgramEntry[];removed:ProgramEntry[]}>();
const abilityNotice=ref<{formId:string;removed:ProgramEntry[]}| 'undone'>();
const abilityLabels=computed(()=>abilityText[locale.value]);
const abilityFeedback=computed(()=>{
 const notice=abilityNotice.value;if(!notice)return '';if(notice==='undone')return abilityLabels.value.undone;
 if(!notice.removed.length)return formName(locale.value,notice.formId);
 return `${abilityLabels.value.changed}: ${formName(locale.value,notice.formId)}. ${abilityLabels.value.removed}: ${notice.removed.length}${notice.removed.length?` (${notice.removed.map(entry=>entry.code).join(', ')})`:''}.`;
});
function commitAbility(form:Form,value:Limit){
 exclusionNotice.value=undefined;
 const previous=limit(form);if(JSON.stringify(previous)===JSON.stringify(value))return;
 abilityUndo.value={form,previous:previous?{...previous}:undefined,before:entries.value.map(entry=>({...entry})),removed:[]};
 abilityNotice.value={formId:form.id,removed:[]};
 if(!value.enabled||previous?.enabled!==false&&value.maximum!==undefined&&(previous?.maximum===undefined||value.maximum<previous.maximum))changedAbilityForms.add(form.id);
 setLimit(form,value);
}
function applyAbilityAssessment(assessment:{personalConflicts:{entryId?:string;translationKey?:string;setting?:string|string[]}[]}){
 if(!changedAbilityForms.size)return;
 const conflicts=assessment.personalConflicts.filter(f=>['disabled','maximum'].includes(f.translationKey??''));
 const settings=(f:typeof conflicts[number])=>Array.isArray(f.setting)?f.setting:[f.setting];
 const removed=entries.value.filter(entry=>conflicts.some(f=>f.entryId===entry.id&&settings(f).some(id=>id&&changedAbilityForms.has(id))));
 const undo=abilityUndo.value;
 if(undo){
  undo.removed=removed.filter(entry=>undo.before.some(original=>original.id===entry.id)&&conflicts.some(f=>f.entryId===entry.id&&settings(f).includes(undo.form.id))&&!conflicts.some(f=>f.entryId===entry.id&&settings(f).some(id=>id!==undo.form.id)));
  abilityNotice.value={formId:undo.form.id,removed};
 }
 changedAbilityForms.clear();
 if(removed.length){mergeRemoval=true;replaceProgram(entries.value.filter(entry=>!removed.some(item=>item.id===entry.id)));}
}
async function undoAbility(){
 const undo=abilityUndo.value;if(!undo)return;
 abilityUndo.value=undefined;setLimit(undo.form,undo.previous);changedAbilityForms.add(undo.form.id);
 replaceProgram(restoreOccurrences(entries.value,undo.before,undo.removed));abilityNotice.value='undone';
 await nextTick();document.getElementById('ability-feedback')?.focus({preventScroll:true});
}
const faderPreview=ref<Record<string,number>>({});
function faderStops(form:Form){return form.family==='unlevelled'?[0]:form.eligibleLevels;}
function faderValue(form:Form){
 if(!form.available)return 0;
 if(faderPreview.value[form.id]!==undefined)return faderPreview.value[form.id]!;
 const setting=limit(form);if(setting?.enabled===false)return 0;
 const stops=faderStops(form);
 const eligible=setting?.maximum===undefined?stops:stops.filter(n=>n<=setting.maximum!);
 return eligible.length?stops.indexOf(eligible[eligible.length-1]!)+1:0;
}
function previewFader(form:Form,event:Event){faderPreview.value[form.id]=Number((event.target as HTMLInputElement).value);}
function fader(form:Form,event:Event){
 const value=Number((event.target as HTMLInputElement).value);delete faderPreview.value[form.id];
 if(value===0){commitAbility(form,{...limit(form),enabled:false});return;}
 const maximum=faderStops(form)[value-1];if(maximum===undefined)return;
 commitAbility(form,{enabled:true,...(form.family==='unlevelled'?{}:{maximum})});
}
function faderKey(form:Form,event:KeyboardEvent){
 if(event.key!=='Home'&&event.key!=='End')return;
 event.preventDefault();
 (event.target as HTMLInputElement).value=String(event.key==='Home'?0:faderStops(form).length);
 fader(form,event);
}
function stopText(form:Form,maximum:number){
 if(form.family==='jump')return [abilityLabels.value.single,abilityLabels.value.double,abilityLabels.value.triple,abilityLabels.value.quadruple,abilityLabels.value.quintuple][maximum-1]??String(maximum);
 return maximum===0?t('basic'):String(maximum);
}
function faderText(form:Form){
 if(!form.available)return t('unavailable');
 const value=faderValue(form);if(value===0)return t('off');
 if(form.family==='unlevelled')return t('on');
 const maximum=faderStops(form)[value-1]!;return `${t('maximum')}: ${stopText(form,maximum)}`;
}
function spinGroup(form:Form){
 const prefix=form.id.replace(/(CoSp|USp|SSp|CSp|LSp)$/,'');
 return (prefix.includes('F')?2:0)+(prefix.includes('C')?1:0);
}
function formGroups(group:string){
 const forms=repertoire.value?.forms??[];
 if(group==='spin')return [...panelLabels.value.spins.map((title,index)=>({
  title,forms:forms.filter(f=>f.family==='spin'&&spinGroup(f)===index)
 })),{title:'',forms:forms.filter(f=>f.id==='ChSp')}];
 return [{title:'',forms:forms.filter(f=>group==='jump'
  ?f.family==='jump'||f.id==='W'
  :f.family==='step'||(f.family==='unlevelled'&&f.id!=='W'&&f.id!=='ChSp'))}];
}
const activeGroup=ref<(typeof groups)[number][0]>('jump');
const mixerText=computed(()=>({
 en:{warning:'Lower limits can remove entries. You can undo the last change.',on:'Enable all',off:'Disable all'},
 de:{warning:'Niedrigere Grenzen können Einträge entfernen. Die letzte Änderung lässt sich rückgängig machen.',on:'Alle an',off:'Alle aus'},
 ru:{warning:'Снижение ограничений может удалить элементы. Последнее изменение можно отменить.',on:'Включить все',off:'Отключить все'}
})[locale.value]);
const availableForms=computed(()=>formGroups(activeGroup.value).flatMap(part=>part.forms).filter(form=>form.available));
const groupUndo=ref<{form:Form;previous?:Limit}[]>();
watch([selected,()=>entries.value.length,abilityNotice,excludedConnections],()=>{groupUndo.value=undefined;},{flush:'sync'});
const canBatch=computed(()=>!entries.value.length&&!abilityUndo.value?.removed.length);
function changeGroup(enabled:boolean){
 if(!canBatch.value||pending.value||failure.value)return;
 const changes=availableForms.value.filter(form=>Boolean(faderValue(form))!==enabled);
 if(!changes.length)return;
 abilityUndo.value=undefined;
 abilityNotice.value=undefined;
 changedAbilityForms.clear();
 groupUndo.value=changes.map(form=>({form,previous:limit(form)}));
 for(const form of changes)setLimit(form,{...limit(form),enabled});
}
function undoGroup(){
 if(!canBatch.value)return;
 for(const {form,previous} of groupUndo.value??[])setLimit(form,previous);
 groupUndo.value=undefined;
}
const activeLimits=computed(()=>repertoire.value?.context.profile===selected.value
 ? repertoire.value.forms.filter(form=>form.available&&faderValue(form)<faderStops(form).length) : []);
const limitSummary=computed(()=>{
 if(pending.value||!repertoire.value)return t('loading');
 const count=activeLimits.value.length;
 return count?`${t('limits')}: ${count}`:t('none');
});
const longLimitSummary=computed(()=>activeLimits.value.length>2?limitSummary.value:undefined);
const abilitySummary=computed(()=>{
 return [
  limitSummary.value,
  allowMixedDirections.value?panelLabels.value.both:panelLabels.value.same,
  excludedConnections.value.length?`${panelLabels.value.exclusions}: ${excludedConnections.value.length}`:''
 ].filter(Boolean).join(' · ');
});

function profileName(p:Profile){ const known:Record<string,TextKey>={'bronze':'bronze','silver':'silver','gold':'gold','masters':'masters','women':'women','men':'men'};const key=known[p.label];return key?(['bronze','silver','gold','masters'].includes(p.label)?`${t('adult')} ${t(key)}`:t(key)):p.label; }
async function refresh(){if(!profile.value)return;const ownRevision=++revision;pending.value=true;failure.value=false;try{const next=await fetchJson<Repertoire>('/api/v1/repertoire',{requestId:crypto.randomUUID(),revision:ownRevision,context:profile.value.context,personalLimits:limits.value});if(ownRevision===revision)repertoire.value=next;}catch{if(ownRevision===revision)failure.value=true;}finally{if(ownRevision===revision)pending.value=false;}}
const timeline=usePlanHistory();
const {canUndo,canRedo}=timeline;
function historyHint(redo:boolean){
 const label=redo?ui.value.redo:ui.value.undo;
 const target=timeline.peek(redo);
 const current=currentWorkspace.value;
 const key=redo?'Ctrl+Y':'Ctrl+Z';
 if(!target||!current)return label+' ('+key+')';
 let action=panelLabels.value.program;
 if(current.context.profile!==target.context.profile)action=t('category');
 else if(JSON.stringify(current.personalLimits)!==JSON.stringify(target.personalLimits)||current.allowMixedDirections!==target.allowMixedDirections)action=ui.value.ability;
 else if(current.excludedConnections.join()!==target.excludedConnections.join())action=ui.value.exclusions;
 else{
  const entries=current.entries.filter((e,i)=>target.entries[i]?.id!==e.id||target.entries[i]?.code!==e.code||target.entries[i]?.retained!==e.retained);
  const changed=entries[0]??target.entries.find(e=>!current.entries.some(row=>row.id===e.id));
  if(changed)action+=' · '+changed.code;
 }
 return label+' · '+action+' ('+key+')';
}
const session=ref(0);
const loadingError=ref(false);
const currentWorkspace=computed<Workspace|undefined>(()=>profile.value?{
 version:1,context:profile.value.context,entries:entries.value,complete:complete.value,personalLimits:limits.value,
 excludedConnections:excludedConnections.value,allowMixedDirections:allowMixedDirections.value,locale:locale.value
}:undefined);
let mergeRemoval=false;
const draftStatus=computed(()=>{
 const t=workspaceText[locale.value];
 if(storageState.value!=='saved'||library.value?.error)return;
 const name=draftName.value.trim();
 const version=library.value?.activeId?(library.value.isDirty?t.changed:''):t.first;
 return [t.saved,version,name&&name!==library.value?.activeName?t.name:''].filter(Boolean).join(' ');
});
async function saveWorkspace(){
 const current=currentWorkspace.value;
 if(!current||loadingWorkspace.value&&!ready.value)return;
 timeline.record(current,mergeRemoval);
 mergeRemoval=false;
 if(!ready.value)return;
 storageState.value='pending';
 await nextTick();
 if(!ready.value||current!==currentWorkspace.value)return;
 try{localStorage.setItem(workspaceKey,serializeWorkspace(current));storageState.value='saved';}
 catch{storageState.value='save';ready.value=false;}
}
function applyWorkspace(w:Workspace){
 changedAbilityForms.clear();
 abilityUndo.value=undefined;
 abilityNotice.value=undefined;
 exclusionUndo.value=undefined;
 exclusionNotice.value=undefined;
 groupUndo.value=undefined;
 faderPreview.value={};
 selected.value=w.context.profile;
 limits.value=w.personalLimits;
 excludedConnections.value=w.excludedConnections;
 allowMixedDirections.value=w.allowMixedDirections;
 entries.value=w.entries;
 complete.value=w.complete;
 editor.value?.replaceEntries(w.entries,w.complete);
}
function moveHistory(redo:boolean){
 if(loadingWorkspace.value||editor.value?.pickerOpen)return;
 const w=timeline.move(redo);
 if(w)applyWorkspace(w);
}
function saveVersion(){
 if(library.value?.saveCurrent(draftName.value.trim())){draftName.value='';notify(ui.value.saved);}
 else void showPanel('library');
}
function saveVariant(next:ProgramEntry[],position:number){
 const w=currentWorkspace.value;
 const label=position?ui.value.suggestion+' '+position:stageText.value.soloName;
 const name=[draftName.value.trim()||library.value?.activeName,label].filter(Boolean).join(' · ');
 if(ready.value&&w&&library.value?.saveVariant({...w,entries:next,complete:true},name))notify(label+' · '+ui.value.variant);
 else void showPanel('library');
}
async function validateWorkspace(saved:Workspace){
 const exact=profiles.value.some(p=>p.context.profile===saved.context.profile&&p.context.ruleEdition===saved.context.ruleEdition&&p.context.scoringTable===saved.context.scoringTable);
 if(!exact)throw new Error('invalid_context');
 const restored=await fetchJson<Repertoire>('/api/v1/repertoire',{requestId:crypto.randomUUID(),revision:0,context:saved.context,personalLimits:saved.personalLimits});
 const known=(family:string)=>restored.forms.filter(f=>f.family===family).map(f=>f.id);
 if(Object.keys(saved.personalLimits.jumps).some(k=>!known('jump').includes(k))||Object.keys(saved.personalLimits.spins).some(k=>!known('spin').includes(k))||Object.keys(saved.personalLimits.unlevelledElements).some(k=>!known('unlevelled').includes(k)))throw new Error('invalid_workspace');
 if(saved.entries.some(e=>!e.elementKey.endsWith(`:${e.code}:true`)&&!e.elementKey.endsWith(`:${e.code}:false`)))throw new Error('invalid_workspace');
 await assessProgram(assessmentInput(saved),0);
}
function storeProgramSwitch(w:Workspace,id:string){
 // Keep the old draft and its owner together if either storage key rejects the switch.
 try{
  const previous=localStorage.getItem(workspaceKey);
  const target=serializeWorkspace(w);
  localStorage.setItem(workspaceKey,target);
  if(library.value?.activate(id))return true;
  if(localStorage.getItem(workspaceKey)===target){
   if(previous===null)localStorage.removeItem(workspaceKey);
   else localStorage.setItem(workspaceKey,previous);
  }
 }catch{
  storageState.value='save';
  ready.value=false;
 }
 return false;
}
async function openLibraryProgram(w:Workspace,id:string){
 if(loadingWorkspace.value)return;
 loadingWorkspace.value=true;
 loadingError.value=false;
 try{
  await validateWorkspace(w);
  if(!ready.value||library.value?.error||!storeProgramSwitch(w,id))return;
  ready.value=false;
  session.value++;draftName.value='';
  timeline.reset();
  applyWorkspace(w);
  await nextTick();
  releasedIds.value.clear();
  ready.value=true;
  timeline.record(w);
  storageState.value='saved';
  readingPositions.program=0;
  await showPanel('program');
 }catch{loadingError.value=true;}
 finally{loadingWorkspace.value=false;}
}
async function restoreWorkspace(){
 ready.value=false;storageState.value=undefined;
 let raw:string|null;
 try{raw=localStorage.getItem(workspaceKey);}catch{storageState.value='access';return;}
 let saved:Workspace|undefined;
 if(raw!==null){try{saved=parseWorkspace(raw);locale.value=saved.locale;}catch{storageState.value='invalid';return;}}
 if(saved){
  try{await validateWorkspace(saved);}catch{storageState.value='context';return;}
  applyWorkspace(saved);
 }else selected.value=profiles.value[0]?.context.profile??'';
 await nextTick();ready.value=true;timeline.reset();
 if(saved){
  timeline.record(saved);
  storageState.value='saved';
 }else await saveWorkspace();
}
async function replaceWorkspace(){
 // Only this explicit action replaces a rejected snapshot. setItem stays atomic on quota failure.
 selected.value=profiles.value[0]?.context.profile??'';limits.value=emptyLimits();excludedConnections.value=[];allowMixedDirections.value=false;editor.value?.replaceEntries([],false);
 await nextTick();ready.value=true;timeline.reset();await saveWorkspace();await focusAfterRecovery();
}
async function focusAfterRecovery(){await nextTick();if(storageState.value==='saved')categoryControl.value?.focus();}
async function retryWorkspace(){
 if(storageState.value==='conflict'){window.location.reload();return;}
 if(storageState.value==='save'){ready.value=true;await saveWorkspace();}else await restoreWorkspace();
 await focusAfterRecovery();
}
async function initialize(){loadingWorkspace.value=true;failure.value=false;try{profiles.value=await fetchJson<Profile[]>('/api/v1/profiles');await restoreWorkspace();}catch{failure.value=true;}finally{loadingWorkspace.value=false;}}
watch([selected,limits,entries,complete,excludedConnections,allowMixedDirections,locale],saveWorkspace,{deep:true});
watch(selected,()=>{faderPreview.value={};changedAbilityForms.clear();abilityUndo.value=undefined;abilityNotice.value=undefined;});
watch([selected,limits,allowMixedDirections],()=>{exclusionUndo.value=undefined;},{deep:true});
watch([selected,limits],refresh,{deep:true});watch(locale,value=>{document.documentElement.lang=value;},{immediate:true});onMounted(initialize);
</script>
<template>
 <div class="app-frame" :data-panel="activePanel" :class="{'menu-open':more}">
 <header v-if="activePanel!=='steps'||!narrow" class="navbar">
  <strong><span>Skating Program Lab</span></strong>
  <label v-if="activePanel!=='steps'"><span>{{t('category')}} · 2026/27</span>
   <select ref="categoryControl" v-model="selected" :disabled="loadingWorkspace" :aria-label="t('category')">
    <option v-for="p in profiles" :key="p.context.profile" :value="p.context.profile">{{profileName(p)}}</option>
   </select>
  </label>
  <label><span>{{t('language')}}</span> <select v-model="locale" aria-label="Language"><option value="de">Deutsch</option><option value="en">English</option><option value="ru">Русский</option></select></label>
 </header>
 <div v-if="more" class="menu-shade" @click="more=false"></div>
 <nav class="panel-navigation" :aria-label="panelLabels.navigation">
  <button v-for="panel in panels" :key="panel" :class="{'secondary-page':!isPrimary(panel)}"
   v-show="!narrow||more||isPrimary(panel)" :id="'panel-'+panel" :data-testid="'panel-'+panel"
   :aria-current="activePanel===panel?'page':undefined" :aria-controls="'area-'+panel" @click="showPanel(panel)">
   <ActionIcon v-if="narrow&&isPrimary(panel)" :name="panel"/>
   <ActionIcon v-if="panel==='training'" name="clipboard"/>
   <span>{{ui[panel]}}</span><small v-if="panel==='suggestions'&&search?.paused">{{panelLabels.paused}}</small>
  </button>
  <button v-if="narrow" id="panel-more" data-testid="panel-more" :aria-expanded="more"
   :aria-current="!isPrimary(activePanel)?'true':undefined" @click="more=!more">
   <ActionIcon name="more"/>{{ui.more}}
  </button>
 </nav>
 <main>
 <div class="workbar" v-if="(activePanel==='program' && (entries.length || library?.activeName || canUndo || canRedo)) || activePanel==='ability'">
  <div v-if="activePanel==='program'" class="work-title">
    <input v-model="draftName" maxlength="100" :aria-label="stageText.name" :placeholder="library?.activeName||stageText.name" @keydown.enter.prevent="saveVersion">
   </div>
  <div class="work-actions">
   <button v-if="activePanel==='ability' && abilityUndo && !abilityUndo.removed.length" data-testid="undo-ability" :aria-label="abilityLabels.undo" :title="abilityLabels.undo" @click="undoAbility">↶</button>
   <button v-show="activePanel!=='ability'||!abilityUndo||abilityUndo.removed.length" data-testid="undo" aria-keyshortcuts="Control+z Meta+z" :aria-label="ui.undo" :title="historyHint(false)" :disabled="!canUndo||loadingWorkspace" @click="moveHistory(false)">↶</button>
   <button data-testid="redo" aria-keyshortcuts="Control+y Meta+Shift+z" :aria-label="ui.redo" :title="historyHint(true)" :disabled="!canRedo||loadingWorkspace" @click="moveHistory(true)">↷</button>
   <button v-if="activePanel==='program'" :aria-label="ui.save" data-testid="save-version" :disabled="!ready||loadingWorkspace" @click="saveVersion"><ActionIcon name="save"/>{{ui.save}}</button>
  </div>
 </div>
 <p v-if="toast&&!library?.error&&ready" class="app-toast" role="status">{{toast}}</p>
 <p v-if="failure" role="alert">{{t('failure')}} <button @click="profiles.length?refresh():initialize()">{{t('retry')}}</button></p>
 <p v-if="loadingError" role="alert">{{ui.error}}</p>
 <p v-if="library?.problem && activePanel!=='library'" role="alert">{{library.problem}} <button @click="showPanel('library')">{{ui.library}}</button></p>
 <p v-if="storageState==='saved'||storageState==='pending'" v-show="!library?.error && (hasPlan||library?.activeName||draftName||canUndo||storageState==='pending') && ['program','library','ability'].includes(activePanel)" data-testid="workspace-storage" class="storage-saved" role="status">{{draftStatus||workspaceText[locale].pending}}</p>
 <p v-else-if="storageState" data-testid="workspace-storage" role="alert">
  {{workspaceText[locale][storageState]}}
  <button @click="retryWorkspace">{{workspaceText[locale].retry}}</button>
  <button v-if="storageState!=='conflict'" @click="replaceWorkspace">{{workspaceText[locale].replace}}</button>
 </p>
 <div v-if="exclusionFeedback" v-show="activePanel==='exclusions'||activePanel==='suggestions'||activePanel==='program'" class="exclusion-feedback"><p id="exclusion-feedback" tabindex="-1" data-testid="exclusion-feedback" role="status">{{exclusionFeedback}}</p><button v-if="exclusionUndo" data-testid="undo-exclusion" @click="undoExclusion">{{exclusionLabels.undo}}</button></div>
 <div v-if="abilityFeedback" v-show="(activePanel==='ability'||activePanel==='program') && (abilityUndo?.removed.length || abilityNotice==='undone')" :class="['ability-feedback',{quiet:!abilityUndo?.removed.length}]"><p id="ability-feedback" tabindex="-1" data-testid="ability-feedback" role="status">{{abilityFeedback}}</p><button v-if="abilityUndo?.removed.length" data-testid="undo-ability" @click="undoAbility">{{abilityLabels.undo}}</button></div>

 <div class="workspace" :aria-busy="loadingWorkspace">
  <section id="area-steps" class="planning-panel" v-show="activePanel==='steps'" :aria-label="ui.steps">
   <StepGenerator :locale="locale" :compact="narrow" :active="activePanel==='steps'"
    :program-id="library?.activeId??null" :program-name="library?.activeName||programName"
    :can-save="ready&&!loadingWorkspace&&!library?.error" @first-version="library?.saveCurrent()">
    <label v-if="activePanel==='steps'&&narrow">{{t('language')}}
     <select v-model="locale" aria-label="Language"><option value="de">Deutsch</option><option value="en">English</option><option value="ru">Русский</option></select>
    </label>
   </StepGenerator>
  </section>
  <section id="area-library" class="planning-panel" tabindex="-1" v-show="activePanel==='library'">
   <fieldset class="editor-guard" :disabled="loadingWorkspace">
    <ProgramLibrary :visible="activePanel==='library'" :draft-check="editor?.libraryCheck" :draft-name="draftName" @name="draftName=$event" :profiles="profiles" :category-label="profileName" ref="library" :locale="locale" :workspace="currentWorkspace" :writable="ready" @open="openLibraryProgram"/>
   </fieldset>
  </section>
  <section id="area-program" class="planning-panel" tabindex="-1" v-show="activePanel==='program'" :aria-label="panelLabels.program">
   <div class="page-heading"><h1 id="program" tabindex="-1">{{entries.length?panelLabels.program:ui.start}}</h1>
   <button v-if="entries.length" data-testid="open-training" class="text-action" @click="showPanel('training')"><ActionIcon name="clipboard"/>{{ui.training}}</button></div>
   <div :class="{'plan-start':!entries.length}">
    <div>
     <template v-if="!entries.length"><h2>{{ui.direct}}</h2><p>{{pathLabels.guide}}</p></template>
     <fieldset :disabled="loadingWorkspace" class="editor-guard"><ManualEditor :saved-message="draftStatus" :excluded-connections="excludedConnections" :allow-mixed-directions="allowMixedDirections" ref="editor" @change="onProgramChange" @assessed="applyAbilityAssessment" :context="profile?.context" :limits="limits" :repertoire="repertoire" :locale="locale" /></fieldset>
    </div>
    <div v-if="!entries.length">
     <h2>{{profile ? ui.assisted + ' ' + profileName(profile) : ui.suggestions}}</h2>
     <button class="text-action" :disabled="loadingWorkspace" @click="categoryControl?.focus()">{{ui.changeCategory}}</button>
     <p>{{ui.skills}}</p>
     <p v-if="profile && !failure">{{abilitySummary}}</p>
     <button class="main-action" data-testid="start-ability" @click="showPanel('ability')">{{ui.adjust}}</button>
     <small>{{ui.prediction}}</small>
    </div>
   </div>
   <template v-if="entries.length">
    <p data-testid="kept-summary">{{keepSummary}}</p>
    <details class="program-help"><summary>{{panelLabels.required}}</summary><p>{{panelLabels.help}}</p></details>
    <button class="main-action" data-testid="complete-program" :disabled="loadingWorkspace||pending||!profile||search?.busy" @click="calculate">{{panelLabels.calculate}}</button>
   </template>
  </section>
  <section id="area-ability" class="mixer planning-panel" tabindex="-1" v-show="activePanel==='ability'" :aria-label="panelLabels.ability" :aria-busy="pending">
   <h1>{{panelLabels.ability}}</h1>
   <details ref="abilitySettings" class="ability-settings" open>
   <summary data-testid="ability-summary"><strong>{{pathLabels.limits}}</strong> <span>{{abilitySummary}}</span></summary>
  <details class="rotation-options"><summary>{{panelLabels.more}}</summary><label class="rotation-preference"><input type="checkbox" role="switch" v-model="allowMixedDirections" :disabled="loadingWorkspace">{{panelLabels.mixed}}</label></details>
   <fieldset id="mixer-controls" :disabled="loadingWorkspace" class="workspace-guard">
    <div class="group-selector" role="group" :aria-label="panelLabels.ability">
     <button v-for="[group,title] in groups" :key="group" :aria-pressed="activeGroup===group"
       :data-testid="`ability-${group}`" @click="activeGroup=group">{{t(title)}}</button>
    </div>
    <div class="batch-actions" v-if="canBatch&&!failure">
     <button :disabled="pending||!availableForms.some(form=>!faderValue(form))" @click="changeGroup(true)">{{mixerText.on}}</button>
     <button :disabled="pending||!availableForms.some(form=>faderValue(form))" @click="changeGroup(false)">{{mixerText.off}}</button>
     <button v-show="groupUndo" :title="abilityLabels.undo" :aria-label="abilityLabels.undo" @click="undoGroup">{{abilityLabels.undo}}</button>
    </div>
    <p v-else-if="entries.length">{{mixerText.warning}}</p>
    <section v-for="[group,title] in groups" :key="group" v-show="activeGroup===group" :class="['group',group]" :aria-label="t(title)">
     <div v-for="part in formGroups(group)" :key="part.title" :class="part.title?'form-group':'plain-group'">
      <h3 v-if="part.title">{{part.title}}</h3>
      <div class="channels">
       <div v-for="form in part.forms" :key="form.id" :data-testid="`form-${form.id}`" :data-family="form.family" :class="['channel',{'unavailable':!form.available}]">
        <label class="form-name" :for="`fader-${form.id}`" :title="formName(locale,form.id)">{{formName(locale,form.id).split(',')[0]}}<span>{{form.id}}</span></label>
        <input v-if="form.family==='unlevelled'" type="checkbox" class="toggle" :id="`fader-${form.id}`"
          :data-testid="`fader-${form.id}`" :aria-label="formName(locale,form.id)" :value="faderValue(form)" :checked="!!faderValue(form)"
          :disabled="!form.available||repertoire?.context.profile!==profile?.context.profile"
          @change="commitAbility(form,{enabled:($event.target as HTMLInputElement).checked})"
          @keydown.home.prevent="commitAbility(form,{enabled:false})" @keydown.end.prevent="commitAbility(form,{enabled:true})">
        <div v-else class="scale" :class="{wide:faderStops(form).length>3}" :style="{'--places':faderStops(form).length+1}">
          <div class="scale-marks" aria-hidden="true" v-if="form.available">
           <span v-for="(mark,i) in [t('off'),...faderStops(form).map(n=>form.family==='jump' ? n+'×' : n===0?'B':String(n))]" :key="mark" :class="{chosen:faderValue(form)===i}">{{mark}}</span>
          </div>
 <input :id="`fader-${form.id}`" class="fader" type="range" min="0" :max="Math.max(1,faderStops(form).length)" step="1" :value="faderValue(form)" :disabled="!form.available||repertoire?.context.profile!==profile?.context.profile" :aria-label="formName(locale,form.id)" :aria-valuetext="faderText(form)" :data-testid="`fader-${form.id}`" @input="previewFader(form,$event)" @change="fader(form,$event)" @keydown="faderKey(form,$event)" :title="faderText(form)">
        </div>
        <small v-if="!form.available">{{t('unavailable')}}</small>
       </div>
      </div>
     </div>
    </section>
   </fieldset>
   <p class="status" role="status">{{pending?t('loading'):`${repertoire?.elements.length??0} ${t('permitted')}`}}</p>
  </details>

   <div class="ability-submit">
    <label v-if="search" class="solo-opt"><input type="checkbox" data-testid="ability-solo" v-model="search.noConnections">{{stageText.solo}}</label><button class="main-action" data-testid="discover-programs" :disabled="loadingWorkspace||pending||!profile||search?.busy" @click="calculate">{{search?.noConnections?stageText.assistedSolo:panelLabels.calculate}}</button></div>
  </section>
  <section id="area-suggestions" class="planning-panel" tabindex="-1" v-show="activePanel==='suggestions'" :aria-label="panelLabels.suggestions">
   <div class="page-heading"><h1 id="suggestions" tabindex="-1">{{search?.comparisonOpen?ui.compare:panelLabels.suggestions}}</h1>
   </div>
   <div class="search-context" v-if="!search?.comparisonOpen">
    <button @click="reviewSetting('sources',$event)">{{ui.sources}} <strong v-if="profile">{{profileName(profile)}}</strong></button>
    <div>
     <button id="review-ability" @click="reviewSetting('ability',$event)">{{ui.ability}} <strong v-if="!longLimitSummary">{{limitSummary}}</strong></button>
     <RestrictionList v-if="activeLimits.length" :summary="longLimitSummary">
      <button v-for="form in activeLimits" :key="form.id" @click="reviewSetting('ability',$event,form)">
       {{formName(locale,form.id)}} {{faderValue(form)?faderText(form):t('off').toLowerCase()}}
      </button>
     </RestrictionList>
    </div>
    <button @click="reviewSetting('ability',$event,'rotation')">{{allowMixedDirections?panelLabels.both:panelLabels.same}}</button>
    <div>
     <button id="review-exclusions" @click="reviewSetting('exclusions',$event)">{{ui.exclusions}} <strong>{{excludedConnections.length}}</strong></button>
     <RestrictionList v-if="excludedConnections.length" :summary="excludedConnections.length>2?ui.exclusions+' ('+excludedConnections.length+')':undefined">
      <button v-for="(key,i) in excludedConnections" :key="key" @click="reviewSetting('exclusions',$event,i)">{{connectionCode(key)}} {{exclusionsBuilder?.connectionName(key)}}</button>
     </RestrictionList>
    </div>
    <button v-if="!entries.length" @click="reviewSetting('program',$event)">{{keepForSuggestions[locale]}} <strong>0</strong></button>
   </div>
   <SearchRequirements v-if="activePanel==='suggestions' && entries.length && !search?.comparisonOpen && editor"
    :conflicts="search?.conflicts ?? []" :entries="entries" :locale="locale" :released-ids="releasedIds" :entry-name="editor.entryName" :summary="keepSummary" @change="setRequired"/>
   <PlanningSearch :assessment="editor?.assessment" @review="reviewSetting" :active="activePanel==='suggestions'" :program-name="programName" :key="session" :repertoire="repertoire" @variant="saveVariant" :current-bv="editor?.assessment?.totalHundredths" @comparison="comparisonChanged" ref="search" :context="loadingWorkspace?undefined:profile?.context" :limits="limits" :entries="entries" :locale="locale" :excluded-connections="excludedConnections" :allow-mixed-directions="allowMixedDirections" @adopt="adoptProgram" @exclude="excludeConnection" />
  </section>
  <section id="area-exclusions" class="planning-panel" tabindex="-1" v-show="activePanel==='exclusions'" :aria-label="panelLabels.exclusions">
   <h1>{{panelLabels.exclusions}}</h1>
   <fieldset :disabled="loadingWorkspace" class="editor-guard"><ConnectionBuilder ref="exclusionsBuilder" purpose="exclude" :context="profile?.context" :limits="limits" :locale="locale" :excluded-connections="excludedConnections" :allow-mixed-directions="allowMixedDirections" @change="changeExclusions" /></fieldset>
  </section>
  <section id="area-training" class="planning-panel" tabindex="-1" v-show="activePanel==='training'">
   <TrainingSheet @practice="showPanel('steps','practice')" v-if="profile&&entries.length" :name="programName" :category="profileName(profile)" :locale="locale" :entries="entries" :check="editor?.libraryCheck"/>
   <template v-else><h1>{{ui.training}}</h1><p>{{ui.emptyTraining}}</p><button @click="showPanel('program')">{{ui.program}}</button></template>
  </section>
  <section id="area-sources" class="planning-panel" tabindex="-1" v-show="activePanel==='sources'">
   <h1 tabindex="-1">{{profile ? profileName(profile)+' · 2026/27' : ui.sources}}</h1>
   <button class="text-action" @click="categoryControl?.focus()">{{ui.changeCategory}}</button>
   <template v-if="rules">
    <h2>{{t('jumps')}}</h2><p>{{rules[0]}}</p>
    <h2>{{t('spins')}}</h2><p>{{rules[1]}}</p>
    <h2>{{t('other')}}</h2><p>{{rules[2]}}</p>
   </template>
   <details class="sources" open><summary>{{t('source')}}</summary><p v-if="profile">{{profile.context.profile}} · {{profile.context.ruleEdition}} · {{profile.context.scoringTable}}</p><ul><li v-for="source in profile?.sources" :key="source.document+source.location"><SourceReference :source="source" :locale="locale" /></li></ul></details>
  </section>
 </div>
 </main>
 </div>
</template>

<style scoped>
.group-selector,.batch-actions{display:flex;flex-wrap:wrap;gap:6px;margin-block:8px}
.group-selector button{flex:1 1 auto;padding:6px 10px}
.group-selector [aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:white}
.batch-actions button{border:0;text-decoration:underline;text-underline-offset:3px;padding-inline:8px}
#mixer-controls .group{padding:0;border:0}
#mixer-controls .channels{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:0 24px}
#mixer-controls .channel{align-items:center;padding:0}
#mixer-controls .form-name{display:flex;align-items:center;flex-wrap:wrap;min-height:44px;cursor:pointer}
#mixer-controls .toggle{width:44px;height:44px;margin:0;cursor:pointer;appearance:none;display:grid;place-items:center}
.toggle::before,.toggle::after{content:'';grid-area:1/1}
.toggle::before{width:42px;height:24px;border-radius:20px;background:var(--muted)}
.toggle:checked::before{background:var(--accent)}
.toggle::after{width:18px;height:18px;border-radius:50%;background:white;transform:translateX(-9px)}
.toggle:checked::after{transform:translateX(9px)}
.toggle:disabled{opacity:.5}
@media(forced-colors:active){#mixer-controls .toggle{appearance:auto}}
</style>
