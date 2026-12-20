<script setup lang="ts">
import AddChoice from './AddChoice.vue';
import ActionIcon from './ActionIcon.vue';
import SourceReference from './SourceReference.vue';
import {computed,ref,watch,nextTick,onMounted,onUnmounted} from 'vue';
import ConnectionBuilder from './ConnectionBuilder.vue';
import {type Context,type Limits,type Repertoire,type Element,type ProgramEntry,fetchJson} from './api';
import {keepForSuggestions,type Locale,formName,partLabel} from './i18n';
import {conflictText,groupFindings,type Part,type Assessment} from './assessment-findings';
import {guidance} from './manual-text';
const props=defineProps<{savedMessage?:string;context?:Context;limits:Limits;repertoire?:Repertoire;locale:Locale;excludedConnections?:string[];allowMixedDirections?:boolean}>();
type Entry=ProgramEntry;
const emit=defineEmits<{change:[entries:Entry[],complete:boolean];assessed:[assessment:Assessment]}>();
const copy={en:{search:'Find an element by name or code',add:'Add',remove:'Remove',up:'Move up',down:'Move down',retain:'Required for calculation',connection:'Build a connection',next:'Next part',finish:'Add connection',reset:'Start again',complete:'Check as a complete program',draft:'Draft',compliant:'Construction complies with category rules',noncompliant:'Construction breaks category rules',input_unavailable:'Input cannot be assessed',checking:'Assessing…',failed:'Assessment unavailable. Try again.',personal:'Personal conflicts',category:'Category findings',violation:'Check this category rule',conflict:'Conflicts with your limits',total:'Credited BV',sequence:'Direct step into Axel assumed',retry:'Try again'},de:{search:'Element nach Name oder Code suchen',add:'Hinzufügen',remove:'Entfernen',up:'Nach oben',down:'Nach unten',retain:'Für Berechnung erforderlich',connection:'Sprungkombi oder Sprungsequenz',next:'Nächster Teil',finish:'Sprünge hinzufügen',reset:'Neu beginnen',complete:'Bei jeder Änderung vollständig prüfen',draft:'Entwurf',compliant:'Kür erfüllt die Kategorieregeln',noncompliant:'Regelverstoß',input_unavailable:'Eingabe nicht auswertbar',checking:'Wird geprüft…',failed:'Prüfung nicht verfügbar. Erneut versuchen.',personal:'Persönliche Konflikte',category:'Kategoriehinweise',violation:'Diese Kategorieregel prüfen',conflict:'Widerspricht deinen Grenzen',total:'Basiswert',sequence:'Direkter Schritt in den Axel angenommen',retry:'Erneut versuchen'},ru:{search:'Найти элемент по названию или коду',add:'Добавить',remove:'Удалить',up:'Вверх',down:'Вниз',retain:'Обязательно для расчёта',connection:'Каскад или комбинация',next:'Следующая часть',finish:'Добавить прыжки',reset:'Начать заново',complete:'Проверить как полную программу',draft:'Черновик',compliant:'Построение соответствует правилам категории',noncompliant:'Построение нарушает правила категории',input_unavailable:'Невозможно оценить ввод',checking:'Проверка…',failed:'Оценка недоступна. Повторите попытку.',personal:'Личные ограничения',category:'Замечания по категории',violation:'Проверьте это правило категории',conflict:'Противоречит вашим ограничениям',total:'Зачтённая базовая стоимость',sequence:'Предполагается прямой шаг в аксель',retry:'Повторить'}};
const labels=computed(()=>copy[props.locale]);const query=ref(''),entries=ref<Entry[]>([]),complete=ref(false);
const adoptionCopy={
 en:{adopted:'Program adopted.',undo:'Undo adoption',undone:'Previous program restored.',edited:'Undo adoption is no longer available. Use ↶ for recent edits.'},
 de:{adopted:'Kür übernommen.',undo:'Übernahme rückgängig machen',undone:'Vorheriges Programm wiederhergestellt.',edited:'Weitere Änderungen kannst du oben mit ↶ zurücknehmen.'},
 ru:{adopted:'Программа принята.',undo:'Отменить принятие',undone:'Предыдущая программа восстановлена.',edited:'Используйте ↶ для отмены последних изменений.'}
};
const adoptedPosition=ref<number>();
const adoptionState=ref<'adopted'|'undone'|'edited'>();
const adoptionLabels=computed(()=>adoptionCopy[props.locale]);
const programSnapshot=()=>({entries:entries.value.map(entry=>({...entry})),complete:complete.value});
const adoptionUndo=ref<{before:ReturnType<typeof programSnapshot>;after:string}>();
function invalidateAdoption(){if(adoptionUndo.value){adoptionUndo.value=undefined;adoptionState.value='edited';}}
watch([entries,complete],()=>{if(adoptionUndo.value&&JSON.stringify(programSnapshot())!==adoptionUndo.value.after)invalidateAdoption();},{deep:true});
watch([()=>props.context,()=>props.limits,()=>props.excludedConnections,()=>props.allowMixedDirections],invalidateAdoption,{deep:true});
const picker=ref<HTMLDialogElement>(),pickerButton=ref<HTMLButtonElement>();
const pickerLabels=computed(()=>({en:{open:'Add an element',close:'Done'},de:{open:'Element hinzufügen',close:'Fertig'},ru:{open:'Добавить элемент',close:'Готово'}}[props.locale]));
const pickerOpen = ref(false);
let reopen = false;
const builder = ref<InstanceType<typeof ConnectionBuilder>>();
const connecting = ref(false);
const selected = ref('');
const replacing = ref('');
const dragging = ref('');
const actions = computed(() => ({
  en:{single:'Single element',clear:'Clear search',reset:'Reset filters',swap:'Replace',level:'Level',edit:'Edit element'},
  de:{single:'Einzelelement',clear:'Suchfeld leeren',reset:'Filter löschen',swap:'Austauschen',level:'Level',edit:'Element bearbeiten'},
  ru:{single:'Один элемент',clear:'Очистить поиск',reset:'Сбросить фильтры',swap:'Заменить',level:'Уровень',edit:'Изменить элемент'}
}[props.locale]));
const searchInput=ref<HTMLInputElement>();
function clearQuery(){
  query.value='';
  searchInput.value?.focus();
}
function resetFilter(){
  typeFilter.value='all';
  query.value='';
  builder.value?.closeBuilder();
}
function showPicker(){
  if(!picker.value || picker.value.open)return;
  pickerOpen.value=true;
  picker.value.showModal();
  searchInput.value?.focus();
}
function openPicker(){
  if(pickerOpen.value){
    reopen=!picker.value?.open;
    return;
  }
  history.pushState({...history.state,picker:true},'');
  showPicker();
}
function closePicker(){
  if(!pickerOpen.value)return;
  if(history.state?.picker){
    picker.value?.close();
    history.back();
  }
  else dismiss();
}
function dismiss(){
  picker.value?.close();
  pickerOpen.value=false;
  multi.value=true;
  visitIds.value=[];
  if(replacing.value)resetFilter();
  replacing.value='';
}
function pickerHistory(event:PopStateEvent){
  if(event.state?.picker)showPicker();
  else if(pickerOpen.value){
    // Let the page router see that Back belongs to the catalogue first.
    event.stopImmediatePropagation();
    dismiss();
    if(reopen){reopen=false;openPicker();}
  }
}
onMounted(()=>window.addEventListener('popstate',pickerHistory));
onUnmounted(()=>window.removeEventListener('popstate',pickerHistory));
function swap(entry:Entry,event:MouseEvent) {
  (event.currentTarget as HTMLButtonElement).focus();
  replacing.value=entry.id;
  resetFilter();
  openPicker();
}
function variants(entry:Entry) {
  const elements=props.repertoire?.elements??[];
  const item=elements.find(e=>e.code===entry.code);
  return item && item.level!=null ? elements.filter(e=>e.form===item.form && e.level!=null) : [];
}
function changeLevel(entry:Entry,event:Event) {
  const value=(event.target as HTMLSelectElement).value;
  const item=variants(entry).find(e=>e.key===value);
  if(item) Object.assign(entry,{elementKey:item.key,code:item.code});
}
function startDrag(entry:Entry,event:DragEvent){
  if(!event.dataTransfer)return;
  event.dataTransfer.effectAllowed='move';
  event.dataTransfer.setData('text/plain',entry.code);
  dragging.value=entry.id;
}
function moveHere(index:number){
  const from=entries.value.findIndex(e=>e.id===dragging.value);
  dragging.value='';
  if(from<0 || from===index)return;
  const [entry]=entries.value.splice(from,1);
  entries.value.splice(index,0,entry!);
}
const checkLabels=computed(()=>({
 en:{once:'One-time complete check',always:'Continuous complete check',draft:'Required elements can be missing in a draft.',source:'Rule and source',positions:'Rows'},
 de:{once:'Einmalige vollständige Prüfung',always:'Fortlaufende vollständige Prüfung',draft:'Im Entwurf dürfen Pflichtelemente fehlen.',source:'Regel und Quelle',positions:'Zeilen'},
 ru:{once:'Разовая полная проверка',always:'Постоянная полная проверка',draft:'В черновике могут отсутствовать обязательные элементы.',source:'Правило и источник',positions:'Строки'}
}[props.locale]));
function levelLabel(n:number){
 return n===0?{de:'Level B',en:'Basic level',ru:'Базовый уровень'}[props.locale]:
 {de:'Level',en:'Level',ru:'Уровень'}[props.locale]+' '+n;
}
const spinHelp=computed(()=>({
 de:'Level B = Basis. Für Level 1 brauchst du ein anerkanntes Levelmerkmal, z. B. eine schwierige Variation.',
 en:'B is the basic level. Level 1 needs a recognized feature such as a difficult variation.',
 ru:'B — базовый уровень. Для уровня 1 нужна зачтённая черта сложности, например сложная вариация.'
}[props.locale]));
function message(key?:string){
 if(key==='required_spin' && props.context?.profile.endsWith('-silver'))return correction.value.silver;
 return guidance[props.locale][key as keyof typeof guidance.en]??labels.value.violation;}
function partName(part:Part){return partLabel(props.locale,part);}
function entryName(entry:Entry){const parts=assessment.value?.elements.find(e=>e.entryId===entry.id)?.parts;const solo=props.repertoire?.elements.find(e=>e.code===entry.code);return parts?.map(partName).join(' + ')??(solo?formName(props.locale,solo.form):entry.code);}
const assessment=ref<Assessment>(),checking=ref(false),failed=ref(false),inputFailure=ref(false);let revision=0,timer:ReturnType<typeof setTimeout>;
const tools = computed(() => ({
  en: {type:'Element type', all:'All types', jumps:'Jumps', spins:'Spins', other:'Steps & choreography', multi:'Keep picker open', empty:'No match. Check the filter or search term.', edit:'Edit', undo:'Undo last addition'},
  de: {type:'Elementart', all:'Alle Arten', jumps:'Sprünge', spins:'Pirouetten', other:'Schritte & Choreo', multi:'Auswahl offen lassen', empty:'Kein Treffer. Filter oder Suchbegriff prüfen.', edit:'Bearbeiten', undo:'Letztes zurücknehmen'},
  ru: {type:'Тип элемента', all:'Все типы', jumps:'Прыжки', spins:'Вращения', other:'Шаги и хореография', multi:'Оставить окно открытым', empty:'Нет совпадений. Проверьте фильтр или запрос.', edit:'Изменить', undo:'Отменить последнее добавление'}
}[props.locale]));
const typeFilter = ref('all');
const multi = ref(true);
const editing = ref(false);
const visitIds = ref<string[]>([]);
const order = ref<HTMLElement>();
const lastAddition = computed(()=>{
  const remaining=new Set(entries.value.map(entry=>entry.id));
  return [...visitIds.value].reverse().find(id=>remaining.has(id));
});
const multiple = computed(()=>multi.value && !replacing.value);
const receipt = computed(()=>{
  const n=entries.value.length;
  const plural=new Intl.PluralRules(props.locale).select(n);
  const noun={
    en:plural==='one'?'element':'elements',
    de:plural==='one'?'Element':'Elemente',
    ru:plural==='one'?'элемент':plural==='few'?'элемента':'элементов'
  }[props.locale];
  return n+' '+noun+(n?' · '+entries.value.map(entry=>entry.code).join(' → '):'');
});
const returnLabel = computed(()=>({en:'Back to program',de:'Zur Kür',ru:'К программе'}[props.locale])+' ('+entries.value.length+')');
watch([receipt,pickerOpen,multiple],()=>{
  if(order.value)order.value.scrollTop=order.value.scrollHeight;
},{flush:'post'});
async function undoAddition(){
  const index=entries.value.findIndex(entry=>entry.id===lastAddition.value);
  if(index<0)return;
  entries.value.splice(index,1);
  await nextTick();
  if(!lastAddition.value)searchInput.value?.focus();
}
watch(query,text=>{
  if(text.includes('+')) builder.value?.openCode(text);
  else if(connecting.value)builder.value?.closeBuilder();
});
watch(connecting,open=>{if(!open && query.value.includes('+'))query.value='';});
watch(()=>entries.value.length,count=>{if(!count){complete.value=false;selected.value='';}});
const matches = computed(() => {
  const text = query.value.trim().toLocaleLowerCase();
  return props.repertoire?.elements.filter(e => {
    const group = e.form === 'W' || e.family === 'jump' ? 'jump' : e.family === 'spin' ? 'spin' : 'other';
    return (typeFilter.value === 'all' || typeFilter.value === group)
      && `${e.code} ${formName(props.locale,e.form)}`.toLocaleLowerCase().includes(text);
  }) ?? [];
});
const number=(value:number|null|undefined)=>value==null?'—':new Intl.NumberFormat(props.locale,{minimumFractionDigits:2,maximumFractionDigits:2}).format(value/100);
async function add(e:Pick<Element,'key'|'code'>) {
  if(replacing.value){
    const entry=entries.value.find(item=>item.id===replacing.value);
    if(entry) Object.assign(entry,{elementKey:e.key,code:e.code});
    closePicker();
    // The correction button disappears when reassessment starts.
    if(entry && !expanded(entry)){
      await nextTick();
      document.querySelector<HTMLElement>(`[data-entry-id="${CSS.escape(entry.id)}"] .entry-line`)?.focus();
    }
    return;
  }
  const id=crypto.randomUUID();
  entries.value.push({id,elementKey:e.key,code:e.code,retained:true});
  const hadQuery=!!query.value||e.code.includes('+');
  query.value = '';
  if (!multi.value) return closePicker();
  visitIds.value.push(id);
  await nextTick();
  if(hadQuery){
    searchInput.value?.focus({preventScroll:true});
    picker.value?.querySelector('.element-choices')?.scrollTo(0,0);
  }
}
async function edit(index:number,move:number){
  const id=entries.value[index]!.id;
  if(move===0) entries.value.splice(index,1);
  else {
    const [entry]=entries.value.splice(index,1);
    entries.value.splice(index+move,0,entry!);
  }
  const next=move===0?entries.value[Math.min(index,entries.value.length-1)]?.id:id;
  if(selected.value===id)selected.value=next??'';
  await nextTick();
  if(!next){pickerButton.value?.focus();return;}
  document.querySelector<HTMLElement>(`[data-entry-id="${next}"] .entry-actions button:not(:disabled)`)?.focus();
}
async function requestAssessment(own:number, submission:'complete'|'draft') {
  const requestId = crypto.randomUUID();
  const result = await fetchJson<Assessment>('/api/v1/program-assessments', {
    requestId, revision:own, context:props.context, personalLimits:props.limits,
    entries:entries.value.map(({id,elementKey})=>({id,elementKey})), submission,
    excludedConnections:props.excludedConnections??[], allowMixedDirections:props.allowMixedDirections??false
  });
  if (result.revision !== own || result.requestId !== requestId) throw new Error('assessment_mismatch');
  return result;
}
async function assess(own:number) {
  if (!props.context) return;
  failed.value=false;
  inputFailure.value=false;
  try {
    const result = await requestAssessment(own,complete.value?'complete':'draft');
    if (own !== revision) return;
    assessment.value=result;
    emit('assessed',result);
  } catch(error) {
    if (own !== revision) return;
    failed.value=true;
    inputFailure.value=error instanceof Error && ['assessment_input_unavailable','invalid_element_key','context_unavailable'].includes(error.message);
  } finally {
    if (own === revision) checking.value=false;
  }
}

const correction = computed(()=>({
 en:{spin:'Choose a spin',step:'Choose a sequence',jump:'Choose an Axel',silver:'Add a spin in one position without a flying entry.'},
 de:{spin:'Pirouette auswählen',step:'Schrittfolge auswählen',jump:'Axel auswählen',silver:'Ergänze eine Pirouette in einer Position ohne Einsprung.'},
 ru:{spin:'Выбрать вращение',step:'Выбрать дорожку',jump:'Выбрать аксель',silver:'Добавьте вращение в одной позиции без входа прыжком.'}
}[props.locale]));
function correctionType(key?:string){
 if(key==='required_spin')return 'spin';
 if(key==='required_step')return 'step';
 if(key==='required_axel')return 'jump';
}
function fixRequirement(kind:'spin'|'step'|'jump'){
 typeFilter.value=kind==='step'?'other':kind;
 query.value=kind==='jump'?formName(props.locale,'A'):'';
 void openPicker();
}
const preview = ref<Assessment|'pending'|'failed'>();
const previewTitle = computed(() => ({
  en:'Check for missing requirements',
  de:'Einmal prüfen',
  ru:'Проверить недостающие элементы'
}[props.locale]));
async function previewRequirements() {
  if (!props.context || complete.value || !assessment.value || (preview.value && preview.value !== 'failed')) return;
  const own = revision;
  preview.value = 'pending';
  try {
    const result = await requestAssessment(own,'complete');
    if (own === revision) preview.value=result;
  } catch {
    if (own === revision) preview.value = 'failed';
  }
}
function schedule(){
  const own=++revision;
  preview.value=undefined;
  assessment.value=undefined;
  clearTimeout(timer);
  if (!entries.value.length) editing.value=false;
  checking.value=true;
  timer=setTimeout(()=>assess(own),120);
}
watch([entries,complete],()=>emit('change',entries.value.map(e=>({...e})),complete.value),{deep:true});
// Search requirements do not affect the manual assessment.
const assessmentEntries=computed(()=>JSON.stringify(entries.value.map(({id,elementKey})=>[id,elementKey])));
// Even an identical adoption needs a fresh complete check.
const adoptionRevision=ref(0);
watch([assessmentEntries,adoptionRevision,complete,()=>props.context,()=>props.limits,()=>props.excludedConnections,()=>props.allowMixedDirections],schedule,{deep:true});
function replaceEntries(next:ProgramEntry[],fullyDescribed=complete.value){adoptionUndo.value=undefined;adoptionState.value=undefined;entries.value=next.map(entry=>({...entry}));complete.value=next.length>0 && fullyDescribed;selected.value="";}
function editEntries(next:ProgramEntry[]){invalidateAdoption();entries.value=next.map(entry=>({...entry}));}
function adoptEntries(next:ProgramEntry[],position:number){
 adoptionRevision.value++;
 adoptedPosition.value=position;
 editing.value=false;const before=programSnapshot();replaceEntries(next,true);
 adoptionUndo.value={before,after:JSON.stringify(programSnapshot())};adoptionState.value='adopted';
}
async function undoAdoption(){
 const previous=adoptionUndo.value;if(!previous)return;
 if(JSON.stringify(programSnapshot())!==previous.after){invalidateAdoption();return;}
 replaceEntries(previous.before.entries,previous.before.complete);adoptionState.value='undone';
 await nextTick();pickerButton.value?.focus();
}
const checkedPlan=computed(()=>preview.value && typeof preview.value!=='string'?preview.value:assessment.value);
const categoryGroups=computed(()=>groupFindings(checkedPlan.value,props.locale,message));
const categoryIds=computed(()=>new Set(categoryGroups.value.flatMap(group=>group.entryIds)));
const conflictIds=computed(()=>new Set(checkedPlan.value?.personalConflicts.map(f=>f.entryId)));
function expanded(entry:Entry){
 return editing.value || selected.value===entry.id;
}
function actionLabel(action:string,index:number,entry:Entry){
 return [action,index+1,entry.code].join(' · ');
}
function positions(ids:string[]){
 return entries.value.flatMap((e,i)=>ids.includes(e.id)?[i+1]:[]).join(', ');
}
defineExpose({entryName,checkedPlan,assessment,openPicker,closePicker,pickerOpen,replaceEntries,editEntries,adoptEntries});
</script>
<template>
<div class="manual-editor"><p data-testid="adoption-feedback" tabindex="-1" role="status" aria-live="polite"><template v-if="adoptionState==='adopted'"><template v-if="adoptedPosition">{{locale==='de'?'Vorschlag':locale==='ru'?'Вариант':'Suggestion'}} {{adoptedPosition}} · </template></template>{{adoptionState?adoptionLabels[adoptionState]:''}}<small v-if="adoptionState==='adopted' && savedMessage">{{savedMessage}}</small></p><button v-if="adoptionUndo" data-testid="undo-adoption" @click="undoAdoption">{{adoptionLabels.undo}}</button>
<section class="program-check" v-if="entries.length">
<div data-testid="assessment">
 <div role="status">
  <p v-if="checking || preview==='pending'">{{labels.checking}}</p>
  <p v-else-if="failed">{{inputFailure?labels.input_unavailable:labels.failed}} <button @click="schedule">{{labels.retry}}</button></p>
  <template v-else-if="checkedPlan">
   <p v-if="complete || preview===checkedPlan">{{complete?checkLabels.always:checkLabels.once}}</p>
   <p>{{labels[checkedPlan.construction]}} · {{labels.total}}: <strong>{{number(checkedPlan.totalHundredths)}}</strong></p>
   <p v-if="checkedPlan.construction==='draft'">{{checkLabels.draft}}</p>
   <p v-if="preview==='failed'">{{labels.failed}}</p>
  </template>
 </div>
 <template v-if="checkedPlan">
  <template v-if="categoryGroups.length">
   <h3>{{labels.category}} ({{categoryGroups.length}})</h3>
   <ul><li v-for="({finding,entryIds,text},i) in categoryGroups" :key="i">
    <p>{{text}}</p>
    <small v-if="entryIds.length">{{checkLabels.positions}} {{positions(entryIds)}}</small>
    <button v-if="correctionType(finding.translationKey)" class="fix-requirement" @click="fixRequirement(correctionType(finding.translationKey)!)">{{correction[correctionType(finding.translationKey)!]}}</button>
    <details>
     <summary>{{checkLabels.source}}</summary>
     <code>{{finding.ruleId}}</code>
     <small v-if="finding.entryId">{{entries.find(e=>e.id===finding.entryId)?.code}}</small>
     <small v-if="finding.source"><SourceReference :source="finding.source" :locale="locale"/></small>
    </details>
   </li></ul>
  </template>
  <template v-if="checkedPlan.personalConflicts.length">
   <h3>{{labels.personal}} ({{checkedPlan.personalConflicts.length}})</h3>
   <ul><li v-for="(f,i) in checkedPlan.personalConflicts" :key="i">
    {{positions([f.entryId!])}} · {{entries.find(e=>e.id===f.entryId)?.code}}: {{conflictText(f,locale)}}
   </li></ul>
  </template>
 </template>
</div>
<div class="check-options">
<button v-if="!complete && assessment && !failed && (!preview || typeof preview==='string')" data-testid="requirements-preview"
 :disabled="preview==='pending'" @click="previewRequirements">{{preview==='failed'?labels.retry:previewTitle}}</button>
<label class="program-complete"><input type="checkbox" v-model="complete">{{labels.complete}}</label>
</div>
</section>
<div class="program-tools">
<button ref="pickerButton" data-testid="open-element-picker" class="manual-search" @click="openPicker"><ActionIcon name="add"/><span>{{pickerLabels.open}}</span></button>
<button v-if="entries.length" data-testid="edit-program" :class="{'result-icon':!editing}" :aria-label="editing ? pickerLabels.close : tools.edit" :aria-expanded="editing" aria-controls="planned-elements" @click="editing=!editing;selected=''"><template v-if="editing">{{pickerLabels.close}}</template><ActionIcon v-else name="edit"/></button>
</div>
<dialog ref="picker" class="element-picker" :aria-label="replacing ? actions.swap : pickerLabels.open" @cancel.prevent="closePicker" @keydown.esc.prevent="closePicker"><div class="picker-heading"><h2>{{replacing ? actions.swap : pickerLabels.open}}</h2><button data-testid="close-element-picker" @click="closePicker">{{multiple ? returnLabel : pickerLabels.close}}</button></div>
<div v-if="multiple" class="picker-summary">
 <div ref="order" class="picker-order" role="status" tabindex="0">{{receipt}}</div>
 <button :disabled="!lastAddition" @click="undoAddition">{{tools.undo}}</button>
</div>
<div class="manual-search">
 <label for="element-query">{{labels.search}}</label>
 <input id="element-query" ref="searchInput" data-testid="element-query" v-model="query" type="search">
 <button v-if="query" class="result-icon" :aria-label="actions.clear" @click="clearQuery"><ActionIcon name="close"/></button>
</div>
<div class="modes">
<button type="button" :aria-pressed="!connecting" @click="resetFilter">{{actions.single}}</button>
<ConnectionBuilder ref="builder" :replacement-label="replacing ? actions.swap : undefined" @mode="connecting=$event" :context="context" :limits="limits" :locale="locale" :excluded-connections="excludedConnections" :allow-mixed-directions="allowMixedDirections" @select="add" />
</div>
<div class="picker-tools">
  <select v-show="!connecting" :aria-label="tools.type" v-model="typeFilter">
    <option value="all">{{tools.all}}</option>
    <option value="jump">{{tools.jumps}}</option>
    <option value="spin">{{tools.spins}}</option>
    <option value="other">{{tools.other}}</option>
  </select>
  <button v-if="query || typeFilter!=='all'" class="result-icon" :aria-label="actions.reset" @click="resetFilter(); searchInput?.focus()"><ActionIcon name="resetFilters"/></button>
  <label v-show="!replacing"><input type="checkbox" data-testid="continuous-entry" v-model="multi">{{tools.multi}}</label>
</div>
<div v-if="!connecting" class="picker-receipt">
 <span v-if="typeFilter==='spin'||(query.trim() && matches.some(e=>e.family==='spin'))">{{spinHelp}}</span>
</div>
<p role="status" v-if="!connecting && repertoire && !matches.length">{{tools.empty}}</p>
<ul v-show="!connecting" class="element-choices" data-testid="repertoire"><li v-for="e in matches" :key="e.key"><code>{{e.code}}</code><span>{{formName(locale,e.form)}}<small v-if="e.level!=null && (e.family==='spin'||e.family==='step')">{{levelLabel(e.level)}}</small></span><span>{{number(e.baseHundredths)}}</span>
 <button v-if="replacing" :data-testid="`add-${e.code}`" :aria-label="actions.swap+' '+e.code" @click="add(e)" class="swap"><ActionIcon name="replace"/>{{actions.swap}}</button>
 <AddChoice v-else :data-testid="`add-${e.code}`" :label="labels.add+' '+e.code" @click="add(e)"/>
</li></ul>
</dialog>
<ol v-if="entries.length" id="planned-elements" class="program-list">
  <li v-for="(entry,index) in entries" :key="entry.id" data-testid="program-entry" :data-entry-id="entry.id" draggable="true"
      @dragstart="startDrag(entry,$event)" @dragover.prevent @drop.prevent="moveHere(index)" @dragend="dragging=''">
    <button class="entry-line" :aria-expanded="expanded(entry)" :title="actions.edit"
      @click="editing=false;selected=selected===entry.id?'':entry.id">
      <span class="entry-number">{{index+1}}</span>
      <code>{{entry.code}}</code>
      <span>{{entryName(entry)}}</span>
      <strong>{{number(checkedPlan?.elements.find(e=>e.entryId===entry.id)?.creditedHundredths)}}</strong>
    </button>
    <div v-show="expanded(entry)" class="entry-controls">
      <label><input type="checkbox" v-model="entry.retained">{{keepForSuggestions[locale]}}</label>
      <select v-if="variants(entry).length>1" :aria-label="actions.level" :value="entry.elementKey" @change="changeLevel(entry,$event)">
        <option v-for="item in variants(entry)" :value="item.key" :key="item.key">{{item.code}}</option>
      </select>
      <div class="entry-actions">
        <button class="result-icon" :disabled="index===0" :aria-label="actionLabel(labels.up,index,entry)" @click="edit(index,-1)"><ActionIcon name="up"/></button>
        <button class="result-icon" :disabled="index===entries.length-1" :aria-label="actionLabel(labels.down,index,entry)" @click="edit(index,1)"><ActionIcon name="down"/></button>
        <button class="result-icon remove" :aria-label="actionLabel(labels.remove,index,entry)" @click="edit(index,0)"><ActionIcon name="trash"/></button>
      </div>
    </div>
    <div v-if="expanded(entry) || categoryIds.has(entry.id) || conflictIds.has(entry.id)" class="correction">
      <div class="entry-finding" v-if="categoryIds.has(entry.id)">{{labels.violation}}</div>
      <div class="entry-finding" v-if="conflictIds.has(entry.id)">{{labels.conflict}}</div>
      <button class="swap" :aria-label="actionLabel(actions.swap,index,entry)" @click="swap(entry,$event)"><ActionIcon name="replace"/>{{actions.swap}}</button>
    </div>
  </li>
</ol>

</div>
</template>
<style scoped>
.picker-receipt{color:var(--muted);font-size:14px}
.picker-receipt:empty{display:none}
.picker-heading h2{margin:0}
.picker-heading button{flex:none;max-width:50%}
.picker-summary{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.picker-order{flex:1 1 14rem;line-height:1.5;max-height:4.5em;overflow:auto;overflow-wrap:anywhere;font-weight:600}
.picker-summary button{font-size:.9rem}
.element-choices small{display:block;color:var(--muted);font-weight:600}
.element-choices>li{min-height:56px}
.element-choices>li button{align-self:center}

.element-picker {margin:0 0 0 auto;inset:0;width:min(620px,100%);height:100dvh;max-height:100dvh;max-width:100%;border-radius:0;padding:20px;overscroll-behavior:contain}
.element-picker[open] {display:flex;flex-direction:column;gap:12px}
.element-picker[open] > * {flex-shrink:0}
.element-picker .element-choices {max-height:none;overflow:auto;flex-shrink:1;min-height:min(200px,30dvh);margin:0}
.modes {display:grid;grid-template-columns:1fr 1fr;gap:8px}
.modes > * {min-width:0}
.modes :deep(details[open]) {display:block}
.modes :deep(summary),.modes > button {display:block;min-height:44px;text-align:center;padding:10px 6px;border-radius:4px;border:1px solid var(--border);overflow-wrap:anywhere}
.modes :deep(details[open] summary),.modes > button[aria-pressed=true] {color:white;background:var(--accent)}
.modes:has(details[open]) {display:block}
.modes:has(details[open]) > button {width:100%;margin-bottom:6px}
.program-list button.entry-line {width:100%;text-align:left;background:transparent;padding:10px 0;border:none;border-radius:0;cursor:pointer;color:inherit;font-weight:400}
.entry-number {cursor:grab}
.program-list button.entry-line:hover,.program-list button.entry-line[aria-expanded=true] {background:#eaf3fa}
@media(max-width:700px){.element-picker {width:100%;padding:12px}}

.fix-requirement{display:block;margin-top:6px}
.picker-tools,.picker-tools label,.entry-controls {display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.picker-tools,.entry-controls {justify-content:space-between;margin-top:8px}
.picker-tools label {min-height:44px}
.picker-tools select {max-width:calc(100% - 52px)}
.element-picker .manual-search label{flex-basis:100%}
.element-picker .manual-search input{flex:1}
.manual-search input::-webkit-search-cancel-button{display:none}
.element-picker .result-icon::after{left:auto;right:0}
.picker-tools .result-icon{margin-left:auto}
.element-picker .picker-tools .result-icon::after{max-width:min(65vw,160px)}
.element-choices li {border-top:1px solid var(--line);overflow-wrap:anywhere}
.element-choices li code {flex:0 0 5.5em}
.program-tools .manual-search span {min-width:0;flex:0 1 auto}
.program-tools .manual-search svg {flex:none}
.program-tools {display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.program-tools .manual-search {flex:1}
.program-tools button {min-width:44px;overflow-wrap:anywhere}
.program-check {margin-bottom:12px;border-bottom:1px solid var(--line);font-variant-numeric:tabular-nums}
.check-options {display:flex;align-items:center;flex-wrap:wrap;column-gap:18px;font-size:.925rem}
.program-check h3 {margin:8px 0 4px;font-size:1rem}
.program-check ul {margin:0}
.program-check small {display:block}
.program-check code {white-space:normal;overflow-wrap:anywhere}
.program-check summary {color:var(--accent)}
.program-check label {display:flex;gap:8px;align-items:center;min-height:44px}
.program-tools .manual-search {color:var(--accent);border-color:var(--accent);font-weight:600}
.manual-editor [data-testid=assessment] p {margin:0;overflow-wrap:anywhere}
.program-list {margin:12px 0 0;font-variant-numeric:tabular-nums}
.program-list li {display:block;border-top:1px solid var(--line);padding:1px 0}
.entry-line {display:grid;grid-template-columns:1.75em minmax(4em,22%) 1fr auto;gap:8px;align-items:baseline;overflow-wrap:anywhere}
.entry-line span {margin:0}
.entry-line code {font-size:1em;font-weight:700;color:var(--accent)}
.entry-number {color:var(--muted)}
.entry-controls {font-size:.875rem}
.entry-controls label {flex-basis:auto;gap:4px}
.entry-actions {flex:1;align-items:center;min-width:min(100%,225px)}
.entry-actions .remove {color:#963114;margin-left:auto;border-color:transparent}
.program-tools .result-icon::after,.entry-actions .remove::after {left:auto;right:0}
.correction,.swap {display:flex;align-items:center;gap:6px}
.correction {flex-wrap:wrap;margin:6px 0}
.correction .swap {margin-left:auto}
.entry-finding {color:#963114;font-size:.925rem;margin-top:6px;overflow-wrap:anywhere}
.program-complete {padding:8px 0}
@media(max-width:600px){
  .entry-line {grid-template-columns:1.25em minmax(3.5em,22%) 1fr auto;font-size:.9rem;gap:5px}
  .entry-actions button {padding:6px}
  .element-choices li code {flex-basis:auto}
  .element-choices li span:first-of-type {min-width:6em}
}
</style>
