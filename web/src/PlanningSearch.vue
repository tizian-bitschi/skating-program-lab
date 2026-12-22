<script setup lang="ts">
import {computed,nextTick,onBeforeUnmount,onMounted,ref,watch} from 'vue';
import {useRequiredCheck} from './required-check';
import {conflictText} from './assessment-findings';
import {excessJump} from './manual-text';
import ActionIcon from './ActionIcon.vue';
import {appText} from './app-text';
import ResultList,{pageSize} from './ResultList.vue';
import ProgramElements, {type ResultEntry,type ResultAssessment} from './ProgramElements.vue';
import {connectionIdentity,connectionText,isJumpSequence} from './connection-text';
import {type Context,type Repertoire,type Limits,type ProgramEntry,type Assessment} from './api';
import {type Locale} from './i18n';
const props=defineProps<{active:boolean;profileLabel?:string;assessment?:Assessment;programName:string;currentBv?:number|null;repertoire?:Repertoire;context?:Context;limits:Limits;entries:ProgramEntry[];locale:Locale;excludedConnections:string[];allowMixedDirections:boolean}>();
const emit=defineEmits<{review:[panel:'ability'|'exclusions',event:Event];adopt:[entries:ProgramEntry[],position:number];variant:[entries:ProgramEntry[],position:number];exclude:[key:string];results:[open:boolean];comparison:[open:boolean]}>();
const copy={
 en:{service_unavailable:'The service is unavailable. Your confirmed programs remain available. Start a new calculation when the service returns.',control_invalid:'This action is unavailable for the current calculation state.',pause:'Pause collection',continue:'Continue collection',paused:'Collection paused.',pauseRequested:'Pause requested…',continueRequested:'Continue requested…',compare:'Compare',comparison:'Selected programs',calculate:'Calculate suggestions',cancel:'Cancel calculation',retry:'Retry connection',proving:'Proving the maximum…',collecting:'Maximum proved. Collecting alternatives…',completed:'All highest-value variants found.',cancelled:'Calculation cancelled.',infeasible:'No compliant program exists for these constraints.',failed:'Calculation failed.',maximum:'Proved maximum BV',adopt:'Adopt suggestion {number}',retained:'Retained',added:'Added',stale:'These results refer to earlier constraints. Calculate again to use a current program.',count:'Suggestions found',requested:'Cancellation requested…',connection:'Connection interrupted. The current search identity is retained.',request_invalid:'Check the retained elements and planning restrictions.',unsupported_search:'This planning context does not support calculation.',internal_failure:'The program could not be verified. Start a new calculation.',search_capacity:'The service is busy. This calculation has not started.',session_unavailable:'This session is unavailable. Start a new calculation.',newCalculation:'Start a new calculation'},
 de:{service_unavailable:'Der Dienst ist nicht verfügbar. Vorschläge bleiben erhalten. Nach der Wiederherstellung eine neue Berechnung starten.',control_invalid:'Diese Aktion ist im aktuellen Berechnungszustand nicht verfügbar.',pause:'Sammlung pausieren',continue:'Sammlung fortsetzen',paused:'Sammlung pausiert.',pauseRequested:'Pause angefordert…',continueRequested:'Fortsetzung angefordert…',compare:'Vergleichen',comparison:'Ausgewählte Vorschläge',calculate:'Vorschläge berechnen',cancel:'Berechnung abbrechen',retry:'Verbindung erneut versuchen',proving:'Suche nach dem höchsten Basiswert…',collecting:'Höchster Basiswert gefunden. Suche nach weiteren Vorschlägen…',completed:'Alle Vorschläge mit höchstem Basiswert gefunden.',cancelled:'Berechnung abgebrochen.',infeasible:'Für diese Vorgaben existiert kein regelkonformes Programm.',failed:'Berechnung fehlgeschlagen.',maximum:'Höchster Basiswert',adopt:'Vorschlag {number} übernehmen',retained:'Beibehalten',added:'Ergänzt',stale:'Vorgaben geändert. Aktualisiere die Vorschläge vor der Übernahme.',count:'Gefundene Vorschläge',requested:'Abbruch angefordert…',connection:'Verbindung unterbrochen. Die Identität der laufenden Suche bleibt erhalten.',request_invalid:'Beibehaltene Elemente und persönliche Vorgaben prüfen.',unsupported_search:'Dieser Planungskontext unterstützt keine Berechnung.',internal_failure:'Das Programm ließ sich nicht verifizieren. Neue Berechnung starten.',search_capacity:'Der Dienst ist ausgelastet. Diese Berechnung wurde nicht gestartet.',session_unavailable:'Diese Sitzung ist nicht verfügbar. Neue Berechnung starten.',newCalculation:'Neue Berechnung starten'},
 ru:{service_unavailable:'Сервис недоступен. Подтверждённые программы сохранены. Когда сервис станет доступен, запустите новый расчёт.',control_invalid:'Это действие недоступно в текущем состоянии расчёта.',pause:'Приостановить сбор',continue:'Продолжить сбор',paused:'Сбор приостановлен.',pauseRequested:'Запрошена пауза…',continueRequested:'Запрошено продолжение…',compare:'Сравнить',comparison:'Выбранные программы',calculate:'Рассчитать варианты',cancel:'Отменить расчёт',retry:'Повторить подключение',proving:'Доказательство максимума…',collecting:'Максимум доказан. Поиск альтернатив…',completed:'Найдены все варианты с максимальной базовой стоимостью.',cancelled:'Расчёт отменён.',infeasible:'Для этих ограничений нет программы, соответствующей правилам.',failed:'Расчёт завершился с ошибкой.',maximum:'Доказанная максимальная базовая стоимость',adopt:'Принять вариант {number}',retained:'Сохранено',added:'Добавлено',stale:'Эти результаты относятся к прежним ограничениям. Запустите новый расчёт.',count:'Найденные варианты',requested:'Запрошена отмена…',connection:'Соединение прервано. Идентификатор текущего поиска сохранён.',request_invalid:'Проверьте обязательные элементы и личные ограничения.',unsupported_search:'Расчёт недоступен для выбранных правил.',internal_failure:'Не удалось проверить программу. Запустите новый расчёт.',search_capacity:'Сервис занят. Этот расчёт не запущен.',session_unavailable:'Сессия недоступна. Запустите новый расчёт.',newCalculation:'Начать новый расчёт'}
};
const {required,plan,checking,checkFailed,conflicts,check,ready}=useRequiredCheck(props);
const checkText=computed(()=>({
 en:{retry:'Retry check',failed:'Could not check the required elements. You can still start a calculation for the service to check them.',checking:'Checking required elements…'},
 de:{retry:'Erneut prüfen',failed:'Prüfung der Vorgaben fehlgeschlagen. Du kannst die Berechnung trotzdem starten. Der Dienst prüft deine Vorgaben dabei erneut.',checking:'Vorgaben werden geprüft…'},
 ru:{retry:'Проверить ещё раз',failed:'Не удалось проверить обязательные элементы. Можно начать расчёт. Сервис проверит элементы ещё раз.',checking:'Проверка обязательных элементов…'}
}[props.locale]));
const labels=computed(()=>copy[props.locale]);
const connectionLabels=computed(()=>connectionText[props.locale]);
const adoptionHint=computed(()=>({
 en:'Replaces interchangeable entries. Use “Undo adoption” before editing the program or limits.',
 de:'Ersetzt freie Einträge. „Übernahme rückgängig machen“ bleibt bis zur nächsten Änderung verfügbar.',
 ru:'Заменяет необязательные элементы. «Отменить принятие» доступно до изменения программы или ограничений.'
}[props.locale]));
interface Result {id:string;entries:ResultEntry[];assessment:ResultAssessment}
interface Identity {id:string;accessToken:string;requestId:string;revision:number}
interface Update {id:string;requestId:string;revision:number;status:'running'|'paused'|'completed'|'cancelled'|'infeasible'|'failed';phase:'proving'|'collecting'|'terminal';maximumBaseHundredths:number|null;confirmedCount:number;cursor:number;results:Result[];diagnostics?:{ruleId?:string|null;entryIds:string[]}[];failure?:{code:string;entryIds?:string[]};controlRequested?:string}
const results=ref<Result[]>([]),update=ref<Update>(),stale=ref(false),busy=ref(false),connection=ref(false),problem=ref(''),cancelRequested=ref(false);
const includeCurrent=ref(false);
const compareCurrent=computed(()=>({en:'Compare my program',de:'Meine Kür vergleichen',ru:'Сравнить мою программу'}[props.locale]));
const selected=ref<string[]>([]);
const codeFilter=ref('');
function tokens(text:string){
 return text.toLowerCase().split(',').map(value=>value.trim()).filter(Boolean);
}
const query=computed(()=>tokens(codeFilter.value));
const codeInput=ref<HTMLInputElement>();
const noSequences=ref(false);
// Sorting does not remove results. Each result keeps its number and its selection.
const sortOrder=ref<'found'|'nearest'>('found');
watch(()=>props.context?.profile,()=>{noSequences.value=false;});
const noCombinations=ref(false),avoid=ref(''),spin=ref('');
watch(()=>props.entries.length,count=>{
 if(!count){
  sortOrder.value='found';
  includeCurrent.value=false;
  if(comparisonOpen.value && compared.value.length<2)void closeComparison();
 }
});
const spinCode=computed(()=>spin.value.trim().toLowerCase());
const avoidCode=computed(()=>tokens(avoid.value));
const filterValues=computed(()=>[query.value.join(','),noCombinations.value,noSequences.value,
 avoidCode.value.join(','),spinCode.value]);
const listKey=computed(()=>JSON.stringify([...filterValues.value,sortOrder.value]));
const activeFilters=computed(()=>filterValues.value.filter(Boolean).length);
const matchCount=computed(()=>{
 const total=results.value.length;
 const count=matches.value.length;
 const plural=new Intl.PluralRules(props.locale).select(total);
 const final=update.value?.status==='completed' && update.value.cursor>=update.value.confirmedCount;
 const prefix=final?'':{de:'Bisher: ',en:'So far: ',ru:'Пока: '}[props.locale];
 return prefix+{
  de:count+' von '+total+(total===1?' Vorschlag':' Vorschlägen'),
  en:count+' of '+total+(total===1?' suggestion':' suggestions'),
  ru:count+' из '+total+(plural==='one'?' варианта':' вариантов')
 }[props.locale];
});
const filtered=computed(()=>activeFilters.value>0);
// A skater can read a shorter list without filters.
const filterMinimum=6;
function resetFilters(){codeFilter.value='';avoid.value='';spin.value='';noCombinations.value=false;noSequences.value=false;}

const summary=computed(()=>({
 en:{partial:'Found so far',against:'vs.'},
 de:{partial:'Bisher gefunden',against:'gegenüber'},
 ru:{partial:'Найдено на данный момент',against:'по сравнению с'}
}[props.locale]));
const view=computed(()=>({
 en:{filters:'Filters',combinations:'No jump combinations',sequences:'No jump sequences',spin:'Spin code',avoid:'Avoid jump',sort:'Sort',found:'By number',nearest:'Closest to my program',reset:'Reset filters',none:'No match. The filters check only the suggestions found. Change or reset the filters.',current:'My program',delta:'Change in BV'},
 de:{filters:'Filter',combinations:'Keine Sprungkombis',sequences:'Keine Sprungsequenzen',spin:'Pirouettencode',avoid:'Sprung vermeiden',sort:'Sortierung',found:'Nach Nummer',nearest:'Meiner Kür am ähnlichsten',reset:'Filter zurücksetzen',none:'Kein Treffer. Die Filter prüfen nur die gefundenen Vorschläge. Ändere die Filter oder setze sie zurück.',current:'Meine Kür',delta:'Differenz'},
 ru:{filters:'Фильтры',combinations:'Без каскадов прыжков',sequences:'Без комбинаций прыжков',spin:'Код вращения',avoid:'Исключить прыжок',sort:'Сортировка',found:'По номеру',nearest:'Ближе к моей программе',reset:'Сбросить фильтры',none:'Совпадений нет. Фильтры проверяют только найденные варианты. Измените или сбросьте фильтры.',current:'Моя программа',delta:'Разница в стоимости'}
}[props.locale]));

// Count each matching whole element at most once, even for repeated entries.
function overlap(result:Result){
 const remaining=props.entries.map(e=>connectionIdentity(e.elementKey));
 return result.entries.filter(entry=>{
  const index=remaining.indexOf(connectionIdentity(entry.elementKey));
  if(index<0)return false;
  remaining.splice(index,1);
  return true;
 });
}
const matches=computed(()=>!filtered.value?results.value:results.value.filter(result=>
 (!query.value.length||query.value.some(code=>result.entries.some(entry=>entry.code.toLowerCase().includes(code)))) &&
 !result.entries.some((entry,i)=>result.assessment.elements[i]!.parts.length>1 &&
  (isJumpSequence(entry.elementKey)?noSequences.value:noCombinations.value)) &&
 (!spinCode.value||result.assessment.elements.some(e=>e.parts.some(part=>
  (part.family==='spin'||part.form==='ChSp') && part.code?.toLowerCase()===spinCode.value))) &&
 (!avoidCode.value.length||!result.assessment.elements.some(e=>e.parts.some(part=>
  (part.family==='jump'||part.form==='W') &&
  (avoidCode.value.includes(part.code?.toLowerCase()??'')||avoidCode.value.includes(part.form.toLowerCase())))))));
const sorted=computed(()=>{
 if(sortOrder.value==='found')return matches.value;
 return matches.value.map(result=>({result,distance:props.entries.length+result.entries.length-2*overlap(result).length}))
  .sort((a,b)=>a.distance-b.distance).map(pair=>pair.result);
});
// Bronze does not permit an Axel or a combination spin. All other categories permit one of the listed codes.
const examples=computed(()=>{
 const codes=(props.repertoire?.elements??[]).map(element=>element.code);
 return {jumps:'Lz, '+(codes.includes('1A')?'1A':'1T'),spin:['SSp1','CCoSp1'].find(code=>codes.includes(code))};
});
const filterLabel=computed(()=>({
 en:'Filter by code',de:'Code suchen',ru:'Фильтр по коду'
}[props.locale]));
const compared=computed(()=>results.value.filter(r=>selected.value.includes(r.id)));
const current=computed<Result|undefined>(()=>{
 if(!includeCurrent.value || !props.entries.length)return;
 const assessed=new Map(props.assessment?.elements.map(row=>[row.entryId,row]));
 return {
  id:'current',
  entries:props.entries.map(row=>({...row,requiredId:row.retained?row.id:null})),
  assessment:{totalHundredths:props.currentBv??null,elements:props.entries.map(row=>
   assessed.get(row.id)??{creditedHundredths:null,parts:[]})}
 };
});
const participants=computed(()=>current.value?[...compared.value,current.value]:compared.value);
const comparisonOpen=ref(false),openButton=ref<HTMLButtonElement>(),backButton=ref<HTMLButtonElement>();
const commonLabel=computed(()=>({en:'Common elements',de:'Gemeinsame Elemente',ru:'Общие элементы'}[props.locale]));
const comparisonLabels=computed(()=>({en:{differences:'Differences',same:'Same whole-element composition'},de:{differences:'Unterschiede',same:'Gleiche Zusammenstellung ganzer Elemente'},ru:{differences:'Различия',same:'Одинаковый состав целых элементов'}}[props.locale]));
let browsingY=0;
async function openComparison(){if(stale.value||comparisonOpen.value||participants.value.length<2)return;browsingY=window.scrollY;comparisonOpen.value=true;await nextTick();backButton.value?.focus({preventScroll:true});backButton.value?.scrollIntoView({block:'center'});}
async function closeComparison(){if(!comparisonOpen.value)return;comparisonOpen.value=false;await nextTick();openButton.value?.focus({preventScroll:true});window.scrollTo(0,browsingY);}
// Intersect whole-element multisets, preserving compound identity and duplicate counts.
function splitElements(programs: Result[]) {
 const groups=programs.map(result=>{
  const indices=new Map<string,number[]>();
  result.entries.forEach((entry,index)=>{
   const key=connectionIdentity(entry.elementKey)||entry.elementKey;
   const group=indices.get(key)??[];
   group.push(index);
   indices.set(key,group);
  });
  return indices;
 });
 const parts=programs.map(()=>({identical:[] as number[],different:[] as number[],creditChanges:[] as number[]}));
 // Pair the nth occurrence of each whole element across programs.
 for(const [key,first] of groups[0]??[]){
  const matches=groups.map(group=>group.get(key)??[]);
  const count=matches.reduce((min,list)=>Math.min(min,list.length),first.length);
  for(let n=0;n<count;n++){
   const credits=programs.map((program,i)=>program.assessment.elements[matches[i]![n]!]!.creditedHundredths);
   const changed=credits.some(value=>value!==credits[0]);
   matches.forEach((list,i)=>{
    parts[i]!.identical.push(list[n]!);
    if(changed)parts[i]!.creditChanges.push(list[n]!);
   });
  }
 }
 return new Map(programs.map((result,i)=>{
  const part=parts[i]!;
  part.identical.sort((a,b)=>a-b);
  part.different=result.entries.flatMap((_,index)=>part.identical.includes(index)?[]:[index]);
  return [result.id,part];
 }));
}
const comparisonParts=computed(()=>splitElements(participants.value));
const shared=computed(()=>{
 const first=compared.value[0];
 return first?comparisonParts.value.get(first.id)?.identical.map(i=>first.entries[i]!.code) ?? []:[];
});
const sameComposition=computed(()=>participants.value.every(program=>program.entries.length===shared.value.length));
const noExtra=computed(()=>({en:'No additional elements',de:'Keine weiteren Elemente',ru:'Нет дополнительных элементов'}[props.locale]));
const currentTotal=computed(()=>{
 const value=number(props.currentBv);
 return props.locale==='de'?'Basiswert '+value:value+' BV';
});
const difference=computed(()=>{
 const maximum=update.value?.maximumBaseHundredths;
 if(stale.value||!props.entries.length||props.currentBv==null||maximum==null)return '';
 const delta=maximum-props.currentBv;
 return (delta>0?'+':'')+number(delta);
});
const paused=computed(()=>busy.value && !stale.value && update.value?.status==='paused');
const tools=computed(()=>({
 en:{remove:'Deselect suggestion',hints:'Adoption and exclusions',replace:'Replaces'},
 de:{remove:'Vorschlag abwählen',hints:'Übernahme und Ausschlüsse',replace:'Ersetzt'},
 ru:{remove:'Снять выбор варианта',hints:'Принятие и исключения',replace:'Заменяет'}
}[props.locale]));

const selection=ref<HTMLElement>();
const list=ref<{$el:HTMLElement}>();
// The first program in the comparison adds the bar and can add a row above the list.
// Keep the selected suggestion and all actions that were visible clear of the bar.
watch([selected,includeCurrent],async([ids],[before])=>{
 if(!list.value)return;
 const added=ids.find(id=>!before.includes(id));
 const row=added&&list.value.$el.querySelector(`[data-result-id="${CSS.escape(added)}"]`);
 const actions=Array.from(list.value.$el.querySelectorAll('button')).filter(button=>{
  const {left,width,bottom}=button.getBoundingClientRect();
  return row&&row.contains(button)?button.checkVisibility():button.contains(document.elementFromPoint(left+width/2,bottom-1));
 });
 await nextTick();
 // The scroll padding includes the bar.
 actions.at(-1)?.scrollIntoView({block:'nearest'});
 // A row with open details can be higher than the view. Its box must stay visible.
 if(row)row.querySelector('.compare-toggle')?.scrollIntoView({block:'nearest'});
});
async function deselect(id:string,index:number){
 selected.value=selected.value.filter(item=>item!==id);
 await nextTick();
 const remaining=selection.value?.querySelectorAll('button');
 (remaining?.[index] ?? remaining?.[index-1] ?? codeInput.value)?.focus();
}
const replaceable=computed(()=>props.entries.filter(entry=>!entry.retained).map(entry=>entry.code).join(' · '));
const resultsOpen=ref(false),cancelledBeforeStart=ref(false);
const showingList=computed(()=>resultsOpen.value&&!comparisonOpen.value);
const resultsTitle=computed(()=>({en:'Results',de:'Ergebnisse',ru:'Результаты'}[props.locale]));
const canReturn=computed(()=>!!(busy.value||cancelledBeforeStart.value||problem.value||update.value));
let settingsY=0,fromExisting=false;
const resultsButton=ref<HTMLButtonElement>();
async function showResults(open:boolean,push=false){
 if(open===resultsOpen.value||open&&!canReturn.value)return;
 if(open){
  settingsY=window.scrollY;
  fromExisting=!!resultsButton.value&&document.activeElement===resultsButton.value;
 }
 resultsOpen.value=open;
 if(push)emit('results',open);
 await nextTick();
 if(open){
  window.scrollTo(0,0);
  document.getElementById('suggestions')?.focus({preventScroll:true});
 }else{
  window.scrollTo(0,settingsY);
  (fromExisting||busy.value||calculateButton.value?.disabled?resultsButton.value:calculateButton.value)?.focus({preventScroll:true});
 }
}
const calculateButton=ref<HTMLButtonElement>();
const pendingControl=ref<{action:'pause'|'continue'|'cancel';commandId:string}>();
// A control or newer read supersedes every older in-flight status snapshot.
let pollSequence=0;
let generation=0,identity:Identity|undefined,cursor=0,timer:ReturnType<typeof setTimeout>|undefined;
let creation:{body:unknown;generation:number}|undefined;
function ordered(value:unknown):unknown {if(Array.isArray(value))return value.map(ordered);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,ordered(v)]));return value;}
// Whole-entry order, replaceable content, completeness and presentation do not
// alter this freely placed composition problem. Required occurrences keep IDs.
const signature=computed(()=>JSON.stringify(ordered({context:props.context,limits:props.limits,required:[...required.value].sort((a,b)=>a.id.localeCompare(b.id)),excluded:[...props.excludedConnections].sort(),mixed:props.allowMixedDirections})));
async function request<T>(path:string,method='GET',body?:unknown,owner?:Identity):Promise<T>{const response=await fetch(path,{method,headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(owner?{Authorization:`Bearer ${owner.accessToken}`}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});if(!response.ok)throw new Error((await response.json().catch(()=>({code:'service_unavailable'}))).code);return response.json();}
function number(value:number|null|undefined){return value==null?'—':new Intl.NumberFormat(props.locale,{minimumFractionDigits:2,maximumFractionDigits:2}).format(value/100);}
function stopPolling(){pollSequence++;if(timer)clearTimeout(timer);timer=undefined;}
async function release(owner:Identity){try{await request(`/api/v1/searches/${owner.id}`,'DELETE',undefined,owner);}catch{/* The independent service lease reaches disconnected owners. */}}
function invalidate(){cancelledBeforeStart.value=false;generation++;stopPolling();if(identity)void release(identity);identity=undefined;creation=undefined;busy.value=false;connection.value=false;cancelRequested.value=false;pendingControl.value=undefined;if(results.value.length||update.value?.maximumBaseHundredths!=null)stale.value=true;}
watch(signature,()=>{
 invalidate();
 problem.value='';
 if(!stale.value){update.value=undefined;resultsOpen.value=false;}
});
const invalidRequest=computed(()=>['invalid_cursor','creation_conflict','invalid_entry_id','malformed_json','request_invalid'].includes(problem.value));
const needsReview=computed(()=>invalidRequest.value||(!stale.value&&update.value?.status==='infeasible'));
const reviewText=computed(()=>({
 en:{help:'Check your requirements and restrictions.',limits:'Review ability',excluded:'Review exclusions',personal:'Personal conflict',rows:'Rows',spinCount:'Too many required spins',spinType:'The spin type repeats'},
 de:{help:'Prüfe deine Vorgaben und Einschränkungen.',limits:'Können prüfen',excluded:'Ausschlüsse prüfen',personal:'Persönlicher Konflikt',rows:'Zeilen',spinCount:'Zu viele Pirouetten festgelegt',spinType:'Die Pirouettenart wiederholt sich'},
 ru:{help:'Проверьте обязательные элементы и ограничения.',limits:'Проверить навыки',excluded:'Проверить исключения',personal:'Личное ограничение',rows:'Строки',spinCount:'Слишком много обязательных вращений',spinType:'Тип вращения повторяется'}
}[props.locale]));
// Each reason that disables the calculation. It stays with the disabled button.
const blockReasons=computed(()=>[
 ...conflicts.value.map(({code,ids,excessIds})=>{
  const rows=(list:string[])=>props.entries.flatMap((entry,i)=>list.includes(entry.id)?[i+1]:[]).join(', ');
  return `${excessJump[props.locale]} · ${rows(excessIds)} · ${code} · ${reviewText.value.rows} ${rows(ids)}`;
 }),
 ...personalBlocks.value
]);
const personalBlocks=computed(()=>plan.value?.personalConflicts.flatMap(finding=>{
 const index=props.entries.findIndex(entry=>entry.id===finding.entryId && entry.retained);
 if(index<0)return [];
 return [reviewText.value.personal+' · '+(index+1)+' · '+props.entries[index]!.code+' — '+conflictText(finding,props.locale)];
})??[]);
// Outdated results show the reasons at the top. The search settings keep them at the bottom, if the page above stays usable.
const root=ref<HTMLElement>(),panelHeight=ref(0),screenHeight=ref(window.innerHeight);
const showReasons=computed(()=>blockReasons.value.length>0&&(!resultsOpen.value||stale.value&&!comparisonOpen.value));
// The navigation and two rows of the page.
const reservedHeight=200;
const pinReasons=computed(()=>showReasons.value&&!resultsOpen.value&&panelHeight.value<=screenHeight.value-reservedHeight);
watch(root,(el,_,onCleanup)=>{
 if(!el)return;
 const measure=()=>{panelHeight.value=el.offsetHeight;screenHeight.value=window.innerHeight;};
 const observer=new ResizeObserver(measure);
 observer.observe(el);
 window.addEventListener('resize',measure);
 onCleanup(()=>{observer.disconnect();window.removeEventListener('resize',measure);});
},{immediate:true,flush:'post'});
// The browser must not scroll a focused row behind the panel.
watch([pinReasons,panelHeight],([pinned,height])=>{
 document.documentElement.style.setProperty('--pinned-height',pinned?height+'px':'0px');
});
const diagnostics=computed(()=>{
 const report=update.value;
 if(!report||stale.value)return [];
 const rows=new Set<string>();
 const describe=(ids:string[])=>props.entries.flatMap((e,i)=>e.retained&&ids.includes(e.id)?[(i+1)+' · '+e.code]:[]).join(', ');
 const rules=new Map<string,string[]>();
 const covered=new Set<string>();
 for(const {ruleId,entryIds} of report.diagnostics??[]){
  if(!ruleId)continue;
  rules.set(ruleId,[...rules.get(ruleId)??[],...entryIds]);
  for(const id of entryIds)covered.add(id);
 }
 const reasons:Record<string,string>={'spin-count':reviewText.value.spinCount,'spin-distinct-abbreviation':reviewText.value.spinType};
 for(const [id,ids] of rules){
  const reason=[reasons[id],describe(ids)].filter(Boolean).join(' — ');
  if(reason)rows.add(reason);
 }
 for(const id of report.failure?.entryIds??[]){
  if(covered.has(id))continue;
  const conflicts=plan.value?.personalConflicts.filter(f=>f.entryId===id)??[];
  const label=describe([id]);
  if(!label)continue;
  if(!conflicts.length)rows.add(label);
  for(const f of conflicts)rows.add(reviewText.value.personal+' · '+label+' — '+conflictText(f,props.locale));
 }
 return [...rows];
});
function failed(error:unknown){problem.value=error instanceof Error?error.message:'connection';connection.value=!(error instanceof Error)||error instanceof TypeError;if(!connection.value){busy.value=false;pendingControl.value=undefined;stopPolling();if(problem.value==='session_unavailable'){identity=undefined;creation=undefined;}}}
async function poll(own:number){if(!identity||own!==generation)return;stopPolling();const sequence=pollSequence,owner=identity;try{const next=await request<Update>(`/api/v1/searches/${owner.id}/updates?after=${cursor}&limit=100`,'GET',undefined,owner);if(own!==generation||sequence!==pollSequence||next.id!==owner.id||next.requestId!==owner.requestId||next.revision!==owner.revision)return;
 pendingControl.value=undefined;connection.value=false;problem.value='';update.value=next;cursor=next.cursor;const known=new Set(results.value.map(r=>r.id));for(const r of next.results)if(!known.has(r.id)){results.value.push(r);known.add(r.id);}busy.value=next.status==='running'||next.status==='paused';cancelRequested.value=next.controlRequested==='cancel';if(next.failure)problem.value=next.failure.code;
 if(busy.value||cursor<next.confirmedCount)timer=setTimeout(()=>poll(own),cursor<next.confirmedCount?0:1000);
 }catch(error){if(own===generation&&sequence===pollSequence)failed(error);}}
async function submit(){if(!creation)return;const current=creation;busy.value=true;connection.value=false;problem.value='';try{const owner=await request<Identity>('/api/v1/searches','POST',current.body);if(current.generation!==generation){void release(owner);return;}if(creation!==current)return;identity=owner;creation=undefined;results.value=[];selected.value=[];includeCurrent.value=false;resetFilters();comparisonOpen.value=false;update.value=undefined;stale.value=false;cursor=0;void poll(generation);}catch(error){if(current.generation===generation){busy.value=false;failed(error);}}}
async function calculate(){
 const before=generation;
 if(!await ready()||before!==generation||!props.active||busy.value||blockReasons.value.length)return;
 invalidate();if(!props.context)return;if(!stale.value)update.value=undefined;const own=generation;const input=JSON.parse(JSON.stringify({context:props.context,personalLimits:props.limits,requiredElements:required.value,allowMixedDirections:props.allowMixedDirections,excludedConnections:props.excludedConnections}));busy.value=true;problem.value='';void showResults(true,true);try{const namespace=await request<{creationNamespace:string}>('/api/v1/searches/identity');if(own!==generation)return;const bytes=crypto.getRandomValues(new Uint8Array(32));const retryKey=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');creation={generation:own,body:JSON.parse(JSON.stringify({creationKey:`${namespace.creationNamespace}:${retryKey}`,requestId:crypto.randomUUID(),revision:own,...input}))};await submit();}catch(error){if(own===generation){busy.value=false;failed(error);}}}
async function retry(){if(pendingControl.value)await sendControl();else if(creation)await submit();else if(identity)await poll(generation);else await calculate();}
function cancel(){
 if(identity){void control('cancel');return;}
 // A late creation response will release its session in submit().
 invalidate();
 problem.value='';
 cancelledBeforeStart.value=true;
}
async function control(action:'pause'|'continue'|'cancel'){if(action!=='cancel'&&(pendingControl.value||update.value?.controlRequested))return;pendingControl.value={action,commandId:crypto.randomUUID()};await sendControl();}
async function sendControl(){if(!identity||!pendingControl.value)return;stopPolling();const own=generation,owner=identity,command=pendingControl.value;try{await request(`/api/v1/searches/${owner.id}/${command.action}`,'POST',{commandId:command.commandId},owner);if(own===generation&&pendingControl.value===command)void poll(own);}catch(error){if(own===generation&&pendingControl.value===command)failed(error);}}
function adopt(result:Result,save=false){if(stale.value)return;const projection=result.entries.map(e=>({id:e.requiredId??crypto.randomUUID(),elementKey:e.elementKey,code:e.code,retained:e.requiredId!==null}));if(save)emit('variant',projection,results.value.indexOf(result)+1);else emit('adopt',projection,results.value.indexOf(result)+1);}
const stateMessage=computed(()=>{if(problem.value==='session_unavailable')return labels.value.session_unavailable;const s=update.value;if(!s||stale.value&&busy.value)return busy.value?labels.value.proving:'';if(s.status==='running')return labels.value[s.phase==='collecting'?'collecting':'proving'];return labels.value[s.status];});
const errorMessage=computed(()=>{const code=problem.value;if(['invalid_command','invalid_transition','command_conflict'].includes(code))return labels.value.control_invalid;if(invalidRequest.value)return labels.value.request_invalid;return labels.value[code as keyof typeof copy.en]??(connection.value?labels.value.connection:labels.value.service_unavailable);});
function pagehide(){const owner=identity;generation++;stopPolling();identity=undefined;creation=undefined;pendingControl.value=undefined;busy.value=false;connection.value=false;if(owner){problem.value='session_unavailable';void fetch(`/api/v1/searches/${owner.id}`,{method:'DELETE',headers:{Authorization:`Bearer ${owner.accessToken}`},keepalive:true}).catch(()=>{});}}
onMounted(()=>window.addEventListener('pagehide',pagehide));
onBeforeUnmount(()=>{window.removeEventListener('pagehide',pagehide);invalidate();});
const detailProps=computed(()=>({
 locale:props.locale,excludedConnections:props.excludedConnections,retained:labels.value.retained,
 added:props.entries.length?labels.value.added:'',adoptLabel:labels.value.adopt,replaceable:replaceable.value,
 stale:stale.value,replace:tools.value.replace,same:sameComposition.value?comparisonLabels.value.same:noExtra.value
}));
const reloaded=(performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined)?.type==='reload';
const workspaceBoundary=computed(()=>({
 en:'After reload, calculate suggestions explicitly.',
 de:'Nach dem Neuladen die Suche neu starten.',
 ru:'После перезагрузки повторите поиск.'
}[props.locale]));
const actionText=computed(()=>({
 de:{bv:'Höchster Basiswert'},
 en:{bv:'Highest BV'},
 ru:{bv:'Максимум'}
}[props.locale]));
const hasResults=computed(()=>results.value.length>0);
const comparedCount=computed(()=>participants.value.length);
defineExpose({resultsOpen,resultsTitle,showResults,stale,conflicts,invalidate,busy,paused,hasResults,comparedCount,comparisonOpen,openComparison,closeComparison});
</script>
<template>
<div ref="root" class="planning-search" :class="{populated:resultsOpen&&hasResults,finished:resultsOpen&&update?.status==='completed',comparing:comparisonOpen,reasons:showReasons,pinned:pinReasons}">

 <template v-if="!resultsOpen">
 <p v-if="checking" role="status">{{checkText.checking}}</p>
 <p v-else-if="checkFailed && !busy" role="alert">{{checkText.failed}} <button @click="check">{{checkText.retry}}</button></p>
 </template>
 <div v-if="showReasons" role="alert">
  {{labels.request_invalid}}
  <ul><li v-for="(reason,index) in blockReasons" :key="index">{{reason}}</li></ul>
 </div>
 <div class="search-actions" v-show="!comparisonOpen||busy">
 <button v-if="showingList" class="return" data-testid="search-settings" @click="showResults(false,true)"><ActionIcon name="back"/>{{appText[locale].backToConditions}}</button>
 <button v-if="!resultsOpen&&canReturn" ref="resultsButton" data-testid="show-results" @click="showResults(true,true)">{{resultsTitle}}</button>
 <button v-show="!busy && (!resultsOpen || stale || problem || cancelledBeforeStart || update?.status!=='completed')" ref="calculateButton" :class="{primary:!hasResults||stale}" data-testid="calculate" :disabled="!context||busy||checking||!!blockReasons.length" @click="calculate">{{labels.calculate}}</button>
 <button v-if="resultsOpen&&busy" :disabled="cancelRequested||pendingControl?.action==='cancel'" @click="cancel">{{labels.cancel}}</button>
 <button v-if="resultsOpen&&update?.phase==='collecting'&&busy&&!stale" data-testid="collection-control" :aria-disabled="!!pendingControl||!!update.controlRequested"
  class="labelled" @click="control(paused?'continue':'pause')">
  <ActionIcon :name="paused?'play':'pause'"/>{{paused?labels.continue:labels.pause}}
 </button>
 </div>
 <template v-if="resultsOpen">
 <div class="search-status" role="status" aria-live="polite">
  <p v-if="cancelledBeforeStart">{{labels.cancelled}}</p>
  <p v-else-if="(busy || (update && !stale)) && !problem">{{stateMessage}}</p>
  <p v-if="update?.controlRequested==='pause'||pendingControl?.action==='pause'">{{labels.pauseRequested}}</p>
  <p v-if="update?.controlRequested==='continue'||pendingControl?.action==='continue'">{{labels.continueRequested}}</p>
  <p v-if="(cancelRequested||pendingControl?.action==='cancel')&&busy">{{labels.requested}}</p>
  <p v-if="update?.maximumBaseHundredths!=null" data-testid="search-maximum">{{actionText.bv}}<span v-if="stale"> · {{connectionLabels.outdated}}</span>: <strong>{{number(update.maximumBaseHundredths)}}</strong>
   <span v-if="difference && !comparisonOpen" class="gain">{{difference}} BV {{summary.against}} {{programName}} ({{currentTotal}})</span></p>
  <p v-if="update?.maximumBaseHundredths!=null" class="confirmed">{{update.status==='completed'?labels.count:summary.partial}}: {{update.confirmedCount}}</p>
 </div>
 <p v-if="connection||problem" role="alert">{{errorMessage}} <button v-if="connection" @click="retry">{{labels.retry}}</button></p>
 <div v-if="needsReview">
  <ul v-if="diagnostics.length"><li v-for="row in diagnostics" :key="row">{{row}}</li></ul>
  <p>{{reviewText.help}}</p>
  <div class="search-actions">
  <button @click="emit('review','ability',$event)">{{reviewText.limits}}</button>
  <button @click="emit('review','exclusions',$event)">{{reviewText.excluded}}</button>
  </div>
 </div>
 <p v-if="stale" data-testid="search-stale" role="status">{{labels.stale}}</p>
 </template>
 <p v-if="reloaded && !update && !busy && !problem" data-testid="workspace-result-boundary">{{workspaceBoundary}}</p>

 <div v-if="showingList && (results.length>pageSize || filtered) && compared.length" class="selection" ref="selection">
  <button v-for="(result,index) in compared" :disabled="stale" :key="result.id" :aria-label="tools.remove+' '+(results.indexOf(result)+1)" @click="deselect(result.id,index)">
   {{results.indexOf(result)+1}} ×
  </button>
 </div>
 <section v-if="comparedCount>1" v-show="resultsOpen&&comparisonOpen" :aria-label="labels.comparison" data-testid="program-comparison" :class="{'comparison-open':comparisonOpen}">
 <button ref="backButton" class="return" data-testid="close-comparison" @click="closeComparison();emit('comparison',false)"><ActionIcon name="back"/>{{appText[locale].backToResults}}</button>
 <h3>{{comparisonLabels.differences}}</h3>
 <ResultList :results="participants" :locale="locale" v-slot="{result}">
  <ProgramElements v-bind="detailProps"
   :is-current="result===current" :current-label="[view.current,programName,currentTotal,difference && view.delta+' '+difference].filter(Boolean).join(' · ')" :entries="result.entries" :assessment="result.assessment"
   :position="results.indexOf(result)+1" :variable="comparisonParts.get(result.id)?.different" :credit-changes="comparisonParts.get(result.id)?.creditChanges" comparison
   @variant="adopt(result,true)" @adopt="adopt(result)" @exclude="emit('exclude',$event)" />
 </ResultList>
 <details data-testid="comparison-shared">
  <summary>{{commonLabel}} · {{shared.length}}</summary>
  <p>{{shared.join(' · ') || '—'}}</p>
 </details>
 </section>
 <div v-if="showingList && ((update?.confirmedCount??0)>=filterMinimum || filtered)" class="filters">
  <label class="code-filter"><span class="visually-hidden">{{filterLabel}}</span>
   <input type="search" ref="codeInput" data-testid="result-filter" v-model="codeFilter"  :placeholder="filterLabel">
  </label>
  <details data-testid="more-filters">
   <summary>{{view.filters}}<span v-if="filtered"> ({{activeFilters}})</span></summary>
   <label><input type="checkbox" v-model="noCombinations">{{view.combinations}}</label>
   <label v-if="profileLabel!=='bronze'"><input type="checkbox" v-model="noSequences">{{view.sequences}}</label>

   <label class="code-filter">{{view.avoid}}
    <input type="search" data-testid="filter-avoid" v-model="avoid" :placeholder="examples.jumps">
   </label>
   <label class="code-filter">{{view.spin}}
    <input type="search" data-testid="filter-spin" v-model="spin" :placeholder="examples.spin">
   </label>
  </details>
  <label class="sort">{{view.sort}}
   <select v-model="sortOrder" data-testid="sort">
    <option value="found">{{view.found}}</option>
    <option value="nearest" :disabled="!entries.length">{{view.nearest}}</option>
   </select>
  </label>
   <output v-if="filtered">{{matchCount}} <span v-if="!matches.length" class="empty-filter">{{view.none}}</span></output>
   <button v-if="filtered" data-testid="filter-reset" @click="resetFilters(); codeInput?.focus()" class="labelled"><ActionIcon name="resetFilters"/>{{view.reset}}</button>
 </div>
 <label class="labelled" v-if="showingList && entries.length && results.length"><input type="checkbox" :disabled="stale" v-model="includeCurrent">{{compareCurrent}}</label>
 <div class="compare-bar" v-if="showingList && comparedCount">
 <button :disabled="stale||comparedCount<2" ref="openButton" :class="{primary:!stale}" data-testid="open-comparison" @click="openComparison();emit('comparison',true)"><ActionIcon name="compare"/> {{labels.compare}} ({{comparedCount}})</button>
 </div>
 <ResultList ref="list" :key="listKey" v-show="showingList" :results="sorted" :locale="locale" v-slot="{result}">
  <label class="compare-toggle">
   <input v-model="selected" :disabled="stale" type="checkbox" :value="result.id" :aria-label="labels.compare+' '+(results.indexOf(result)+1)">
  </label>
  <ProgramElements v-bind="detailProps" :is-current="false" :entries="result.entries" :assessment="result.assessment"
   :position="results.indexOf(result)+1"
   @variant="adopt(result,true)" @adopt="adopt(result)" @exclude="emit('exclude',$event)" />
 </ResultList>
 <details v-if="resultsOpen&&results.length" class="search-hints">
  <summary>{{tools.hints}}</summary>
  <p>{{connectionLabels.scope}}</p>
  <p id="adoption-hint">{{adoptionHint}}</p>
 </details>
</div>
</template>

<style scoped>
.empty-filter{display:block}
.labelled{display:inline-flex;align-items:center;gap:6px;min-height:44px}
.labelled :deep(svg){flex:none}
.gain{background:white;border-radius:6px;padding:2px 6px;font-weight:650;font-size:14px}
.filters,.filters label{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.filters details[open]{flex-basis:100%}
.filters label{min-height:44px}
.sort select{flex:1 0 auto;max-width:100%;font-size:15px;padding-inline:6px}
.compare-toggle{display:flex;align-items:center;justify-content:center;min-height:44px;width:44px;cursor:pointer}
.code-filter{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0}
.code-filter input{min-height:44px;width:9rem;max-width:100%;padding:6px;border:1px solid var(--border);border-radius:4px}
.planning-search{overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.planning-search [role=status] p{margin:4px 0}
.planning-search .search-hints{font-size:.875rem;color:var(--muted);margin:6px 0}
.planning-search button{max-width:100%;overflow-wrap:anywhere}
.planning-search .search-actions button:not(.primary,.return){background:var(--surface);color:inherit;border-color:var(--border)}
.planning-search button.primary{background:var(--accent);color:white;border-color:var(--accent);font-weight:600}
.selection{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.selection button{min-width:44px}
.planning-search :deep(.result-browser>.search-results){list-style:none;padding:0;display:block;margin:8px 0}
.planning-search :deep(.result-browser>.search-results>li){display:flex;align-items:flex-start;padding:2px 0;border:0;border-bottom:1px solid var(--line);border-radius:0;min-width:0;margin:0}
.planning-search :deep(.result-browser>.search-results>li:has(input:checked)){background:color-mix(in srgb,var(--accent) 6%,var(--surface))}
.planning-search [role=status]{display:flex;align-items:baseline;gap:0 12px;flex-wrap:wrap}
</style>
