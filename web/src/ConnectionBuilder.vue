<script setup lang="ts">
import ActionIcon from './ActionIcon.vue';
import AddChoice from './AddChoice.vue';
import {computed,nextTick,ref,watch} from 'vue';
import {type Context,type Limits,fetchJson} from './api';
import {jumpKind,connectionCode,connectionIdentity,isJumpSequence,connectionText} from './connection-text';
import {type Locale,partLabel,baseValueFormatter} from './i18n';
const props=defineProps<{context?:Context;limits:Limits;locale:Locale;excludedConnections?:string[];allowMixedDirections?:boolean;replacementLabel?:string;currentKey?:string;currentLabel?:string;purpose?:'add'|'exclude'}>();
const emit=defineEmits<{mode:[open:boolean];select:[whole:{key:string;code:string}];change:[keys:string[]]}>();
const copy={en:{title:'Add exclusion',combinations:'Jump combinations',sequences:'Jump sequences',build:'Combinations & sequences',next:'Next part',add:'Add connection',exclude:'Exclude connection',restore:'Restore connection',edit:'Change from this part',undo:'Undo last part',sequence:'Direct step into Axel assumed',failed:'Connection choices unavailable. Try again.',retry:'Try again',empty:'No connections excluded.',none:'No jump combination or sequence is possible with these settings. Check the jumps and the rotation direction in Ability.',change:'No matching connection. Change a jump.'},de:{title:'Ausschluss hinzufügen',combinations:'Sprungkombinationen',sequences:'Sprungsequenzen',build:'Kombis & Sequenzen',next:'Nächster Teil',add:'Hinzufügen',exclude:'Ausschließen',restore:'Wieder zulassen',edit:'Ab diesem Teil ändern',undo:'Letzten Teil zurücknehmen',sequence:'Direkter Schritt in den Axel angenommen',failed:'Sprungauswahl nicht verfügbar. Erneut versuchen.',retry:'Erneut versuchen',empty:'Keine Sprungkombinationen oder Sprungsequenzen ausgeschlossen.',none:'Mit diesen Vorgaben ist keine Sprungkombination oder Sprungsequenz möglich. Prüfe die Sprünge und die Drehrichtung unter „Können“.',change:'Diese Sprünge passen nicht zusammen. Ändere einen Sprung.'},ru:{title:'Добавить исключение',combinations:'Каскады прыжков',sequences:'Комбинации прыжков',build:'Каскад или комбинация',next:'Следующая часть',add:'Добавить',exclude:'Исключить',restore:'Восстановить',edit:'Изменить с этой части',undo:'Отменить последнюю часть',sequence:'Предполагается прямой шаг в аксель',failed:'Варианты прыжков недоступны. Повторите попытку.',retry:'Повторить',empty:'Нет исключённых каскадов и комбинаций.',none:'С этими настройками каскад или комбинация невозможны. Проверьте прыжки и направление вращения в разделе «Навыки».',change:'Нет соединений. Измените прыжок.'}};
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
const matches=computed(()=>options.value?.next.filter(code=>`${code} ${name(options.value?.nextParts.find(parts=>parts[0]?.code===code)??[])}`.toLocaleLowerCase().includes(filter.value))??[]);
// A change in Ability can leave selected parts that no connection contains.
function dropImpossibleParts(){
 if(selected.value.length&&!query.value.includes('+')&&!options.value?.next.length&&!options.value?.completions.length)selected.value=[];
}
async function load(){const own=++revision;if(!props.context){options.value=undefined;return;}failed.value=false;pending.value=true;const requestId=crypto.randomUUID();try{const next=await fetchJson<Options>('/api/v1/connections/options',{requestId,revision:own,context:props.context,personalLimits:props.limits,prefix:prefix.value,excludedConnections:props.excludedConnections??[],allowMixedDirections:props.allowMixedDirections??false});if(own===revision&&next.requestId===requestId&&next.revision===own){options.value=next;for(const whole of [...next.completions,...next.excludedConnections])known.value[whole.key]=whole;dropImpossibleParts();}}catch{if(own===revision){failed.value=true;options.value=undefined;}}finally{if(own===revision)pending.value=false;}}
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
  selected.value=[];
  root.value?.querySelector('details')?.removeAttribute('open');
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
async function setPrefix(next:string[]){selected.value=next;query.value='';await nextTick();const parts=root.value?.querySelectorAll<HTMLButtonElement>('[data-prefix]');(parts?.[parts.length-1]??builder.value?.querySelector('summary'))?.focus();}
const builder = ref<HTMLDetailsElement>();
watch(query,text=>{
  if(builder.value && text.includes('+')){
    selected.value=[];
    builder.value.open=true;
  }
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
watch(completions,choices=>{
  if(choices.length && builder.value?.open){
    builder.value.querySelector('.completion')?.scrollIntoView({block:'nearest'});
  }
},{flush:'post'});
function closeBuilder(){
  if(builder.value)builder.value.open=false;
  selected.value=[];
}
function connectionName(key:string){
 const whole=known.value[key];
 return whole?name(whole.parts):'';
}
function openBuilder(){if(builder.value)builder.value.open=true;}
defineExpose({openBuilder,closeBuilder,connectionName,restoreButton});
watch([prefix,()=>props.context,()=>props.limits,()=>props.excludedConnections,()=>props.allowMixedDirections],load,{deep:true,immediate:true});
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
<details ref="builder" class="connection-builder" @toggle="emit('mode',!!builder?.open)"><summary>{{purpose==='exclude'?labels.title:labels.build}}</summary>
<label v-if="purpose==='exclude'">{{locale==='de'?'Name oder Code':locale==='ru'?'Название или код':'Name or code'}}<input type="search" v-model="query"></label>
<div v-if="prefix.length" class="selected-parts">
 <button v-for="(part,index) in prefix" :key="index" data-prefix :aria-label="`${labels.edit}: ${index+1} (${part})`" @click="setPrefix(prefix.slice(0,index))">{{part}}<ActionIcon name="close"/></button>
 <button @click="setPrefix(prefix.slice(0,-1))"><ActionIcon name="back"/>{{labels.undo}}</button>
</div>
<div v-for="whole in completions" :key="whole.key" class="completion">
 <strong class="jump-kind">{{jumpKind(locale,whole.directTransitionsAssumed)}}</strong>
 <strong class="table-value">{{tableLabel}} {{formatValue(whole.baseHundredths)}}</strong>
 <div class="connection-choice">
  <button v-if="purpose==='exclude'||replacementLabel" :disabled="pending||isCurrent(whole)" :class="{'current-choice':isCurrent(whole)}" @click="select(whole)">
   <ActionIcon v-if="replacementLabel&&!isCurrent(whole)" name="replace"/>
   {{choiceLabel(whole)}} {{whole.code}}
  </button>
  <span><code v-if="purpose!=='exclude'&&!replacementLabel">{{whole.code}}</code>{{name(whole.parts)}}</span>
  <AddChoice v-if="purpose!=='exclude'&&!replacementLabel" :label="labels.add+' '+whole.code" :disabled="pending" @click="select(whole)"/>
 </div>
 <small v-if="whole.directTransitionsAssumed">{{labels.sequence}}</small>
</div>
<div class="connection-options" :aria-busy="pending"><button v-for="part in matches" :key="part" :disabled="pending" @click="setPrefix([...prefix,part])" :aria-label="`${labels.next}: ${part}`">{{part}} · {{name(options?.nextParts.find(parts=>parts[0]?.code===part)??[])}}</button></div>
<p v-if="!pending && !failed && filter && !matches.length" role="status">
  {{locale==='de'?'Kein Treffer für diesen Teil.':locale==='ru'?'Нет совпадений для этой части.':'No match for this part.'}}
</p>
<p v-if="options && !pending && !failed && !matches.length && !filter && !completions.length" role="status">{{prefix.length?labels.change:labels.none}}</p>
<p v-if="failed" role="alert">{{labels.failed}} <button @click="load">{{labels.retry}}</button></p>
</details></div>
</template>


<style scoped>
.connection-choice {display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.connection-choice code {display:block}
.connection-choice span {flex:1 1 9em;overflow-wrap:anywhere}
.completion{background:#e2f5ef;color:#122c3e;padding:8px;font-variant-numeric:tabular-nums}
.table-value{display:block;margin-bottom:6px}
.connection-options {margin:12px 0}
.connection-builder label {display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.connection-builder label input {min-width:0;flex:1 1 11em}
.connection-builder button {max-width:100%;overflow-wrap:anywhere}
.selected-parts{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin:8px 0}
.selected-parts button{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:6px;gap:4px}
.selected-parts button:last-child{margin-left:auto}
.selected-parts [data-prefix] svg{width:14px}
.connection-options{gap:0}
.connection-options button{flex:1 0 9em;border:0;border-bottom:1px solid var(--border);text-align:left;border-radius:0}
.completion{position:sticky;top:0;z-index:1}
.connection-choice button{min-height:44px}
</style>
