<script setup lang="ts">
import {spinGroups} from './spin-groups';
import LanguageControl from './LanguageControl.vue';
import ActionIcon from './ActionIcon.vue';
import {assessmentInput} from './library-assessments';
import ProgramLibrary from './ProgramLibrary.vue';
import TrainingSheet from './TrainingSheet.vue';
import CategoryRules from './CategoryRules.vue';
import CategoryDialog from './CategoryDialog.vue';
import {comparisonEntry,resultsEntry} from './planner-history';
import {appText} from './app-text';
import {usePlanHistory} from './plan-history';
import {abilityText} from './ability-text';
import {connectionIdentity,connectionCode,connectionText} from './connection-text';
import { computed,nextTick,onMounted,onUnmounted,ref,watch } from 'vue';
import ManualEditor from './ManualEditor.vue';
import ConnectionBuilder from './ConnectionBuilder.vue';
import RestrictionList from './RestrictionList.vue';
import SearchRequirements from './SearchRequirements.vue';
import PlanningSearch from './PlanningSearch.vue';
import { type ProgramEntry,type Form,type Profile,type Repertoire,type Limit,emptyLimits,fetchJson,assessProgram } from './api';
import { type Locale,type TextKey,formName,formCode,text } from './i18n';
import {parseWorkspace,serializeWorkspace,workspaceKey,workspaceText,type Workspace} from './workspace';
const editor=ref<InstanceType<typeof ManualEditor>>(),entries=ref<ProgramEntry[]>([]),complete=ref(false),excludedConnections=ref<string[]>([]),allowMixedDirections=ref(false);
const exclusionLabels=computed(()=>connectionText[locale.value]);
const exclusionNotice=ref<{key:string}| 'undone'>();
const exclusionFeedback=computed(()=>{
 const notice=exclusionNotice.value;if(!notice)return '';if(notice==='undone')return exclusionLabels.value.undone;
 return `${exclusionLabels.value.excluded}: ${connectionCode(notice.key)}.`;
});
const exclusionUndo=ref<string>();
function replaceProgram(next:ProgramEntry[]){entries.value=next;editor.value?.editEntries(next);}
function setRequired(id:string,required:boolean){
 replaceProgram(entries.value.map(entry=>entry.id===id?{...entry,retained:required}:entry));
}
function changeExclusions(keys:string[]){
 abilityUndo.value=undefined;abilityNotice.value=undefined;
 const added=keys.find(key=>!excludedConnections.value.includes(key));
 exclusionUndo.value=added;
 exclusionNotice.value=added?{key:added}:undefined;
 excludedConnections.value=keys;
}
function excludeConnection(key:string){
 if(search.value?.stale)return;
 if(!excludedConnections.value.some(saved=>connectionIdentity(saved)===connectionIdentity(key)))changeExclusions([...excludedConnections.value,key]);
}
async function undoExclusion(){
 const undo=exclusionUndo.value;if(!undo)return;
 excludedConnections.value=excludedConnections.value.filter(key=>key!==undo);
 exclusionUndo.value=undefined;exclusionNotice.value='undone';
 await nextTick();document.getElementById('exclusion-feedback')?.focus({preventScroll:true});
}
const loadingWorkspace=ref(true),ready=ref(false),storageState=ref<'conflict'|'pending'|'saved'|'access'|'save'|'invalid'|'context'>();
function onProgramChange(next:ProgramEntry[],fullyDescribed:boolean){entries.value=next;complete.value=fullyDescribed;}
const locale=defineModel<Locale>({required:true});
const props=defineProps<{visible:boolean,narrow:boolean,preferWorkspace:boolean}>();
defineEmits<{home:[]}>();
const t=(key:TextKey)=>text(locale.value,key);
const profiles=ref<Profile[]>([]),selected=ref(''),repertoire=ref<Repertoire>(),limits=ref(emptyLimits());
const pending=ref(false),failure=ref(false);let revision=0;
const primaryPanels=['program','ability','suggestions','library'] as const;
const panels=[...primaryPanels,'training','exclusions','sources'] as const;
type Panel=typeof panels[number];
function destination(panel:Panel){
 if(panel==='training')return 'program';
 if(panel==='exclusions')return 'ability';
 if(panel==='sources')return 'suggestions';
 return panel;
}
const activePanel=ref<Panel>('program'),search=ref<InstanceType<typeof PlanningSearch>>();
// These views have their own return action. The header then shows the start page as a home symbol.
const nestedView=computed(()=>activePanel.value==='training'||activePanel.value==='sources'
 ||activePanel.value==='library'&&library.value?.readingVersions
 ||activePanel.value==='suggestions'&&search.value?.resultsOpen);
let categoryCaller:HTMLElement|undefined;
function openCategories(event:Event){
 categoryCaller=event.currentTarget as HTMLElement;
 categories.value?.open();
}
const categoryControl=ref<HTMLButtonElement>();
const categories=ref<InstanceType<typeof CategoryDialog>>();
const panelCopy={
 en:{
  mixed:'Allow mixed rotation directions within a connection',navigation:'Planning areas',
  ability:'Ability',program:'My program',suggestions:'Suggestions',exclusions:'Exclusions',
  paused:'Paused',
  same:'Combinations and sequences · same direction',both:'Combinations and sequences · mixed directions'
 },
 de:{
  mixed:'Gemischte Drehrichtungen erlauben',navigation:'Planungsbereiche',
  ability:'Können',program:'Meine Kür',suggestions:'Vorschläge',exclusions:'Ausschlüsse',
  paused:'Pausiert',
  same:'Kombis und Sequenzen · gleiche Drehrichtung',both:'Kombis und Sequenzen · gemischte Drehrichtungen'
 },
 ru:{
  mixed:'Разрешить разные направления вращения в каскадах и комбинациях',navigation:'Разделы планирования',
  ability:'Навыки',program:'Моя программа',suggestions:'Варианты',exclusions:'Исключения',
  paused:'Пауза',
  same:'Каскады и комбинации · одно направление',both:'Каскады и комбинации · разные направления'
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
const draftName=ref('');
const panelLabels=computed(()=>panelCopy[locale.value]);
const readingPositions:Partial<Record<Panel,number>>={};
const ui=computed(()=>appText[locale.value]);
const library=ref<InstanceType<typeof ProgramLibrary>>();
const programName=computed(()=>draftName.value.trim()||library.value?.activeName||ui.value.unnamed);
const toast=ref('');
const notice=ref<HTMLElement>();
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
function resultsChanged(open:boolean){
 if(open)history.pushState(resultsEntry(),'');
 else if(history.state?.fromConditions)history.back();
 else history.replaceState({planningPanel:'suggestions'},'');
}
function comparisonChanged(open:boolean){
 if(open&&!history.state?.comparison){
  history.pushState(comparisonEntry(),'');
 }else if(!open&&history.state?.comparison){
  if(history.state.fromList)history.back();
  else history.replaceState({planningPanel:'suggestions',results:true},'');
 }
}
let panelPosition=history.state?.panelPosition??0;
const originalRestoration=history.scrollRestoration;
activePanel.value=savedPanel(history.state)??'program';

async function showPanel(panel:Panel,source:'menu'|'history'='menu'){
 toast.value='';
 if(source==='menu'&&panel==='suggestions')settingCaller=undefined;
 const returning=activePanel.value==='training'&&panel==='program';
 const changed=panel!==activePanel.value;
 if(changed)readingPositions[activePanel.value]=window.scrollY;
 if(changed&&source!=='history')history.pushState({
  planningPanel:panel,panelPosition:++panelPosition,
  abilityGroup:panel==='ability'?activeGroup.value:undefined,
  results:panel==='suggestions'&&!!search.value?.resultsOpen,
  comparison:panel==='suggestions'&&!!search.value?.comparisonOpen
 },'');
 if(source==='menu')library.value?.restoreVersions();
 activePanel.value=panel;
 await nextTick();
 window.scrollTo(0,panel==='training'?0:changed?readingPositions[panel]??0:0);
 if(panel==='training'){trainingHeading.value?.focus({preventScroll:true});return;}
 if(returning){menuTrigger.value?.focus({preventScroll:true});return;}
 document.getElementById('panel-'+destination(panel))?.focus({preventScroll:true});
}
const activeGroupSelector='.group-selector [aria-pressed=true]';
async function selectGroup(group:typeof activeGroup.value|'exclusions'){
 const target=group==='exclusions'?'exclusions':'ability';
 if(group!=='exclusions')activeGroup.value=group;
 history.replaceState({
  ...history.state,abilityGroup:activeGroup.value,groupCaller:group
 },'');
 if(activePanel.value!==target){
  readingPositions[target]=0;
  await showPanel(target);
  document.querySelector<HTMLElement>(activeGroupSelector)?.focus();
 }
}
const exclusionsBuilder=ref<InstanceType<typeof ConnectionBuilder>>();
let settingCaller:{button:HTMLElement;group:string}|undefined;
async function reviewSetting(panel:'program'|'ability'|'exclusions'|'sources',event:Event,target?:'rotation'|Form|number){
 settingCaller={button:event.currentTarget as HTMLElement,group:panel};
 if(typeof target==='object'){
  activeGroup.value=groups.find(([group])=>formGroups(group).some(part=>part.forms.includes(target)))![0];
 }
 if(target==='rotation')activeGroup.value='jump';
 await showPanel(panel);
 const targets={
  program:'#program',sources:'#area-sources h1',
  exclusions:'#area-exclusions [data-restore], #area-exclusions .connection-builder>summary',
  ability:target==='rotation'?'.rotation-preference input':activeGroupSelector
 };
 const control=typeof target==='object'?document.getElementById('fader-'+target.id):
  typeof target==='number'?exclusionsBuilder.value?.restoreButton(excludedConnections.value[target]!):
  document.querySelector<HTMLElement>(targets[panel]);
 control?.focus();
 control?.scrollIntoView({block:'center'});
}
const programMenu=ref<HTMLDialogElement>();
const trainingHeading=ref<HTMLElement>();
const menuTrigger=ref<HTMLButtonElement>();
const menuText=computed(()=>({
 en:{menu:'Program menu',rename:'Rename',close:'Close',find:'Go to suggestions'},
 de:{menu:'Kürmenü',rename:'Umbenennen',close:'Schließen',find:'Zu den Vorschlägen'},
 ru:{menu:'Меню программы',rename:'Переименовать',close:'Закрыть',find:'К вариантам'}
}[locale.value]));
function libraryHistory(state:{versions:string}|{naming:true}){
 history.pushState({...history.state,...state},'');
}
function goBack(){history.back();}
function openMenu(){
 history.pushState({...history.state,programMenu:true},'');
 showMenu();
}
// Back closes the menu later. A second click before that must not leave the program view.
let menuClosing=false;
function showMenu(){
 menuClosing=false;
 programMenu.value?.showModal();
}
let menuAction:(()=>void)|undefined;
function closeMenu(action?:()=>void){
 if(menuClosing)return;
 menuClosing=true;
 menuAction=action;
 history.back();
}
async function restorePanel(event:PopStateEvent){
 if(library.value?.finishNaming())return;
 if(event.state?.naming){
  if(!library.value?.restoreNaming())history.back();
  return;
 }
 if(event.state?.programMenu){showMenu();return;}
 if(programMenu.value?.open){
  programMenu.value.close();
  menuAction?.();
  menuAction=undefined;
  return;
 }
 if(categories.value?.restore())return;
 if(event.state?.picker||editor.value?.pickerOpen)return;
 const panel=savedPanel(event.state);
 if(!panel)return;
 const list=search.value;
 const previous=activePanel.value;
 const position=event.state?.panelPosition??0;
 const back=position<panelPosition;
 panelPosition=position;
 if(panel==='ability'&&groups.some(([group])=>group===event.state?.abilityGroup))activeGroup.value=event.state.abilityGroup;
 if(panel!==activePanel.value)await showPanel(panel,'history');
 if(panel!==previous&&destination(panel)==='ability'&&destination(previous)==='ability'){
  if(back&&event.state?.groupCaller)document.getElementById('group-'+event.state.groupCaller)?.focus();
  else document.querySelector<HTMLElement>(activeGroupSelector)?.focus();
 }
 if(panel==='program'&&previous!=='training'&&event.state?.fromProgramAction)findButton.value?.focus({preventScroll:true});
 library.value?.restoreVersions(event.state?.versions);
 if(panel==='suggestions'&&list){
  await list.showResults(!!event.state?.results);
  if(settingCaller){
   const {button,group}=settingCaller;
   const fallback=document.getElementById('review-'+group)??document.getElementById('suggestions');
   (button.isConnected?button:fallback)?.focus();
  }
  settingCaller=undefined;
  if(event.state?.comparison && !list.stale && list.comparedCount>=2)await list.openComparison();
  else if(!event.state?.comparison&&list.comparisonOpen)await list.closeComparison();
 }
}
function shortcuts(event:KeyboardEvent){
 if(!props.visible||programMenu.value?.open||categories.value?.opened||library.value?.naming||library.value?.readingVersions)return;
 if(activePanel.value==='training'||event.defaultPrevented||event.altKey||!(event.ctrlKey||event.metaKey)||editor.value?.pickerOpen)return;
 if(event.target instanceof HTMLElement&&event.target.closest('input:not([type=checkbox],[type=range],[type=radio]), textarea, [contenteditable]'))return;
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
 history.replaceState({planningPanel:activePanel.value,panelPosition},'');
 window.addEventListener('keydown',shortcuts);
 window.addEventListener('popstate',restorePanel);
 if(activePanel.value!=='program')void showPanel(activePanel.value,'history');
});
onUnmounted(()=>{
 window.removeEventListener('storage',workspaceChanged);
 clearTimeout(toastTimer);
 window.removeEventListener('keydown',shortcuts);
 window.removeEventListener('popstate',restorePanel);
 history.scrollRestoration=originalRestoration;
});
const findButton=ref<HTMLButtonElement>();
async function reviewConditions(){
 history.replaceState({...history.state,fromProgramAction:true},'');
 if(search.value){search.value.comparisonOpen=false;search.value.resultsOpen=false;}
 readingPositions.suggestions=0;
 await showPanel('suggestions');
 document.getElementById('suggestions')?.focus();
}
const adoptedPosition=ref<number>();
const adoptionState=ref<'adopted'|'undone'|'edited'>();
async function adoptProgram(next:ProgramEntry[],position:number){
 abilityUndo.value=undefined;abilityNotice.value=undefined;exclusionUndo.value=undefined;
 const current=currentWorkspace.value;
 if(!current||!editor.value)return;
 timeline.record({...current,entries:next,complete:true},'adoption');
 adoptedPosition.value=position;
 adoptionState.value='adopted';
 editor.value.adoptEntries(next);readingPositions.program=0;await showPanel('program');
 document.querySelector<HTMLElement>('[data-testid=adoption-feedback]')?.focus({preventScroll:true});
}
const profile=computed(()=>profiles.value.find(p=>p.context.profile===selected.value));

const groups=[['jump','jumps'],['spin','spins'],['other','other']] as const;
function limit(form:Form):Limit|undefined {if(form.family==='jump')return limits.value.jumps[form.id];if(form.family==='spin')return limits.value.spins[form.id];if(form.family==='step')return limits.value.steps;const enabled=limits.value.unlevelledElements[form.id];return enabled===undefined?undefined:{enabled};}
function setLimit(form:Form,value?:Limit){
 if(form.family==='step'){limits.value.steps=value;return;}
 if(form.family==='unlevelled'){if(value)limits.value.unlevelledElements[form.id]=value.enabled;else delete limits.value.unlevelledElements[form.id];return;}
 const settings=form.family==='jump'?limits.value.jumps:limits.value.spins;
 if(value)settings[form.id]=value;else delete settings[form.id];
}
const abilityUndo=ref<{form:Form;previous?:Limit}[]>();
const abilityNotice=ref<'undone'>();
const connectionHeading={de:'Sprungkombis und Sprungsequenzen',en:'Jump combinations and sequences',ru:'Каскады и комбинации прыжков'};
const abilityLabels=computed(()=>abilityText[locale.value]);
function commitAbility(form:Form,value:Limit){
 const previous=limit(form);if(JSON.stringify(previous)===JSON.stringify(value))return;
 exclusionNotice.value=undefined;
 abilityUndo.value=[{form,previous}];
 abilityNotice.value=undefined;
 setLimit(form,value);
}
function selectJump(form:Form,enabled:boolean){
 commitAbility(form,{...limit(form),enabled});
 document.getElementById((enabled?'fader-':'off-')+form.id)?.focus();
}
// In Ability, the undo symbol restores the last limits and keeps later program edits.
// Ctrl+Z always reverses the last edit in the history.
const undoesAbility=computed(()=>activePanel.value==='ability'&&!!abilityUndo.value);
const undoLabel=computed(()=>undoesAbility.value?abilityLabels.value.undo:ui.value.undo);
async function undoAbility(){
 const undo=abilityUndo.value;if(!undo)return;
 abilityUndo.value=undefined;
 for(const {form,previous} of undo)setLimit(form,previous);
 abilityNotice.value='undone';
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
 if(form.family==='jump'&&locale.value==='de')return maximum+'-fach';
 if(form.family==='jump')return [abilityLabels.value.single,abilityLabels.value.double,abilityLabels.value.triple,abilityLabels.value.quadruple,abilityLabels.value.quintuple][maximum-1]??String(maximum);
 return maximum===0?t('basic'):String(maximum);
}
function faderText(form:Form){
 if(!form.available)return t('unavailable');
 const value=faderValue(form);if(value===0)return t('off');
 if(form.family==='unlevelled')return t('on');
 const maximum=faderStops(form)[value-1]!;return `${t('maximum')}: ${stopText(form,maximum)}`;
}
function formGroups(group:string){
 const forms=repertoire.value?.forms.filter(form=>form.available)??[];
 if(group==='spin')return spinGroups.map(({type,variants})=>({
  title:formName(locale.value,type),
  forms:variants.flatMap(id=>forms.filter(form=>form.id===id))
 })).filter(part=>part.forms.length);
 return [{title:'',forms:forms.filter(f=>group==='jump'
  ?f.family==='jump'||f.id==='W'
  :f.family==='step'||(f.family==='unlevelled'&&f.id!=='W'))}];
}
const activeGroup=ref<(typeof groups)[number][0]>('jump');
const mixerText=computed(()=>({
 en:{on:'Enable all',off:'Disable all'},
 de:{on:'Alle an',off:'Alle aus'},
 ru:{on:'Включить все',off:'Отключить все'}
})[locale.value]);
const availableForms=computed(()=>formGroups(activeGroup.value).flatMap(part=>part.forms).filter(form=>form.available));
watch([selected,excludedConnections,allowMixedDirections],()=>{abilityUndo.value=undefined;abilityNotice.value=undefined;},{flush:'sync'});
function changeGroup(enabled:boolean){
 if(pending.value||failure.value)return;
 const changes=availableForms.value.filter(form=>Boolean(faderValue(form))!==enabled);
 if(!changes.length)return;
 exclusionNotice.value=undefined;
 abilityNotice.value=undefined;
 abilityUndo.value=changes.map(form=>({form,previous:limit(form)}));
 for(const form of changes)setLimit(form,{...limit(form),enabled});
}
const activeLimits=computed(()=>repertoire.value?.context.profile===selected.value
 ? repertoire.value.forms.filter(form=>form.available&&faderValue(form)<faderStops(form).length) : []);
const limitSummary=computed(()=>{
 if(pending.value||!repertoire.value)return t('loading');
 const count=activeLimits.value.length;
 return count?`${t('limits')}: ${count}`:t('none');
});
const longLimitSummary=computed(()=>activeLimits.value.length>2?limitSummary.value:undefined);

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
const loadingError=ref<'error'|'switchCancelled'>();
const currentWorkspace=computed<Workspace|undefined>(()=>profile.value?{
 version:1,context:profile.value.context,entries:entries.value,complete:complete.value,personalLimits:limits.value,
 excludedConnections:excludedConnections.value,allowMixedDirections:allowMixedDirections.value,locale:locale.value
}:undefined);

const draftStatus=computed(()=>{
 const t=workspaceText[locale.value];
 if(storageState.value!=='saved'||library.value?.error)return;
 const name=draftName.value.trim();
 const version=library.value?.activeId?(library.value.isDirty?t.changed:''):t.first;
 return [version,name&&name!==library.value?.activeName?t.name:''].filter(Boolean).join(' · ');
});
async function saveWorkspace(){
 const current=currentWorkspace.value;
 if(!current||loadingWorkspace.value&&!ready.value)return;
 if(timeline.record(current))adoptionState.value=adoptionState.value==='adopted'?'edited':undefined;
 if(!ready.value)return;
 storageState.value='pending';
 await nextTick();
 if(!ready.value||current!==currentWorkspace.value)return;
 try{localStorage.setItem(workspaceKey,serializeWorkspace(current));storageState.value='saved';}
 catch{storageState.value='save';ready.value=false;}
}
function applyWorkspace(w:Workspace){
 adoptionState.value=undefined;
 abilityUndo.value=undefined;
 abilityNotice.value=undefined;
 exclusionUndo.value=undefined;
 exclusionNotice.value=undefined;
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
 if(!w)return;
 const undoAdoption=!redo&&adoptionState.value==='adopted';
 applyWorkspace(w);
 if(undoAdoption)adoptionState.value='undone';
}
async function saveVersion(){
 if(!library.value?.saveCurrent(draftName.value.trim()))return showPanel('library');
 draftName.value='';
 notify(ui.value.saved);
 await nextTick();
 const message=notice.value;
 if(!message||!menuTrigger.value)return;
 // The sticky menu can hide the confirmation when the skater saves farther down the list.
 if(message.getBoundingClientRect().top<menuTrigger.value.getBoundingClientRect().bottom){
  message.scrollIntoView({block:'center'});
 }
}
function saveVariant(next:ProgramEntry[],position:number){
 const w=currentWorkspace.value;
 const label=ui.value.suggestion+' '+position;
 const name=[draftName.value.trim()||library.value?.activeName,label].filter(Boolean).join(' · ');
 if(ready.value&&w)library.value?.copySuggestion({...w,entries:next,complete:true},label,name,()=>notify(label+' · '+ui.value.variant));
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
function storeProgramSwitch(w:Workspace,commit:()=>boolean){
 // Keep the old draft and its owner together if either storage key rejects the switch.
 try{
  const previous=localStorage.getItem(workspaceKey);
  const target=serializeWorkspace(w);
  localStorage.setItem(workspaceKey,target);
  if(commit())return true;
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
async function openLibraryProgram(w:Workspace,commit:()=>boolean,unchanged:()=>boolean){
 if(!props.visible||loadingWorkspace.value)return;
 loadingWorkspace.value=true;
 loadingError.value=undefined;
 let cancelled=false;
 const stop=watch(()=>props.visible,()=>{
  cancelled=true;
  loadingWorkspace.value=false;
 },{once:true});
 try{
  await validateWorkspace(w);
  if(cancelled||!ready.value||library.value?.error)return;
  if(!unchanged()){loadingError.value='switchCancelled';return;}
  if(!storeProgramSwitch(w,commit))return;
  ready.value=false;
  session.value++;draftName.value='';
  timeline.reset();
  applyWorkspace(w);
  await nextTick();
  ready.value=true;
  timeline.record(w);
  storageState.value='saved';
  readingPositions.program=0;
  await showPanel('program');
 }catch{if(!cancelled)loadingError.value='error';}
 finally{stop();if(!cancelled)loadingWorkspace.value=false;}
}
async function restoreWorkspace(){
 ready.value=false;storageState.value=undefined;
 let raw:string|null;
 try{raw=localStorage.getItem(workspaceKey);}catch{storageState.value='access';return;}
 let saved:Workspace|undefined;
 if(raw!==null){try{saved=parseWorkspace(raw);if(props.preferWorkspace)locale.value=saved.locale;}catch{storageState.value='invalid';return;}}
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
async function focusAfterRecovery(){await nextTick();if(storageState.value!=='saved')return;
 if(categoryControl.value)categoryControl.value.focus();
 else library.value?.restoreVersions(history.state?.versions);
}
async function retryWorkspace(){
 if(storageState.value==='conflict'){window.location.reload();return;}
 if(storageState.value==='save'){ready.value=true;await saveWorkspace();}else await restoreWorkspace();
 await focusAfterRecovery();
}
async function initialize(){loadingWorkspace.value=true;failure.value=false;try{profiles.value=await fetchJson<Profile[]>('/api/v1/profiles');await restoreWorkspace();}catch{failure.value=true;}finally{loadingWorkspace.value=false;}}
watch([selected,limits,entries,complete,excludedConnections,allowMixedDirections,locale],saveWorkspace,{deep:true});
watch(selected,()=>{faderPreview.value={};});
watch([selected,limits,allowMixedDirections],()=>{exclusionUndo.value=undefined;},{deep:true});
watch([selected,limits],refresh,{deep:true});onMounted(initialize);
</script>
<template>
 <div class="app-frame planner-frame" :data-panel="activePanel">
 <header v-if="visible" class="navbar">
  <button class="home" data-testid="home" :aria-label="ui.planner+' · '+ui.home" @click="$emit('home')"><ActionIcon :name="nestedView?'home':'previous'"/> <span>{{ui.planner}}</span></button>
  <label v-if="activePanel!=='training' && !library?.readingVersions"><span>{{t('category')}} · 2026/27</span>
   <button ref="categoryControl" data-testid="category" aria-haspopup="dialog" :aria-label="t('category')" :aria-description="profile && profileName(profile)" :value="selected" :disabled="loadingWorkspace" @click="openCategories">{{profile?profileName(profile):t('category')}} <ActionIcon name="next"/></button>
  </label>
  <LanguageControl v-model="locale" :compact="narrow"/>
 </header>
 <CategoryDialog ref="categories" v-model="selected" :profiles="profiles" :locale="locale" :name="profileName" @closed="(categoryCaller ?? categoryControl)?.focus()"/>
 <nav class="panel-navigation" :aria-label="panelLabels.navigation">
  <button v-for="panel in primaryPanels" :key="panel" :id="'panel-'+panel" :data-testid="'panel-'+panel"
   :aria-current="destination(activePanel)===panel?'page':undefined" :aria-controls="'area-'+panel" @click="showPanel(panel)">
   <ActionIcon :name="panel"/>
   <span>{{ui[panel]}}</span><small v-if="panel==='suggestions'&&search?.paused">{{panelLabels.paused}}</small>
  </button>
 </nav>
 <main>
 <div class="workbar" v-if="activePanel==='program' || activePanel==='ability'">
  <h1 v-if="activePanel==='program'" id="program" class="work-title" :class="{'long-title':programName.length>16}" tabindex="-1">{{programName}}</h1>
  <div class="work-actions">
   <span class="history-trigger">
    <button data-testid="undo" :aria-keyshortcuts="undoesAbility?undefined:'Control+z Meta+z'" :aria-label="undoLabel" :title="undoesAbility?undefined:historyHint(false)" :disabled="!canUndo||loadingWorkspace" @click="undoesAbility?undoAbility():moveHistory(false)"><ActionIcon name="undo"/></button>
    <span role="tooltip">{{undoLabel}}</span>
   </span>
   <span class="history-trigger">
    <button data-testid="redo" aria-keyshortcuts="Control+y Meta+Shift+z" :aria-label="ui.redo" :title="historyHint(true)" :disabled="!canRedo||loadingWorkspace" @click="moveHistory(true)"><ActionIcon name="redo"/></button>
    <span role="tooltip">{{ui.redo}}</span>
   </span>
   <template v-if="activePanel==='program'">
    <span class="menu-trigger">
     <button ref="menuTrigger" data-testid="program-menu" :aria-label="menuText.menu" aria-haspopup="dialog" @click="openMenu"><ActionIcon name="more"/></button>
     <span role="tooltip">{{menuText.menu}}</span>
    </span>
    <dialog ref="programMenu" class="program-menu" :aria-label="menuText.menu" @cancel.prevent="closeMenu()">
     <strong>{{menuText.menu}}</strong>
     <button @click="closeMenu(()=>library?.requestRename())"><ActionIcon name="rename"/>{{menuText.rename}}</button>
     <button data-testid="save-version" :disabled="!ready||loadingWorkspace" @click="closeMenu(saveVersion)"><ActionIcon name="save"/>{{ui.save}}</button>
     <button :disabled="!ready||loadingWorkspace" @click="closeMenu(()=>library?.copyProgram())"><ActionIcon name="copy"/>{{ui.copy}}</button>
     <button data-testid="open-training" :disabled="!entries.length" @click="closeMenu(()=>showPanel('training'))"><ActionIcon name="clipboard"/>{{ui.training}}</button>
     <button :disabled="!ready||loadingWorkspace" @click="closeMenu(()=>library?.newProgram())"><ActionIcon name="add"/>{{ui.unnamed}}</button>
     <button @click="closeMenu()"><ActionIcon name="close"/>{{menuText.close}}</button>
    </dialog>
   </template>
  </div>
 </div>
 <p v-if="toast&&!library?.error&&ready" ref="notice" class="app-toast" role="status">{{toast}}</p>
 <p v-if="failure" role="alert">{{t('failure')}} <button @click="profiles.length?refresh():initialize()">{{t('retry')}}</button></p>
 <p v-if="loadingError" role="alert">{{ui[loadingError]}}</p>
 <p v-if="library?.problem && activePanel!=='library'" role="alert">{{library.problem}} <button @click="showPanel('library')">{{ui.library}}</button></p>
 <p v-if="storageState==='saved'||storageState==='pending'" v-show="draftStatus && (hasPlan||library?.activeName||draftName||canUndo) && ['program','ability'].includes(activePanel)" data-testid="workspace-storage" :data-state="storageState" class="storage-saved">{{draftStatus}}</p>
 <p v-else-if="storageState" data-testid="workspace-storage" role="alert">
  {{workspaceText[locale][storageState]}}
  <button @click="retryWorkspace">{{workspaceText[locale].retry}}</button>
  <button v-if="storageState!=='conflict'" @click="replaceWorkspace">{{workspaceText[locale].replace}}</button>
 </p>
 <div v-if="exclusionFeedback" v-show="activePanel==='exclusions'||activePanel==='suggestions'||activePanel==='program'" class="exclusion-feedback"><p id="exclusion-feedback" tabindex="-1" data-testid="exclusion-feedback" role="status">{{exclusionFeedback}}</p><button v-if="exclusionUndo" data-testid="undo-exclusion" @click="undoExclusion">{{exclusionLabels.undo}}</button></div>

 <div class="workspace" :aria-busy="loadingWorkspace">
  <section id="area-library" class="planning-panel" tabindex="-1" v-show="activePanel==='library'">
   <fieldset class="editor-guard" :disabled="loadingWorkspace">
    <ProgramLibrary @versions="libraryHistory({versions:$event})" @naming="libraryHistory({naming:true})" @back="goBack"
     :visible="activePanel==='library'" :draft-check="editor?.libraryCheck" :draft-name="draftName" @name="draftName=$event" :profiles="profiles" :category-label="profileName" ref="library" :locale="locale" :workspace="currentWorkspace" :writable="ready" @open="openLibraryProgram" @resume="showPanel('program')"/>
   </fieldset>
  </section>
  <section id="area-program" class="planning-panel" tabindex="-1" v-show="activePanel==='program'" :aria-label="panelLabels.program">
     <fieldset :disabled="loadingWorkspace" class="editor-guard"><ManualEditor :adoption-state="adoptionState" :adopted-position="adoptedPosition" @undo-adoption="moveHistory(false)" :category="profile && profileName(profile)" :sources="profile?.sources" :saved-message="draftStatus" :excluded-connections="excludedConnections" :allow-mixed-directions="allowMixedDirections" ref="editor" @change="onProgramChange" :context="profile?.context" :limits="limits" :repertoire="repertoire" :locale="locale">
      <button ref="findButton" data-testid="complete-program" :disabled="pending||!profile" @click="reviewConditions">{{menuText.find}}</button>
     </ManualEditor></fieldset>
  </section>
  <section id="area-ability" class="mixer planning-panel" tabindex="-1" v-show="destination(activePanel)==='ability'" :aria-label="panelLabels.ability" :aria-busy="pending">
   <h1>{{panelLabels.ability}}</h1>
   <div v-if="abilityNotice && activePanel==='ability'" class="ability-feedback quiet"><p id="ability-feedback" tabindex="-1" data-testid="ability-feedback" role="status">{{abilityLabels.undone}}</p></div>
   <fieldset id="mixer-controls" :disabled="loadingWorkspace" class="workspace-guard">
    <div class="group-selector" role="group" :aria-label="panelLabels.ability">
     <button v-for="[group,title] in groups" :key="group" :aria-pressed="activePanel==='ability'&&activeGroup===group"
       :id="`group-${group}`" :data-testid="`ability-${group}`" @click="selectGroup(group)">{{t(title)}}</button>
     <button id="group-exclusions" data-testid="ability-exclusions" :aria-pressed="activePanel==='exclusions'" @click="selectGroup('exclusions')">{{panelLabels.exclusions}}</button>
    </div>
    <div class="batch-actions" v-if="activePanel==='ability'&&!failure">
     <button :disabled="pending||!availableForms.some(form=>!faderValue(form))" @click="changeGroup(true)">{{mixerText.on}}</button>
     <button :disabled="pending||!availableForms.some(form=>faderValue(form))" @click="changeGroup(false)">{{mixerText.off}}</button>
    </div>
    <section v-for="[group,title] in groups" :key="group" v-show="activePanel==='ability'&&activeGroup===group" :class="['group',group]" :aria-label="t(title)">
     <div v-for="part in formGroups(group)" :key="part.title" :class="part.title?'form-group':'plain-group'">
      <h3 v-if="part.title">{{part.title}}</h3>
      <div class="channels">
       <div v-for="form in part.forms" :key="form.id" :data-testid="`form-${form.id}`" :data-family="form.family" class="channel">
        <template v-if="profile?.label==='bronze' && form.family==='jump' && faderStops(form).length===1">
         <span :id="`name-${form.id}`">{{formName(locale,form.id)}}</span>
         <div class="jump-options" role="radiogroup" :aria-labelledby="`name-${form.id}`"
              @keydown.home.prevent="selectJump(form,false)"
              @keydown.end.prevent="selectJump(form,true)">
          <label v-for="enabled in [false,true]" :key="String(enabled)">
           <input type="radio" :name="`jump-${form.id}`" :id="(enabled?'fader-':'off-')+form.id"
            :data-testid="enabled?`fader-${form.id}`:undefined" :value="faderValue(form)" :checked="!!faderValue(form)===enabled"
            :disabled="repertoire?.context.profile!==profile?.context.profile"
            @change="commitAbility(form,{...limit(form),enabled})">
           <span>{{enabled?stopText(form,faderStops(form)[0]!):t('off')}}</span>
          </label>
         </div>
        </template>
        <template v-else>
         <label class="form-name" :for="`fader-${form.id}`" :title="formName(locale,form.id)">{{formName(locale,form.id)}}<span v-if="form.id!=='W'">{{formCode(form.id)}}</span><span v-if="form.family==='jump'&&faderValue(form)">{{stopText(form,faderStops(form)[faderValue(form)-1]!)}}</span></label>
         <input v-if="faderStops(form).length===1" type="checkbox" role="switch" class="toggle" :id="`fader-${form.id}`"
           :data-testid="`fader-${form.id}`" :aria-label="formName(locale,form.id)" :value="faderValue(form)" :checked="!!faderValue(form)"
           :disabled="repertoire?.context.profile!==profile?.context.profile"
           @change="commitAbility(form,{...limit(form),enabled:($event.target as HTMLInputElement).checked})"
           @keydown.home.prevent="commitAbility(form,{...limit(form),enabled:false})" @keydown.end.prevent="commitAbility(form,{...limit(form),enabled:true})">
         <div v-else class="scale" :class="{wide:form.family==='jump'||faderStops(form).length>3}" :style="{'--places':faderStops(form).length+1}">
           <div class="scale-marks" aria-hidden="true">
            <span v-for="(mark,i) in [t('off'),...faderStops(form).map(n=>form.family==='jump' ? (locale==='de'?stopText(form,n):String(n)) : n===0?'B':String(n))]" :key="mark" :class="{chosen:faderValue(form)===i}">{{mark}}</span>
           </div>
          <input :id="`fader-${form.id}`" class="fader" type="range" min="0" :max="Math.max(1,faderStops(form).length)" step="1" :value="faderValue(form)" :disabled="repertoire?.context.profile!==profile?.context.profile" :aria-label="formName(locale,form.id)" :aria-valuetext="faderText(form)" :data-testid="`fader-${form.id}`" @input="previewFader(form,$event)" @change="fader(form,$event)" @keydown="faderKey(form,$event)" :title="faderText(form)">
         </div>
        </template>
       </div>
      </div>
     </div>
     <template v-if="group==='jump'">
      <h2>{{connectionHeading[locale]}}</h2>
      <label class="rotation-preference">{{panelLabels.mixed}}<input type="checkbox" role="switch" class="toggle" v-model="allowMixedDirections" :disabled="loadingWorkspace"></label>
     </template>
    </section>
   </fieldset>
   <section id="area-exclusions" tabindex="-1" v-show="activePanel==='exclusions'" :aria-label="panelLabels.exclusions">
    <fieldset :disabled="loadingWorkspace" class="editor-guard"><ConnectionBuilder ref="exclusionsBuilder" purpose="exclude" :context="profile?.context" :limits="limits" :locale="locale" :excluded-connections="excludedConnections" :allow-mixed-directions="allowMixedDirections" @change="changeExclusions" /></fieldset>
   </section>
  </section>
  <section id="area-suggestions" class="planning-panel" tabindex="-1" v-show="activePanel==='suggestions'" :aria-label="panelLabels.suggestions">
   <div class="page-heading"><h1 id="suggestions" tabindex="-1">{{search?.comparisonOpen?ui.compare:search?.resultsOpen?search.resultsTitle:panelLabels.suggestions}}</h1>
   </div>
   <div class="search-context" v-if="!search?.resultsOpen">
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
   </div>
   <SearchRequirements v-if="activePanel==='suggestions' && entries.length && !search?.resultsOpen && editor"
    :conflicts="search?.conflicts ?? []" :entries="entries" :locale="locale" :entry-name="editor.entryName" :summary="keepSummary" @change="setRequired"/>
   <PlanningSearch :profile-label="profile?.label" @results="resultsChanged" :assessment="editor?.assessment" @review="reviewSetting" :active="activePanel==='suggestions'" :program-name="programName" :key="session" :repertoire="repertoire" @variant="saveVariant" :current-bv="editor?.assessment?.totalHundredths" @comparison="comparisonChanged" ref="search" :context="profile?.context" :limits="limits" :entries="entries" :locale="locale" :excluded-connections="excludedConnections" :allow-mixed-directions="allowMixedDirections" @adopt="adoptProgram" @exclude="excludeConnection" />
  </section>

  <section id="area-training" class="planning-panel" tabindex="-1" v-show="activePanel==='training'">
   <div class="page-heading">
    <h1 ref="trainingHeading" tabindex="-1">{{ui.training}}</h1>
    <button class="return" @click="showPanel('program')"><ActionIcon name="back"/>{{ui.backToProgram}}</button>
   </div>
   <TrainingSheet :repertoire="repertoire" v-if="profile&&entries.length" :name="programName" :category="profileName(profile)" :locale="locale" :entries="entries" :check="editor?.libraryCheck"/>
   <p v-else>{{ui.emptyTraining}}</p>
  </section>
  <section id="area-sources" class="planning-panel" tabindex="-1" v-show="activePanel==='sources'">
   <h1 tabindex="-1">{{profile ? profileName(profile)+' · 2026/27' : ui.sources}}</h1>
   <button class="return" @click="goBack"><ActionIcon name="back"/>{{ui.backToConditions}}</button>
   <button class="text-action" aria-haspopup="dialog" @click="openCategories">{{ui.changeCategory}}</button>
   <CategoryRules v-if="profile" :label="profile.label" :sources="profile.sources" :locale="locale"/>
  </section>
 </div>
 </main>
 </div>
</template>

<style scoped>
.group-selector,.batch-actions{display:flex;flex-wrap:wrap;gap:6px;margin-block:8px}
.group-selector{margin-bottom:0}
.group-selector button{flex:1 1 auto;padding:6px 10px}
.group-selector [aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:white}
.batch-actions{justify-content:flex-end;margin:0}
.batch-actions button:last-child{padding-right:0}
.batch-actions button{border:0;color:var(--accent);padding:0 6px;font-weight:400}
#mixer-controls .jump .channel{align-content:center;min-height:60px;border-top:none;border-bottom:1px solid var(--line)}
#mixer-controls .jump .channel:has(.jump-options){grid-template-columns:1fr minmax(0,63%);font-size:15px}
.jump-options{display:grid;grid-template-columns:repeat(2,1fr);background:#edf3f5;border-radius:8px;padding:2px}
:global(html[lang=ru] .jump-options){grid-template-columns:2fr 3fr}
.jump-options label{display:grid;min-width:0}
.jump-options input,.jump-options span{grid-area:1/1;border-radius:6px;min-height:44px}
.jump-options input{appearance:none;cursor:pointer;width:100%;margin:0;border:0;background:transparent}
.jump-options span{pointer-events:none;display:grid;place-items:center;font-size:14px}
.jump-options input:checked+span{background:var(--accent);color:white;font-weight:700}
.jump-options input:focus-visible{outline:3px solid #02729c;outline-offset:1px;z-index:1}
@media(forced-colors:active){.jump-options input:checked+span{border:3px solid Highlight}}
#mixer-controls .jump .form-name{font-weight:400;font-size:15px}
.jump h2{margin:18px 0 6px;font-size:18px}
.rotation-preference{justify-content:space-between;font-size:15px;min-height:60px;border-bottom:1px solid var(--line)}
#mixer-controls .group{padding:0;border:0}
#mixer-controls .channels{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:0 24px}
#mixer-controls .channel{align-items:center;padding:0}
#mixer-controls .form-name{display:flex;align-items:center;flex-wrap:wrap;min-height:44px;cursor:pointer}
#mixer-controls .toggle{flex-shrink:0;width:48px;height:44px;margin:0;cursor:pointer;appearance:none;display:grid;place-items:center}
.toggle::before,.toggle::after{content:'';grid-area:1/1}
.toggle::before{width:48px;height:28px;border-radius:20px;background:var(--line)}
.toggle:checked::before{background:var(--accent)}
.toggle::after{width:22px;height:22px;border-radius:50%;background:white;transform:translateX(-10px)}
.toggle:checked::after{transform:translateX(10px)}
.toggle:disabled{opacity:.5}
@media(forced-colors:active){#mixer-controls .toggle{appearance:auto}}
</style>
