<script setup lang="ts">
import ActionIcon from './ActionIcon.vue';
import {computed,nextTick,ref,watch} from 'vue';
import {type Context,type Limits,fetchJson} from './api';
import {jumpKind,connectionCode,connectionIdentity,isJumpSequence,connectionText} from './connection-text';
import {type Locale,partLabel,baseValueFormatter} from './i18n';
const props=defineProps<{context?:Context;limits:Limits;locale:Locale;excludedConnections?:string[];allowMixedDirections?:boolean;replacementLabel?:string;currentKey?:string;currentLabel?:string;purpose?:'add'|'exclude'}>();
const emit=defineEmits<{mode:[open:boolean];select:[whole:{key:string;code:string}];change:[keys:string[]]}>();
const copy={en:{title:'Add exclusion',combinations:'Jump combinations',sequences:'Jump sequences',next:'Next part',add:'Add connection',exclude:'Exclude connection',restore:'Restore connection',remove:'Remove jump',place:'Jump',first:'Tap the first jump.',more:'Tap the next jump.',sequence:'Direct step into Axel assumed',failed:'Connection choices unavailable. Try again.',retry:'Try again',empty:'No connections excluded.',none:'No jump combination or sequence is possible with these settings. Check the jumps and the rotation direction in Ability.',change:'These jumps do not fit together. Remove a jump.'},de:{title:'Ausschluss hinzufügen',combinations:'Sprungkombinationen',sequences:'Sprungsequenzen',next:'Nächster Teil',add:'Hinzufügen',exclude:'Ausschließen',restore:'Wieder zulassen',remove:'Sprung entfernen',place:'Sprung',first:'Tippe auf den ersten Sprung.',more:'Tippe auf den nächsten Sprung.',sequence:'Direkter Schritt in den Axel angenommen',failed:'Sprungauswahl nicht verfügbar. Erneut versuchen.',retry:'Erneut versuchen',empty:'Keine Sprungkombinationen oder Sprungsequenzen ausgeschlossen.',none:'Mit diesen Vorgaben ist keine Sprungkombination oder Sprungsequenz möglich. Prüfe die Sprünge und die Drehrichtung unter „Können“.',change:'Diese Sprünge passen nicht zusammen. Entferne einen Sprung.'},ru:{title:'Добавить исключение',combinations:'Каскады прыжков',sequences:'Комбинации прыжков',next:'Следующая часть',add:'Добавить',exclude:'Исключить',restore:'Восстановить',remove:'Удалить прыжок',place:'Прыжок',first:'Выберите первый прыжок.',more:'Выберите следующий прыжок.',sequence:'Предполагается прямой шаг в аксель',failed:'Варианты прыжков недоступны. Повторите попытку.',retry:'Повторить',empty:'Нет исключённых каскадов и комбинаций.',none:'С этими настройками каскад или комбинация невозможны. Проверьте прыжки и направление вращения в разделе «Навыки».',change:'Эти прыжки не сочетаются. Удалите один из них.'}};
const labels=computed(()=>copy[props.locale]),selected=ref<string[]>([]),failed=ref(false),pending=ref(false),root=ref<HTMLElement>();
const query=defineModel<string>('query',{default:''});
const filter=computed(()=>query.value.includes('+')?'':query.value.trim().toLocaleLowerCase());
interface Part{code:string;form:string;level:number|null}
interface Whole{key:string;code:string;parts:Part[];directTransitionsAssumed:boolean;excluded?:boolean}
interface Completion extends Whole {baseHundredths:number}
const tableLabel=computed(()=>({en:'Table value',de:'Tabellenwert',ru:'Значение по таблице'}[props.locale]));
const formatValue=computed(()=>baseValueFormatter(props.locale));
interface Options{requestId:string;revision:number;next:string[];nextParts:Part[][];completions:Completion[];excludedConnections:Whole[]}
const options=ref<Options>(),known=ref<Record<string,Whole>>({});let revision=0;
function name(parts:Part[]){return parts.map(part=>partLabel(props.locale,part)).join(' + ');}
// The jump buttons keep their places. Parts that only follow another jump, such as Eu, come last.
const starts=ref<string[]>(),followers=ref<string[]>([]),partNames=ref<Record<string,Part[]>>({});
const slots=computed(()=>[...starts.value??[],...followers.value]
 .filter(code=>`${code} ${name(partNames.value[code]??[])}`.toLocaleLowerCase().includes(filter.value)));
const available=(code:string)=>!!options.value?.next.includes(code);
let settingsChanged=true;
// A change in Ability can leave selected parts that no connection contains.
function dropImpossibleParts(){
 if(settingsChanged&&selected.value.length&&!query.value.includes('+')&&!options.value?.next.length&&!options.value?.completions.length)selected.value=[];
 settingsChanged=false;
}
async function request(parts:string[],own:number){
 const requestId=crypto.randomUUID();
 const next=await fetchJson<Options>('/api/v1/connections/options',{requestId,revision:own,context:props.context,personalLimits:props.limits,prefix:parts,excludedConnections:props.excludedConnections??[],allowMixedDirections:props.allowMixedDirections??false});
 if(own!==revision||next.requestId!==requestId||next.revision!==own)return;
 next.next.forEach((code,index)=>{partNames.value[code]=next.nextParts[index]??[];});
 return next;
}
// A tap while the next parts load waits for them.
let taps:string[]=[];
function tap(part:string){
 if(pending.value)taps.push(part);
 else if(available(part))setPrefix([...prefix.value,part]);
}
async function load(){
 const own=++revision;
 if(!props.context){options.value=undefined;return;}
 failed.value=false;pending.value=true;
 try{
  const next=await request(prefix.value,own);
  if(!next)return;
  const first=starts.value??(prefix.value.length?(await request([],own))?.next:next.next);
  if(own!==revision||!first)return;
  starts.value=first;
  followers.value=[...followers.value,...next.next.filter(code=>!first.includes(code)&&!followers.value.includes(code))];
  options.value=next;
  for(const whole of [...next.completions,...next.excludedConnections])known.value[whole.key]=whole;
  dropImpossibleParts();
 }catch{
  if(own===revision){failed.value=true;options.value=undefined;}
 }finally{
  if(own===revision){
   pending.value=false;
   const part=taps.shift();
   if(part&&available(part))setPrefix([...prefix.value,part]);
   else taps=[];
  }
 }
}
const groups=computed(()=>[false,true].map(sequence=>({
 label:sequence?labels.value.sequences:labels.value.combinations,
 keys:(props.excludedConnections??[]).filter(key=>isJumpSequence(key)===sequence)
})).filter(group=>group.keys.length));
function restoreButton(key:string){
 return Array.from(root.value?.querySelectorAll<HTMLButtonElement>('[data-restore]')??[])
  .find(button=>button.dataset.restore===key);
}
async function restore(key:string){
 const keys=groups.value.flatMap(group=>group.keys);
 const index=keys.indexOf(key);
 emit('change',(props.excludedConnections??[]).filter(k=>k!==key));
 await nextTick();
 (restoreButton(keys[index+1]??keys[index-1]??'')??builder.value?.querySelector('summary'))?.focus();
}
const isCurrent=(whole:Whole)=>!!props.currentKey&&connectionIdentity(props.currentKey)===connectionIdentity(whole.key);
function choiceLabel(whole:Whole){
 if(props.purpose==='exclude')return whole.excluded?labels.value.restore:labels.value.exclude;
 return isCurrent(whole)?props.currentLabel:props.replacementLabel;
}
async function select(whole:Whole){if(props.purpose!=='exclude'){
  query.value='';
  closeBuilder();
  emit('select',whole);
  return;
 }
 const keys=props.excludedConnections??[];
 const original=keys.find(key=>connectionIdentity(key)===connectionIdentity(whole.key));
 if(original)return restore(original);
 closeBuilder();
 query.value='';
 emit('change',[...keys,whole.key]);
 await nextTick();
 restoreButton(whole.key)?.focus();
}
function setPrefix(next:string[]){selected.value=next;query.value='';}
async function removePart(index:number){
 taps=[];
 setPrefix(prefix.value.filter((_,i)=>i!==index));
 await nextTick();
 const parts=root.value?.querySelectorAll<HTMLButtonElement>('[data-prefix]');
 (parts?.[Math.min(index,parts.length-1)]??root.value?.querySelector<HTMLElement>('.connection-options button'))?.focus();
}
const builder=ref<HTMLDetailsElement>(),open=ref(false),typed=ref(false);
watch(open,value=>emit('mode',value));
watch(query,text=>{
 if(text.includes('+')){
  selected.value=[];
  if(!open.value)typed.value=true;
  open.value=true;
 }else if(typed.value&&(text.trim()||!selected.value.length))closeBuilder();
});
const prefix=computed(()=>{
  const text=query.value;
  if(!text.includes('+'))return selected.value;
  const parts=text.split('+').map(part=>part.trim());
  if(/^seq$/i.test(parts.at(-1)??''))parts.pop();
  if(!parts.at(-1))parts.pop();
  const jumps=['W','T','S','Lo','F','Lz','A','Eu'];
  return parts.map(part=>part.replace(/[a-z]+/gi,suffix=>jumps.find(j=>j.toLowerCase()===suffix.toLowerCase())??suffix));
});
const completions=computed(()=>{
  if(pending.value || !options.value)return [];
  if(!/\+\s*seq\s*$/i.test(query.value))return options.value.completions;
  return options.value.completions.filter(whole=>whole.directTransitionsAssumed);
});
function closeBuilder(){
 open.value=false;
 typed.value=false;
 selected.value=[];
 taps=[];
}
function connectionName(key:string){
 const whole=known.value[key];
 return whole?name(whole.parts):'';
}
function openBuilder(first?:string){
 selected.value=first?[first]:[];
 query.value='';
 typed.value=false;
 open.value=true;
}
const hint=computed(()=>{
 if(pending.value||failed.value||!options.value)return '';
 if(!prefix.value.length)return options.value.next.length?labels.value.first:labels.value.none;
 return options.value.next.length?labels.value.more:labels.value.change;
});
defineExpose({openBuilder,closeBuilder,connectionName,restoreButton,typed,starts});
watch([()=>props.context,()=>props.limits,()=>props.excludedConnections,()=>props.allowMixedDirections],()=>{
 settingsChanged=true;
 starts.value=undefined;
 followers.value=[];
 void load();
},{deep:true,immediate:true});
watch(prefix,(next,before)=>{if(next.join()!==before.join())void load();});
</script>
<template>
<div ref="root" :data-testid="purpose==='exclude'?'connection-exclusions':'program-connection-builder'">
<template v-if="purpose==='exclude'">
 <p class="connection-scope">{{connectionText[locale].scope}}</p>
 <p v-if="!groups.length">{{labels.empty}}</p>
 <section v-for="group in groups" :key="group.label">
  <h2>{{group.label}}</h2>
  <ul class="excluded-connections" :aria-label="group.label">
   <li v-for="key in group.keys" :key="key">
    <strong>{{connectionCode(key)}}</strong>
    <span>{{connectionName(key)}}</span>
    <small v-if="isJumpSequence(key)">{{labels.sequence}}</small>
    <button :data-restore="key" @click="restore(key)">{{labels.restore}} {{connectionCode(key)}}</button>
   </li>
  </ul>
 </section>
</template>
<component :is="purpose==='exclude'?'details':'div'" v-show="purpose==='exclude'||open" ref="builder" class="connection-builder" :open="purpose==='exclude'?open:undefined" @toggle="open=!!builder?.open">
<summary v-if="purpose==='exclude'">{{labels.title}}</summary>
<label v-if="purpose==='exclude'">{{locale==='de'?'Name oder Code':locale==='ru'?'Название или код':'Name or code'}}<input type="search" v-model="query"></label>
<div class="selected-parts">
 <button v-for="(part,index) in prefix" :key="index" data-prefix :aria-label="`${labels.remove}: ${index+1} (${part})`" @click="removePart(index)">{{part}}<span class="remove-part"><ActionIcon name="close"/></span></button>
 <span v-for="place in Math.max(0,3-prefix.length)" :key="'place'+place" class="empty-part" aria-hidden="true">{{prefix.length+place}}. {{labels.place}}</span>
</div>
<div class="connection-options" :aria-busy="pending"><button v-for="part in slots" :key="part" :aria-disabled="!pending&&!available(part)" @click="tap(part)" :aria-label="`${labels.next}: ${part}`"><strong>{{part}}</strong> <span>{{name(partNames[part]??[])}}</span></button></div>
<p v-if="!pending && !failed && filter && !slots.length" role="status">
  {{locale==='de'?'Kein Treffer für diesen Teil.':locale==='ru'?'Нет совпадений для этой части.':'No match for this part.'}}
</p>
<div class="connection-result">
 <p v-if="failed" role="alert">{{labels.failed}} <button @click="load">{{labels.retry}}</button></p>
 <div v-for="whole in completions" :key="whole.key" class="completion">
  <div>
   <code>{{whole.code}}</code> <strong class="jump-kind">{{jumpKind(locale,whole.directTransitionsAssumed)}}</strong>
   <span class="table-value">{{tableLabel}} {{formatValue(whole.baseHundredths)}}</span>
   <small>{{name(whole.parts)}}</small>
   <small v-if="whole.directTransitionsAssumed">{{labels.sequence}}</small>
  </div>
  <button class="primary" :disabled="isCurrent(whole)" :class="{'current-choice':isCurrent(whole)}" :aria-label="(choiceLabel(whole)??labels.add)+' '+whole.code" @click="select(whole)">{{choiceLabel(whole)??labels.add}}</button>
 </div>
 <div v-if="!completions.length&&!failed" class="completion waiting">
  <p role="status">{{hint}}</p>
  <button class="primary" disabled>{{purpose==='exclude'?labels.exclude:replacementLabel??labels.add}}</button>
 </div>
</div>
</component></div>
</template>


<style scoped>
.connection-builder label {display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.connection-builder label input {min-width:0;flex:1 1 11em}
.connection-builder button {max-width:100%;overflow-wrap:anywhere}
.selected-parts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0}
.selected-parts>*{display:flex;align-items:center;justify-content:center;min-height:48px;padding:4px 8px;border-radius:8px;text-align:center}
.selected-parts button{justify-content:space-between;font-weight:700;border:1px solid var(--accent);background:var(--ice);color:var(--ink)}
.remove-part{display:grid;place-items:center;flex:none;width:26px;height:26px;border-radius:50%;background:#963114;color:white}
.remove-part svg{width:16px;height:16px}
.empty-part{border:1px dashed var(--border);color:var(--muted);font-size:.875rem}
.connection-options button{min-height:52px;text-align:left}
.connection-options button span{display:block;font-size:.8125rem;font-weight:400}
.connection-options button[aria-disabled=true]{opacity:.45;cursor:default}
.connection-result{position:sticky;bottom:0;background:var(--surface)}
.completion{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:112px;padding:8px 12px;border-radius:8px;background:#e2f5ef;color:#122c3e;font-variant-numeric:tabular-nums}
.completion+.completion{margin-top:6px}
.completion>div,.completion>p{min-width:0;margin:0;overflow-wrap:anywhere}
.completion.waiting{background:var(--ice);color:var(--ink)}
.completion code{font-weight:700}
.completion small,.table-value,.jump-kind{display:block}
.completion button{flex:none;align-self:flex-end;max-width:48%;min-height:48px;background:var(--accent);color:white;border-color:var(--accent);font-weight:600}
</style>
