<script setup lang="ts">
import {spinGroups} from './spin-groups';
import {connectionIdentity} from './connection-text';
import AddChoice from './AddChoice.vue';
import ActionIcon from './ActionIcon.vue';
import {isSportsRules2026,topic} from './source-topics';
import SourceReference from './SourceReference.vue';
import {computed,ref,watch,nextTick,onMounted,onUnmounted} from 'vue';
import ConnectionBuilder from './ConnectionBuilder.vue';
import {type Source,type Context,type Limits,type Repertoire,type Element,type ProgramEntry,assessProgram,isAssessmentInputError,type Assessment} from './api';
import {keepForSuggestions,type Locale,formName,partLabel,baseValueFormatter} from './i18n';
import CheckResult from './CheckResult.vue';
import {checkState} from './library-assessments';
import {adultRepetition,conflictText,groupFindings} from './assessment-findings';
import {editorText as copy,checkText} from './manual-text';
const props=defineProps<{category?:string;sources?:Source[];context?:Context;limits:Limits;repertoire?:Repertoire;locale:Locale;excludedConnections?:string[];allowMixedDirections?:boolean}>();
type Entry=ProgramEntry;
const emit=defineEmits<{change:[entries:Entry[],complete:boolean];added:[id:string,code:string]}>();

const labels=computed(()=>copy[props.locale]);const query=ref(''),entries=ref<Entry[]>([]),complete=ref(false);
const picker=ref<HTMLDialogElement>(),pickerButton=ref<HTMLButtonElement>();
const pickerLabels=computed(()=>({en:{open:'Add an element',close:'Done'},de:{open:'Element hinzufügen',close:'Fertig'},ru:{open:'Добавить элемент',close:'Готово'}}[props.locale]));
const pickerOpen = ref(false);
let reopen = false;
const builder = ref<InstanceType<typeof ConnectionBuilder>>();
const connecting = ref(false);
const selected = ref('');
const replacing = ref('');
const original = computed(()=>entries.value.find(entry=>entry.id===replacing.value));
const dragging = ref('');
const actions = computed(() => ({
  en:{clear:'Clear search',reset:'Reset filters',swap:'Replace',current:'Current',level:'Level',jumpClass:'Jump class',edit:'Edit element'},
  de:{clear:'Suchfeld leeren',reset:'Filter löschen',swap:'Ersetzen',current:'Aktuell',level:'Level',jumpClass:'Sprungklasse',edit:'Element bearbeiten'},
  ru:{clear:'Очистить поиск',reset:'Сбросить фильтры',swap:'Заменить',current:'Сейчас выбрано',level:'Уровень',jumpClass:'Класс прыжка',edit:'Изменить элемент'}
}[props.locale]));
const searchInput=ref<HTMLInputElement>();
// A touch keyboard would cover the choices. Only a skater who taps the field asks for it.
const touch=matchMedia('(pointer:coarse)');
function focusSearch(){
  (touch.matches?picker.value:searchInput.value)?.focus({preventScroll:true});
}
function clearQuery(){
  query.value='';
  searchInput.value?.focus();
}
function resetFilter(){
  typeFilter.value='all';
  query.value='';
  builder.value?.closeBuilder();
}
type CatalogGroup='jump'|'spin'|'other';
const firstGroups=['jump','spin'] as const;
function chooseGroup(group:CatalogGroup){
  resetFilter();
  typeFilter.value=group;
  picker.value?.querySelector('.element-choices')?.scrollTo(0,0);
}
function showPicker(){
  if(!picker.value || picker.value.open)return;
  pickerOpen.value=true;
  picker.value.showModal();
  focusSearch();
}
function openPicker(){
  if(pickerOpen.value){
    reopen=!picker.value?.open;
    return;
  }
  history.pushState({...history.state,picker:true},'');
  showPicker();
}
const connectionTitle=ref<HTMLElement>(),connectionEntry=ref<HTMLButtonElement>();
// The browser reports Back later. A command in this interval waits for it.
let returning=false,afterBack:(()=>void)|undefined;
async function openConnections(first?:string){
  if(returning){afterBack=()=>openConnections(first);return;}
  history.pushState({...history.state,connections:true},'');
  builder.value?.openBuilder(first);
  await nextTick();
  connectionTitle.value?.focus({preventScroll:true});
}
function closeConnections(){
  if(returning||!history.state?.connections)return;
  returning=true;
  history.back();
}
function closePicker(){
  if(!pickerOpen.value)return;
  if(returning){afterBack=closePicker;return;}
  if(history.state?.picker){
    picker.value?.close();
    history.go(history.state.connections?-2:-1);
  }
  else dismiss();
}
function leave(){
  if(inConnections.value)closeConnections();
  else closePicker();
}
function dismiss(){
  picker.value?.close();
  pickerOpen.value=false;
  if(replacing.value || connecting.value)resetFilter();
  replacing.value='';
}
function pickerHistory(event:PopStateEvent){
  if(event.state?.picker){
    returning=false;
    if(!event.state.connections && connecting.value){
      builder.value?.closeBuilder();
      nextTick(()=>connectionEntry.value?.focus({preventScroll:true}));
    }else if(event.state.connections && !connecting.value)builder.value?.openBuilder();
    showPicker();
    const next=afterBack;afterBack=undefined;next?.();
  }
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
  const item=props.repertoire?.elements.find(e=>e.code===entry.code);
  chooseGroup(item ? groupOf(item) : /^(Ch|StSq)/.test(entry.code) ? 'other' : entry.code.includes('Sp') ? 'spin' : 'jump');
  openPicker();
  if(entry.code.includes('+'))void openConnections();
}
// The identity contains the level, the jump order and the direct step. A row can have a key from an earlier category.
const isCurrent=(key:string)=>!!original.value&&connectionIdentity(original.value.elementKey)===connectionIdentity(key);
function choiceLabel(key:string){
  return !replacing.value?labels.value.add:isCurrent(key)?actions.value.current:actions.value.swap;
}
// A jump has a listed rotation class. Only spins and step sequences have a level.
function variantLabel(entry:Entry){
  const item=props.repertoire?.elements.find(e=>e.code===entry.code);
  return item?.family==='jump'?actions.value.jumpClass:actions.value.level;
}
function variants(entry:Entry) {
  const elements=props.repertoire?.elements??[];
  const item=elements.find(e=>e.code===entry.code);
  return item && item.level!=null ? elements.filter(e=>e.form===item.form && e.level!=null) : [];
}
function changeLevel(entry:Entry,event:Event) {
  const code=(event.target as HTMLSelectElement).value;
  const item=variants(entry).find(e=>e.code===code);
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
const checkLabels=computed(()=>checkText[props.locale]);
function levelLabel(n:number){
 return n===0?{de:'Level B',en:'Basic level',ru:'Базовый уровень'}[props.locale]:
 {de:'Level',en:'Level',ru:'Уровень'}[props.locale]+' '+n;
}
const spinHelp=computed(()=>({
 de:'Level B = Basis. Für Level 1 brauchst du ein anerkanntes Levelmerkmal, z. B. eine schwierige Variation.',
 en:'B is the basic level. Level 1 needs a recognized feature such as a difficult variation.',
 ru:'B — базовый уровень. Для уровня 1 нужна зачтённая черта сложности, например сложная вариация.'
}[props.locale]));
function entryName(entry:Entry,compact=false){
 const parts=assessment.value?.elements.find(e=>e.entryId===entry.id)?.parts;
 if(parts)return parts.map(part=>partLabel(props.locale,compact?{...part,level:null}:part)).join(' + ');
 const solo=props.repertoire?.elements.find(e=>e.code===entry.code);
 return solo?formName(props.locale,solo.form):entry.code;
}
const assessment=ref<Assessment>(),checking=ref(false),failed=ref(false),inputFailure=ref(false);let revision=0,timer:ReturnType<typeof setTimeout>;
const tools = computed(() => ({
  en: {type:'Element type', jumps:'Jumps', spins:'Spins', other:'Choreography & steps', empty:'No match. Check the filter or search term.', edit:'Edit'},
  de: {type:'Elementart', jumps:'Sprünge', spins:'Pirouetten', other:'Choreo & Schritte', empty:'Kein Treffer. Filter oder Suchbegriff prüfen.', edit:'Bearbeiten'},
  ru: {type:'Тип элемента', jumps:'Прыжки', spins:'Вращения', other:'Шаги и хореография', empty:'Нет совпадений. Проверьте фильтр или запрос.', edit:'Изменить'}
}[props.locale]));
const typeFilter = ref<CatalogGroup|'all'>('all');
const toastSlot=ref<HTMLElement>();
const toastTarget=computed(()=>pickerOpen.value?toastSlot.value:undefined);
const inConnections=computed(()=>connecting.value&&!builder.value?.typed);
const connectionCopy=computed(()=>({
  en:{title:'Combination or sequence',build:'Build a combination or sequence',start:'Start a combination with',back:'Back to elements'},
  de:{title:'Kombi oder Sequenz',build:'Kombi oder Sequenz bauen',start:'Kombi beginnen mit',back:'Zurück zu den Elementen'},
  ru:{title:'Каскад или комбинация',build:'Собрать каскад или комбинацию',start:'Начать каскад с',back:'Назад к элементам'}
}[props.locale]));
watch(query,()=>picker.value?.querySelector('.element-choices')?.scrollTo(0,0),{flush:'post'});
watch(()=>entries.value.length,count=>{if(!count){complete.value=false;selected.value='';}});
function groupOf(e:Element):CatalogGroup{
  if(e.form==='W' || e.family==='jump')return 'jump';
  return e.family==='spin' && e.form!=='ChSp'?'spin':'other';
}
const matches = computed(() => {
  const text = query.value.trim().toLocaleLowerCase();
  return props.repertoire?.elements.filter(e => {
    const group=groupOf(e);
    return (text || typeFilter.value === 'all' || typeFilter.value === group)
      && `${e.code} ${formName(props.locale,e.form)}`.toLocaleLowerCase().includes(text);
  }) ?? [];
});
// Explain an empty result for a form such as "Axel" or a level such as "2T" and "SSp4".
const notPermitted=computed(()=>{
  const text=query.value.trim().toLocaleLowerCase();
  const [,turns,id,level]=/^([1-5]?)(.*?)([b1-4]?)$/.exec(text)!;
  const value=turns?Number(turns):level==='b'?0:level?Number(level):undefined;
  const excluded=!!text && props.repertoire?.forms.some(form=>{
    const exact=form.id.toLocaleLowerCase()===id;
    return form.available
      ?exact && value!==undefined && form.eligibleLevels.length>0 && !form.eligibleLevels.includes(value)
      :exact || formName(props.locale,form.id).toLocaleLowerCase().includes(text);
  });
  return excluded?{
    en:`Not permitted in ${props.category}.`,
    de:`In ${props.category} nicht erlaubt.`,
    ru:`Не разрешено в категории ${props.category}.`
  }[props.locale]:'';
});
// A search for one jump offers a connection that starts with this jump.
const firstJump=computed(()=>{
  const text=query.value.trim().toLocaleLowerCase();
  if(!text)return;
  const jumps=matches.value.filter(e=>groupOf(e)==='jump');
  const jump=jumps.find(e=>e.code.toLocaleLowerCase()===text)??(jumps.length===1?jumps[0]:undefined);
  return jump&&builder.value?.starts?.includes(jump.code)?jump.code:undefined;
});
const offersConnection=computed(()=>{
  const text=query.value.trim().toLocaleLowerCase();
  return text?!!firstJump.value||connectionCopy.value.build.toLocaleLowerCase().includes(text):typeFilter.value==='all'||typeFilter.value==='jump';
});
const sections=computed(()=>{
  const byGroup=(group:CatalogGroup)=>matches.value.filter(e=>groupOf(e)===group);
  const spins=byGroup('spin');
  return [
    {form:'',items:byGroup('jump')},
    ...spinGroups.map(({type,variants})=>({
      form:type,variants:variants.map(form=>({
        form,levels:spins.filter(e=>e.form===form)
      })).filter(variant=>variant.levels.length)
    })),
    {form:'other',items:byGroup('other')}
  ].filter(section=>'variants' in section ? section.variants.length : section.items.length);
});
const cancel=computed(()=>({en:'Cancel',de:'Abbrechen',ru:'Отмена'}[props.locale]));
const number=computed(()=>baseValueFormatter(props.locale));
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

  emit('added',id,e.code);
  closeConnections();
  await nextTick();
  if(hadQuery){
    focusSearch();
    picker.value?.querySelector('.element-choices')?.scrollTo(0,0);
  }
}
async function edit(index:number,move:number,event:MouseEvent){
  const button=event.currentTarget as HTMLButtonElement;
  const id=entries.value[index]!.id;
  if(move===0) entries.value.splice(index,1);
  else {
    const [entry]=entries.value.splice(index,1);
    entries.value.splice(index+move,0,entry!);
  }
  const next=move===0?entries.value[Math.min(index,entries.value.length-1)]?.id:id;
  if(selected.value===id)selected.value=next??'';
  await nextTick();
  if(move && !button.disabled){button.focus();return;}
  if(!next){pickerButton.value?.focus();return;}
  document.querySelector<HTMLElement>(`[data-entry-id="${next}"] .entry-actions button:not(:disabled)`)?.focus();
}
function requestAssessment(context:Context,own:number) {
  return assessProgram({
    context, personalLimits:props.limits,
    entries:entries.value.map(({id,elementKey})=>({id,elementKey})), submission:'complete',
    excludedConnections:props.excludedConnections??[], allowMixedDirections:props.allowMixedDirections??false
  },own);
}
async function assess(own:number) {
  if (!props.context) return;
  failed.value=false;
  inputFailure.value=false;
  try {
    const result = await requestAssessment(props.context,own);
    if (own !== revision) return;
    assessment.value=result;
  } catch(error) {
    if (own !== revision) return;
    failed.value=true;
    inputFailure.value=isAssessmentInputError(error);
  } finally {
    if (own === revision) checking.value=false;
  }
}

const correction = computed(()=>({
 en:{choose:'Choose',choreographicSpin:'Choose ChSp1',spin:'Choose a spin',step:'Choose a sequence',jump:'Choose an Axel'},
 de:{choose:'Auswählen',choreographicSpin:'ChSp1 auswählen',spin:'Pirouette auswählen',step:'Schrittfolge auswählen',jump:'Axel auswählen'},
 ru:{choose:'Выбрать',choreographicSpin:'Выбрать ChSp1',spin:'Выбрать вращение',step:'Выбрать дорожку',jump:'Выбрать аксель'}
}[props.locale]));
function correctionType(key?:string){
 if(key==='required_choreographic_spin')return 'choreographicSpin';
 if(key?.startsWith('required_') && key.endsWith('spin'))return 'spin';
 if(key==='required_step')return 'step';
 if(key==='required_axel')return 'jump';
}
function fixRequirement(kind:'spin'|'step'|'jump'|'choreographicSpin'){
 chooseGroup(kind==='step'||kind==='choreographicSpin'?'other':kind);
 query.value=kind==='jump'?formName(props.locale,'A'):'';
 void openPicker();
}
function schedule(){
  const own=++revision;
  assessment.value=undefined;
  clearTimeout(timer);
  checking.value=true;
  timer=setTimeout(()=>assess(own),120);
}
watch([entries,complete],()=>emit('change',entries.value.map(e=>({...e})),complete.value),{deep:true});
// Search requirements do not affect the manual assessment.
const assessmentEntries=computed(()=>JSON.stringify(entries.value.map(({id,elementKey})=>[id,elementKey])));
// Even an identical adoption needs a fresh complete check.
const adoptionRevision=ref(0);
watch([assessmentEntries,adoptionRevision,complete,()=>props.context,()=>props.limits,()=>props.excludedConnections,()=>props.allowMixedDirections],schedule,{deep:true});
function replaceEntries(next:ProgramEntry[],fullyDescribed=complete.value){entries.value=next.map(entry=>({...entry}));complete.value=next.length>0 && fullyDescribed;selected.value="";}
function editEntries(next:ProgramEntry[]){entries.value=next.map(entry=>({...entry}));}
function adoptEntries(next:ProgramEntry[]){
 adoptionRevision.value++;
 replaceEntries(next,true);
}
const categoryGroups=computed(()=>groupFindings(assessment.value,props.locale));
const excess=computed(()=>categoryGroups.value.flatMap(group=>group.excess));
function extra(id:string,index:number){
 return excess.value.some(f=>f.entryId===id && (f.componentIndex??0)===index);
}
const creditSource=computed(()=>{
 const source=props.sources?.find(isSportsRules2026);
 return source && {...source,
 location:{
  en:'Rule 612, p. 71. Only the extra jump loses its value in skating order.',
  de:'Regel 612, S. 71. In Laufreihenfolge verliert nur der überzählige Sprung seinen Wert.',
  ru:'Правило 612, с. 71. Только лишний прыжок в порядке исполнения теряет стоимость.'
 }[props.locale]
 };
});
// Only the extra jump gets the cause. The other rows of the group stay replaceable.
function categoryReasons(entry:Entry){
 return categoryGroups.value.filter(({excess,entryIds})=>
  excess.length?excess.some(f=>f.entryId===entry.id):entryIds.includes(entry.id)).map(group=>group.reason);
}
const replaceableIds=computed(()=>new Set(categoryGroups.value.flatMap(group=>group.entryIds)));
function personalConflicts(entry:Entry){
 return assessment.value?.personalConflicts.filter(f=>f.entryId===entry.id)??[];
}
function expanded(entry:Entry){
 return selected.value===entry.id;
}
function actionLabel(action:string,index:number,entry:Entry){
 return [action,index+1,entry.code].join(' · ');
}
function positions(ids:string[]){
 return entries.value.flatMap((e,i)=>ids.includes(e.id)?[i+1]:[]).join(', ');
}
function creditNote(entry:Entry){
 const row=assessment.value?.elements.find(e=>e.entryId===entry.id);
 const reduction=row?.creditReduction;
 if(!reduction)return '';
 const {percentage}=reduction;
 const table=number.value(reduction.tableHundredths);
 return {
  en:`Second solo ${entry.code} · ${percentage}% of ${table}`,
  de:`Zweiter Solo-${entry.code} · ${percentage} % von ${table}`,
  ru:`Второй сольный ${entry.code} · ${percentage} % от ${table}`
 }[props.locale]+' = '+number.value(row.creditedHundredths);
}
const libraryCheck=computed(()=>({
 plan:assessment.value,pending:checking.value,failed:failed.value&&!inputFailure.value
}));
const state=computed(()=>checkState(libraryCheck.value));
defineExpose({toastTarget,libraryCheck,entryName,assessment,openPicker,closePicker,pickerOpen,replaceEntries,editEntries,adoptEntries});
</script>
<template>
<div class="manual-editor">
<section class="program-check" v-if="entries.length">
<div data-testid="assessment">
 <div role="status" :data-check="state">
  <p class="assessment-summary">
   <CheckResult :state="state">{{labels[state]}}</CheckResult>
   <button v-if="failed" @click="schedule">{{labels.retry}}</button>
   <span v-if="assessment" class="credited"><span>{{labels.total}}</span> <strong>{{number(assessment.totalHundredths)}}</strong></span>
  </p>
 </div>
 <template v-if="assessment">
  <template v-if="categoryGroups.length">
   <h3>{{labels.category}} ({{categoryGroups.length}})</h3>
   <ul class="category-findings"><li v-for="({finding,sources,entryIds,text},i) in categoryGroups" :key="i">
    <p>{{text}}<small v-if="entryIds.length">{{checkLabels.positions}} {{positions(entryIds)}}</small></p>
    <button v-if="correctionType(finding.translationKey)" :aria-label="correction[correctionType(finding.translationKey)!]" @click="fixRequirement(correctionType(finding.translationKey)!)">{{correction.choose}}</button>
    <details>
     <summary :aria-label="checkLabels.source"><ActionIcon name="info"/></summary>
     <small v-for="(source,index) in sources" :key="index"><SourceReference :source="{...source,location:topic(source,locale,finding.translationKey)??source.location}" :locale="locale"/></small>
     <small v-if="creditSource && adultRepetition(finding.ruleId)"><SourceReference :source="creditSource" :locale="locale"/></small>
    </details>
   </li></ul>
  </template>
  <section v-if="assessment.personalConflicts.length" class="personal">
   <h3>{{labels.personal}} ({{assessment.personalConflicts.length}})</h3>
   <ul><li v-for="(f,i) in assessment.personalConflicts" :key="i">
    {{positions([f.entryId!])}} · {{entries.find(e=>e.id===f.entryId)?.code}}: {{conflictText(f,locale)}}
   </li></ul>
  </section>
 </template>
</div>
</section>
<dialog ref="picker" class="element-picker" tabindex="-1" :aria-label="inConnections ? connectionCopy.title : replacing ? actions.swap : pickerLabels.open" @cancel.prevent="leave" @keydown.esc.prevent="leave">
<div v-if="inConnections" class="picker-heading connection-heading">
 <button class="result-icon" data-testid="close-connections" :aria-label="connectionCopy.back" @click="closeConnections"><ActionIcon name="previous"/></button>
 <h2 ref="connectionTitle" tabindex="-1">{{connectionCopy.title}}</h2>
</div>
<div v-else class="picker-heading"><h2>{{replacing ? actions.swap : pickerLabels.open}}</h2><span>{{category}}</span></div>
<div v-if="original" class="original-entry">
 <strong>{{entries.indexOf(original)+1}}. {{original.code}}</strong> · {{entryName(original)}} · {{number(assessment?.elements.find(e=>e.entryId===original?.id)?.creditedHundredths)}}
</div>
<div v-show="!inConnections" class="manual-search">
 <label for="element-query">{{labels.search}}</label>
 <input id="element-query" ref="searchInput" data-testid="element-query" v-model="query" type="search">
 <button v-if="query" class="result-icon" :aria-label="actions.clear" @click="clearQuery"><ActionIcon name="close"/></button>
 <button v-if="query || typeFilter!=='all'" class="result-icon" :aria-label="actions.reset" @click="resetFilter(); focusSearch()"><ActionIcon name="resetFilters"/></button>
</div>
<div v-show="!connecting" class="modes" role="group" :aria-label="tools.type">
 <button v-for="group in firstGroups" :key="group" :data-testid="'catalog-'+group" :aria-pressed="!query && typeFilter===group" @click="chooseGroup(group)">{{group==='jump'?tools.jumps:tools.spins}}</button>
 <button :aria-pressed="!query && typeFilter==='other'" @click="chooseGroup('other')">{{tools.other}}</button>
</div>
<ConnectionBuilder ref="builder" v-show="connecting" class="catalog-builder" v-model:query="query" :replacement-label="replacing ? actions.swap : undefined" :current-key="original?.elementKey" :current-label="actions.current" @mode="connecting=$event" :context="context" :limits="limits" :locale="locale" :excluded-connections="excludedConnections" :allow-mixed-directions="allowMixedDirections" @select="add" />
<div v-if="!connecting" class="picker-receipt">
 <span v-if="query.trim() ? matches.some(e=>groupOf(e)==='spin') : typeFilter==='spin'">{{spinHelp}}</span>
</div>
<p role="status" v-if="!connecting && repertoire && !matches.length && !offersConnection">{{notPermitted||tools.empty}}</p>
<div v-show="!connecting" class="element-choices" data-testid="repertoire">
<button v-if="offersConnection" ref="connectionEntry" class="connection-entry" data-testid="open-connections" @click="openConnections(firstJump)"><span>{{firstJump?connectionCopy.start+' '+firstJump:connectionCopy.build}}</span><ActionIcon name="next"/></button>
<template v-for="section in sections" :key="section.form">
<template v-if="'variants' in section">
<h3>{{formName(locale,section.form)}}</h3>
<ul>
 <li v-for="variant in section.variants" :key="variant.form" class="spin-variant">
  <div><code>{{variant.form}}</code> <template v-if="variant.form!==section.form">{{formName(locale,variant.form)}}</template></div>
  <div class="spin-levels">
   <button v-for="e in variant.levels" :key="e.key" :data-testid="`add-${e.code}`"
     :aria-description="e.level!=null ? levelLabel(e.level)+' · '+number(e.baseHundredths) : undefined"
     :aria-label="choiceLabel(e.key)+' '+e.code" :disabled="isCurrent(e.key)" :class="{'current-choice':isCurrent(e.key)}" @click="add(e)">
    <small v-if="replacing">{{choiceLabel(e.key)}}</small>
    <code>{{e.code}}</code><strong>{{number(e.baseHundredths)}}</strong>
    <small v-if="e.level!=null">{{levelLabel(e.level)}}</small>
   </button>
  </div>
 </li>
</ul>
</template>
<ul v-else><li v-for="e in section.items" :key="e.key"><code>{{e.code}}</code><span>{{formName(locale,e.form)}}<small v-if="e.level!=null && (e.family==='spin'||e.family==='step')">{{levelLabel(e.level)}}</small></span><span>{{number(e.baseHundredths)}}</span>
 <button v-if="replacing" :data-testid="`add-${e.code}`" :aria-label="choiceLabel(e.key)+' '+e.code" :disabled="isCurrent(e.key)" @click="add(e)" class="swap" :class="{'current-choice':isCurrent(e.key)}"><ActionIcon v-if="!isCurrent(e.key)" name="replace"/>{{choiceLabel(e.key)}}</button>
 <AddChoice v-else :data-testid="`add-${e.code}`" :label="labels.add+' '+e.code" @click="add(e)"/>
</li></ul>
</template></div>
<div v-show="!inConnections" class="picker-footer">
 <div v-show="!replacing" ref="toastSlot" class="picker-toast" role="status"></div>
 <button data-testid="close-element-picker" :class="{primary:!replacing}" @click="closePicker">{{replacing ? cancel : pickerLabels.close+' ('+entries.length+')'}}</button>
</div>
</dialog>
<ol v-if="entries.length" id="planned-elements" class="program-list">
  <li v-for="(entry,index) in entries" :key="entry.id" data-testid="program-entry" :data-entry-id="entry.id" draggable="true"
      @dragstart="startDrag(entry,$event)" @dragover.prevent @drop.prevent="moveHere(index)" @dragend="dragging=''">
    <button class="entry-line" :aria-expanded="expanded(entry)" :title="actions.edit"
      @click="selected=selected===entry.id?'':entry.id">
      <span class="entry-number">{{index+1}}</span>
      <code><template v-for="(code,i) in entry.code.split('+')" :key="i"><template v-if="i">+<wbr></template><mark v-if="extra(entry.id,i)">{{code}}</mark><template v-else>{{code}}</template></template></code>
      <span>{{entryName(entry,true)}}</span>
      <strong>{{number(assessment?.elements.find(e=>e.entryId===entry.id)?.creditedHundredths)}}</strong>
      <span class="expand-arrow" aria-hidden="true"></span>
    </button>
    <p v-if="creditNote(entry)" class="credit-note">{{creditNote(entry)}}</p>
    <p v-for="reason in categoryReasons(entry)" :key="reason" class="entry-finding">{{reason}}</p>
    <p v-for="(conflict,i) in personalConflicts(entry)" :key="i" class="entry-finding personal">{{labels.conflict}} · {{conflictText(conflict,locale)}}</p>
    <div v-show="expanded(entry) || replaceableIds.has(entry.id) || personalConflicts(entry).length" class="entry-controls" :class="{expanded:expanded(entry)}">
      <label v-show="expanded(entry)"><input type="checkbox" v-model="entry.retained">{{keepForSuggestions[locale]}}</label>
      <label v-if="variants(entry).length>1" v-show="expanded(entry)"><span>{{variantLabel(entry)}}</span><select :aria-label="variantLabel(entry)" :value="entry.code" @change="changeLevel(entry,$event)">
        <option v-for="item in variants(entry)" :value="item.code" :key="item.key">{{item.code}}</option>
      </select></label>
      <div class="entry-actions">
        <button v-show="expanded(entry)" class="result-icon" :disabled="index===0" :aria-label="actionLabel(labels.up,index,entry)" @click="edit(index,-1,$event)"><ActionIcon name="up"/></button>
        <button v-show="expanded(entry)" class="result-icon" :disabled="index===entries.length-1" :aria-label="actionLabel(labels.down,index,entry)" @click="edit(index,1,$event)"><ActionIcon name="down"/></button>
        <button class="swap" :aria-label="actionLabel(actions.swap,index,entry)" @click="swap(entry,$event)"><ActionIcon name="replace"/>{{actions.swap}}</button>
        <button v-show="expanded(entry)" class="result-icon remove" :aria-label="actionLabel(labels.remove,index,entry)" @click="edit(index,0,$event)"><ActionIcon name="trash"/></button>
      </div>
    </div>
  </li>
</ol>
<p v-else class="empty-program">{{ {en:'No elements yet',de:'Noch keine Elemente',ru:'Пока нет элементов'}[locale]}}</p>
<div class="program-tools">
<button ref="pickerButton" data-testid="open-element-picker" class="manual-search main-action" @click="openPicker"><ActionIcon name="add"/><span>{{pickerLabels.open}}</span></button>
<slot/>
</div>

</div>
</template>
<style scoped>
.original-entry{overflow-wrap:anywhere;border-bottom:1px solid var(--border);padding-bottom:8px}
.picker-receipt{color:var(--muted);font-size:14px}
.picker-receipt:empty{display:none}
.picker-heading h2{margin:0}
.connection-heading{justify-content:flex-start!important}
.connection-heading h2:focus{outline:none}
.connection-entry{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:56px;padding:8px 12px;border:1px solid var(--accent);border-radius:8px;background:var(--ice);color:var(--accent);font-weight:600;text-align:left}
.connection-entry:focus-visible{outline-offset:-3px}
.picker-footer{display:grid;gap:6px;margin-top:auto}
.picker-toast{min-height:48px}
.picker-footer .primary{background:var(--accent);color:white;border-color:var(--accent);font-weight:600}
.picker-toast :deep(.app-toast){position:static;transform:none;width:100%;max-width:none;justify-content:space-between;padding:0 12px;min-height:48px}
.picker-toast :deep(.app-toast p){margin:4px 0}
.element-picker .catalog-builder{display:flex;flex-direction:column;flex:1 1 auto;min-height:200px}
.element-picker :deep(.connection-builder){display:flex;flex-direction:column;flex:1;min-height:0}
.element-picker :deep(.connection-options){flex:1 1 0;min-height:52px;overflow:auto;align-content:start;margin:4px 0;padding:3px}
.element-choices ul{list-style:none;padding:0;margin:0}
.element-choices h3{margin:0;padding:10px 0;color:var(--accent);font-size:1rem}
.element-choices small{display:block;color:var(--muted);font-weight:600}
.element-choices li{min-height:56px}
.element-choices li button{align-self:center}

.element-picker {margin:0 0 0 auto;inset:0;width:min(620px,100%);height:100dvh;max-height:100dvh;max-width:100%;border-radius:0;padding:20px;overscroll-behavior:contain}
.element-picker[open] {display:flex;flex-direction:column;gap:12px}
.element-picker[open] > * {flex-shrink:0}
.element-picker .element-choices {max-height:none;overflow:auto;flex-shrink:1;min-height:min(200px,30dvh);margin:0}
.modes {display:grid;grid-template-columns:1fr 1fr 1.6fr;gap:8px;font-size:.9rem}
.modes > button {min-width:0;font-size:inherit}
.modes > button {transition:none}
.modes > button {display:block;min-height:44px;text-align:center;padding:10px 6px;border-radius:4px;border:1px solid var(--border);overflow-wrap:anywhere}
.modes > button[aria-pressed=true] {color:white;background:var(--accent)}
.picker-heading{display:flex;justify-content:space-between;align-items:center;gap:8px}
@media(max-height:600px){
 .element-picker[open]{gap:6px;padding:8px}
 .picker-heading h2{font-size:1rem}
 .picker-footer{grid-template-columns:minmax(0,1fr) auto}
}
.program-list button.entry-line {width:100%;text-align:left;background:transparent;padding:10px 0;border:none;border-radius:0;cursor:pointer;color:inherit;font-weight:400}
.entry-number {cursor:grab;white-space:nowrap}
.program-list button.entry-line:hover,.program-list button.entry-line[aria-expanded=true] {background:var(--ice)}
@media(max-width:700px){.element-picker {width:100%;padding:12px}}

.entry-controls {display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.entry-controls {justify-content:space-between;margin-top:8px}
.element-picker .manual-search label{flex-basis:100%}
.element-picker .manual-search input{flex:1}
.manual-search input::-webkit-search-cancel-button{display:none}
.element-picker .result-icon::after{left:auto;right:0}
.element-choices li.spin-variant {display:grid;grid-template-columns:100%;padding:10px 0}
.spin-levels {display:grid;grid-template-columns:repeat(auto-fit,minmax(126px,1fr));gap:8px}
.spin-levels button {display:grid;grid-template-columns:1fr auto;align-content:center;min-height:56px;padding:6px 8px;text-align:left;font-variant-numeric:tabular-nums}
.spin-levels small {grid-column:1/-1;color:inherit}
.spin-levels button:focus-visible {outline-offset:-3px}
.element-choices li {border-top:1px solid var(--line);overflow-wrap:anywhere}
.element-choices li code {flex:0 0 5.5em}
.program-tools .manual-search span {min-width:0;flex:0 1 auto}
.program-tools .manual-search svg {flex:none}
.program-tools {display:grid;grid-template-columns:100%;gap:10px}

.program-tools button {min-width:44px;overflow-wrap:anywhere}
.program-check {margin-bottom:18px;font-variant-numeric:tabular-nums}
.program-check [role=status] {padding:14px 16px;border-radius:12px;font-size:.9rem}
.assessment-summary {display:flex;align-items:center;justify-content:space-between;gap:10px}
.check-state {font-weight:500}
.assessment-summary button {flex:none;white-space:nowrap}
[data-check=failed] .assessment-summary {flex-wrap:wrap}
.credited {order:-1;display:flex;align-items:center;gap:2px 8px;flex-wrap:wrap;max-width:51%;overflow-wrap:normal;font-size:1rem;font-weight:600}
.credited strong {font-size:1.875rem;font-weight:700;line-height:1.5}
.personal {border-left:3px solid var(--border);padding-left:10px}
.entry-finding.personal {color:var(--ink)}
.program-check h3 {margin:8px 0 4px;font-size:1rem}
.program-check ul {margin:0}
.program-check small {display:block}
.program-check details {overflow-wrap:anywhere}
.program-check summary {color:var(--accent)}
.program-check .category-findings {list-style:none;padding:0}
.category-findings li {display:grid;grid-template-columns:1fr auto auto;align-items:center;gap:0 6px;padding:4px 0;border-bottom:1px solid var(--line)}
.category-findings details,.category-findings summary {grid-column:3}
.category-findings details[open] {display:contents}
.category-findings details[open]::details-content {grid-column:1/-1}
.category-findings summary {display:grid;place-items:center;list-style:none;width:44px;height:44px;cursor:pointer}
.category-findings details[open] summary {margin-bottom:8px}
.category-findings summary::-webkit-details-marker {display:none}

.manual-editor [data-testid=assessment] p {margin:0;overflow-wrap:anywhere}
.program-list {margin:12px 0 0;font-variant-numeric:tabular-nums}
.program-list li {display:block;border:0;border-bottom:1px solid var(--line);padding:0}
.entry-line {display:grid;grid-template-columns:1.1rem 3.8rem 1fr auto 1.2rem;gap:8px;align-items:center;min-height:66px;overflow-wrap:anywhere}
mark {background:#fee4d7;color:#882a10;text-decoration:underline double;text-underline-offset:3px}
.entry-line span {margin:0}
.entry-line code {font-size:1em;font-weight:700;color:var(--accent)}
.entry-number {text-align:center;color:var(--muted);font-size:.875rem}
.entry-line code,.entry-line strong {font-family:inherit;font-size:1rem}
.expand-arrow {width:7px;height:7px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);justify-self:center}
[aria-expanded=true] .expand-arrow {transform:rotate(225deg)}
.entry-controls {font-size:.875rem}
.entry-controls label {min-height:44px;flex-basis:auto;gap:4px}
.entry-actions {flex:1;align-items:center;min-width:min(100%,225px)}
.entry-actions .remove {color:#963114;margin-left:auto;border-color:transparent}
.program-tools .result-icon::after,.entry-actions .remove::after {left:auto;right:0}
.swap {display:flex;align-items:center;gap:6px}
.entry-controls:not(.expanded) .swap {margin-left:auto}
.credit-note {margin:0 0 10px;padding-left:calc(1.1rem + 8px);color:var(--muted);font-size:.875rem;overflow-wrap:anywhere}
.entry-finding {color:#963114;font-size:.925rem;margin:0 0 6px;padding-left:calc(1.1rem + 8px);overflow-wrap:anywhere}
@media(max-width:600px){
  .entry-line {font-size:.925rem;gap:8px}
  .entry-actions button {padding:6px}
  .element-choices li code {flex-basis:auto}
  .element-choices li span:first-of-type {min-width:6em}
}
</style>
