<script setup lang="ts">
import ActionIcon from './ActionIcon.vue';
import {appText} from './app-text';
import {computed} from 'vue';
import {type Locale,partLabel} from './i18n';
import {connectionIdentity,connectionText,isJumpSequence} from './connection-text';
export interface ResultEntry {elementKey:string;code:string;requiredId:string|null}
export interface ResultAssessment {totalHundredths:number|null;elements:{creditedHundredths:number|null;parts:{form:string;code?:string;family?:string;level:number|null}[]}[]}
const props=defineProps<{position:number;isCurrent:boolean;currentLabel?:string;comparison?:boolean;adoptLabel:string;replace:string;replaceable:string;same:string;variable?:number[];creditChanges?:number[];entries:ResultEntry[];assessment:ResultAssessment;locale:Locale;excludedConnections:string[];stale:boolean;retained:string;added:string}>();
const emit=defineEmits<{exclude:[key:string];variant:[];adopt:[]}>();
const labels=computed(()=>connectionText[props.locale]);
const excluded=computed(()=>new Set(props.excludedConnections.map(connectionIdentity)));
const number=(value:number|null|undefined)=>value==null?'—':new Intl.NumberFormat(props.locale,{minimumFractionDigits:2,maximumFractionDigits:2}).format(value/100);
const description=computed(()=>{
 const connected=props.assessment.elements.flatMap((e,i)=>e.parts.length>1?[props.entries[i]!]:[]);
 const sequence=connected.some(e=>isJumpSequence(e.elementKey));
 const combination=connected.some(e=>!isJumpSequence(e.elementKey));
 const index=sequence?(combination?3:2):(combination?1:0);
 return {
  en:['Solo jumps only','Jump combination','Jump sequence','Jump combination and sequence'],
  de:['Nur Solosprünge','Sprungkombination','Sprungsequenz','Sprungkombi und Sprungsequenz'],
  ru:['Отдельные прыжки','Каскад прыжков','Комбинация прыжков','Каскад и комбинация']
 }[props.locale][index];
});
const summaryCodes=computed(()=>props.entries.map(row=>row.code));
const showAll=computed(()=>({en:'Show all elements',de:'Alle Elemente anzeigen',ru:'Показать все элементы'}[props.locale]));
function exclusionDisabled(key:string){
 return props.stale||excluded.value.has(connectionIdentity(key));
}
function exclusion(entry:ResultEntry){
 const {code,elementKey}=entry;
 if(excluded.value.has(connectionIdentity(elementKey)))return labels.value.excluded+' '+code;
 const sequence=isJumpSequence(elementKey);
 return {
  en:'Exclude '+(sequence?'sequence ':'combination ')+code,
  de:(sequence?'Sprungsequenz ':'Sprungkombination ')+code+' ausschließen',
  ru:'Исключить '+(sequence?'комбинацию ':'каскад ')+code
 }[props.locale];
}
const changes=computed(()=>[...(props.variable??[]),...(props.creditChanges??[])]);
const differenceLabel=computed(()=>({en:'Difference',de:'Unterschied',ru:'Различие'}[props.locale]));
const creditLabel=computed(()=>({en:'Different credit',de:'Abweichender Basiswert',ru:'Разная базовая стоимость'}[props.locale]));
const name=(index:number)=>props.assessment.elements[index]?.parts.map(part=>partLabel(props.locale,part)).join(' + ');
const counts=computed(()=>{
 const rows=props.assessment.elements;
 const jumps=rows.flatMap(row=>row.parts).filter(p=>p.family==='jump'||p.form==='W').length;
 const connections=rows.filter(row=>row.parts.length>1).length;
 return {
  en:'Jumps: '+jumps+' · Connections: '+connections,
  de:'Sprünge: '+jumps+' · Kombis und Sequenzen: '+connections,
  ru:'Прыжки: '+jumps+' · Каскады и комбинации: '+connections
 }[props.locale];
});
</script>
<template>
<div class="program-choice">
<details :data-testid="isCurrent?'comparison-reference':'result-details'">
 <summary>
  <strong v-if="isCurrent" class="current-label">{{currentLabel}}</strong><strong v-else>{{appText[locale].suggestion}} {{position}}</strong> <span v-if="!isCurrent" class="kind">{{description}}</span>
  <template v-if="comparison">
   <span v-if="!variable?.length" class="codes">{{same}}</span>
   <span v-for="index in changes" :key="index" class="change">
    <span><small v-if="creditChanges?.includes(index)">{{creditLabel}}</small>{{name(index)}} <span class="codes">{{entries[index]!.code}}</span></span>
    <span>{{number(assessment.elements[index]?.creditedHundredths)}} BV</span>
   </span>
  </template>
  <span v-else class="codes">{{summaryCodes.join(' · ')}}</span>
  <span v-if="!comparison" class="show-all">{{showAll}}</span>
  <small class="counts">{{counts}}</small>
 </summary>
<ol class="suggestion-elements">
 <li v-for="(_,index) in entries" :key="index" :class="{variable:variable?.includes(index)}">
  <div class="suggestion-element-heading"><span>{{name(index)}}</span><strong>{{number(assessment.elements[index]?.creditedHundredths)}}</strong></div>
  <small v-if="changes.includes(index)" class="difference">{{creditChanges?.includes(index)?creditLabel:differenceLabel}}</small>
  <code>{{entries[index]!.code}}</code><small v-if="entries[index]!.requiredId || (!isCurrent && added)" class="provenance">{{entries[index]!.requiredId?retained:added}}</small>
  <template v-if="(assessment.elements[index]?.parts.length??0)>1">
   <small v-if="isJumpSequence(entries[index]!.elementKey)">{{labels.sequence}}</small>
   <button data-testid="exclude-result" :aria-disabled="exclusionDisabled(entries[index]!.elementKey)" @click="!exclusionDisabled(entries[index]!.elementKey)&&emit('exclude',entries[index]!.elementKey)">{{exclusion(entries[index]!)}}</button>
  </template>
 </li>
</ol>
<p v-if="!isCurrent && replaceable && !stale">{{replace}} {{replaceable}}</p>
<button v-if="!isCurrent" :data-testid="comparison?'save-comparison-variant':'save-result-variant'" :disabled="stale" @click="emit('variant')"><ActionIcon name="copy"/><span class="copy-source">{{appText[locale].copy}} · {{appText[locale].suggestion}} {{position}}</span></button>
</details>
<button v-if="!isCurrent" class="adopt" :data-testid="comparison?'adopt-comparison':'adopt-result'" aria-describedby="adoption-hint" :disabled="stale" @click="emit('adopt')">{{adoptLabel.replace('{number}',String(position))}}</button>
</div>
</template>

<style scoped>
.program-choice{flex:1;min-width:0;overflow-wrap:anywhere}
details[open]{padding-bottom:14px}
summary{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:4px 12px;min-height:56px;padding:12px 10px 12px 0;list-style:none}
summary::-webkit-details-marker{display:none}
summary:after{content:'›';font-size:22px;grid-area:1/3/3/4;transform:rotate(90deg)}
.comparison-open summary:after{grid-row:1}
details[open] summary:after{transform:rotate(-90deg)}
.current-label{grid-column:1/3}
.kind,.counts{color:var(--muted);font-size:13px;font-weight:400}
.codes{grid-column:1/3;font:600 15px/1.5 Consolas,monospace;color:var(--ink);white-space:normal}
.change{grid-column:1/3;display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 8px;color:var(--ink);font-size:15px}
.change>span:first-child{min-width:0;flex:1}
details[open] .change{display:none}
.difference{grid-column:1/-1;color:var(--accent);font-weight:600}
.change small{display:block}
.change .codes{display:block;color:var(--muted);font-weight:400}
.counts{display:none;grid-column:1/3}
details[open] .counts,.comparison-open .counts{display:block}
p{color:var(--muted);font-size:.875rem}
.suggestion-elements{margin:0 0 14px;padding:0;list-style:none}
.suggestion-elements>li{margin:0;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:1px 8px;padding:8px 0;border-top:1px solid var(--line);border-bottom:0}
.suggestion-element-heading{grid-column:1/-1;font-size:15px;gap:6px;align-items:center}
.suggestion-element-heading span{overflow-wrap:anywhere}
.suggestion-elements code{font-size:.875rem}
.suggestion-elements .provenance{margin:0;font-size:12px}
.suggestion-elements button{padding:0 10px;margin:0;min-height:36px;width:fit-content;font-size:13px;color:var(--muted);background:var(--surface)}
.show-all{grid-column:1/-1;color:var(--accent);font-size:14px}
.adopt,details>button{margin:3px 0 8px;min-height:44px;max-width:100%;font-size:14px}
.adopt:not(:disabled){background:var(--accent);color:white;border-color:var(--accent)}
@media(max-width:600px){
 summary{column-gap:5px;font-size:14px}
 .kind{font-size:12px;text-align:right}
 .codes{font-size:14px}
 .adopt,details>button{width:100%}
}
</style>
