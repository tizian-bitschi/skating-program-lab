<script setup lang="ts">
import ActionIcon from './ActionIcon.vue';
import {appText} from './app-text';
import {computed,ref,watch} from 'vue';
import {fetchJson,type Context,type Limits,type Repertoire,type ProgramEntry} from './api';
import {partLabel,type Locale} from './i18n';
import type {ResultEntry,ResultAssessment} from './ProgramElements.vue';

const props=defineProps<{
 locale:Locale; context:Context; limits:Limits; repertoire:Repertoire;
 source:{entries:ResultEntry[];assessment:ResultAssessment};
 exclusions:string[]; mixed:boolean;
}>();
defineEmits<{use:[plan:ProgramEntry[]];save:[plan:ProgramEntry[]]}>();
const copy=computed(()=>({
 de:{title:'Kür mit Solosprüngen',checking:'Solosprünge werden geprüft …',blocked:'Du hast eine Sprungkombination oder Sprungsequenz festgelegt. Löse den Haken „Für Vorschläge behalten“ an dieser Zeile.',none:'Aus diesem Vorschlag lässt sich keine passende Kür ableiten. Prüfe deine Sprünge.',error:'Prüfung fehlgeschlagen.',retry:'Erneut prüfen',explain:'Regelkonforme Variante mit je einem Sprung aus jeder Kombi oder Sequenz. Für diese Variante ist kein Höchstwert nachgewiesen.',use:'Kür übernehmen'},
 en:{title:'Program without connections',checking:'Checking solo jumps…',blocked:'A connection must stay in your program. Clear Keep for suggestions on that row.',none:'Cannot simplify this suggestion. Check your jumps.',error:'The check failed.',retry:'Try again',explain:'Compliant alternative with one jump from each connection. This is not a proved maximum.',use:'Use this program'},
 ru:{title:'Программа с отдельными прыжками',checking:'Проверяем отдельные прыжки…',blocked:'Вы закрепили каскад или комбинацию. Снимите отметку «Оставить в вариантах».',none:'Не удалось упростить этот вариант. Проверьте прыжки.',error:'Ошибка проверки.',retry:'Повторить',explain:'Допустимый вариант с одним прыжком из каждого каскада или комбинации. Максимум не доказан.',use:'Принять программу'}
}[props.locale]));
type Check=ResultAssessment & {construction:string;personalConflicts:unknown[];requestId:string;revision:number};
const result=ref<{plan:ProgramEntry[];assessment:Check}>();
const status=ref<'checking'|'blocked'|'none'|'error'>('checking');
const score=(n:number|null)=>n==null?'—':(n/100).toLocaleString(props.locale,{minimumFractionDigits:2,maximumFractionDigits:2});
let revision=0;
// A replacement uses only the actual parts and solo entries in the current repertoire.
// The service remains the sole authority on eligibility, compliance and credit.
async function check(){
 const own=++revision;
 status.value='checking';
 result.value=undefined;
 let plans:ProgramEntry[][]=[[]];
 for(const [index,entry] of props.source.entries.entries()){
  const original={id:entry.requiredId??crypto.randomUUID(),elementKey:entry.elementKey,code:entry.code,retained:entry.requiredId!==null};
  const parts=props.source.assessment.elements[index]!.parts;
  if(parts.length<2){for(const plan of plans)plan.push(original);continue;}
  if(original.retained){status.value='blocked';return;}
  const choices=props.repertoire.elements
   .filter(e=>e.family==='jump'&&parts.some(part=>part.code===e.code))
   .sort((a,b)=>b.baseHundredths-a.baseHundredths);
  plans=plans.flatMap(plan=>choices.map(e=>[...plan,{...original,elementKey:e.key,code:e.code}]));
 }
 try{
  for(const plan of plans){
   const requestId=crypto.randomUUID();
   const assessment=await fetchJson<Check>('/api/v1/program-assessments',{
    requestId,revision:own,context:props.context,personalLimits:props.limits,submission:'complete',
    entries:plan.map(({id,elementKey})=>({id,elementKey})),excludedConnections:props.exclusions,allowMixedDirections:props.mixed
   });
   if(own!==revision)return;
   if(assessment.revision!==own||assessment.requestId!==requestId)throw Error('assessment_mismatch');
   if(assessment.construction==='compliant'&&!assessment.personalConflicts.length){
    result.value={plan,assessment};return;
   }
  }
  status.value='none';
 }catch{if(own===revision)status.value='error';}
}
watch(()=>[props.source,props.repertoire],check,{immediate:true});
</script>

<template>
 <section class="solo-plan" data-testid="solo-alternative">
  <h3>{{copy.title}}</h3>
  <template v-if="result">
   <strong>{{score(result.assessment.totalHundredths)}} BV</strong>
   <p>{{copy.explain}}</p>
   <ol>
    <li v-for="(e,i) in result.plan" :key="e.id">
     <code>{{e.code}}</code> {{result.assessment.elements[i]?.parts.map(p=>partLabel(locale,p)).join(' + ')}}
    </li>
   </ol>
   <button class="main-action" data-testid="solo-use" @click="$emit('use',result.plan)">{{copy.use}}</button>
   <button data-testid="solo-save" @click="$emit('save',result.plan)"><ActionIcon name="copy"/><span class="copy-source">{{appText[locale].copy}} · {{copy.title}}</span></button>
  </template>
  <p v-else role="status">{{copy[status]}} <button v-if="status==='error'" @click="check">{{copy.retry}}</button></p>
 </section>
</template>

<style scoped>
.solo-plan{padding:16px;background:var(--ice,#e7f6f1);border-left:3px solid var(--accent)}
.solo-plan li{padding:5px 0}
.solo-plan button{margin:4px 6px 0 0}
</style>
