<script setup lang="ts">
import {computed} from 'vue';
import {type Locale,formName} from './i18n';
import {connectionIdentity,connectionText} from './connection-text';
export interface ResultEntry {elementKey:string;code:string;requiredId:string|null}
export interface ResultAssessment {totalHundredths:number;elements:{creditedHundredths:number|null;parts:{form:string;code?:string;family?:string;level:number|null}[]}[]}
const props=defineProps<{position:number;saveLabel:string;keepLabel?:string;overlap?:string;comparison?:boolean;adoptLabel:string;replace:string;replaceable:string;same:string;variable?:number[];entries:ResultEntry[];assessment:ResultAssessment;locale:Locale;excludedConnections:string[];stale:boolean;retained:string;added:string}>();
const emit=defineEmits<{exclude:[key:string];variant:[];adopt:[]}>();
const labels=computed(()=>connectionText[props.locale]);
const excluded=computed(()=>new Set(props.excludedConnections.map(connectionIdentity)));
const number=(value:number|null|undefined)=>value==null?'—':new Intl.NumberFormat(props.locale,{minimumFractionDigits:2,maximumFractionDigits:2}).format(value/100);
const description=computed(()=>{
 const connected=props.assessment.elements.flatMap((e,i)=>e.parts.length>1?[props.entries[i]!]:[]);
 const sequence=connected.some(e=>e.elementKey.endsWith(':true'));
 const combination=connected.some(e=>!e.elementKey.endsWith(':true'));
 const index=sequence?(combination?3:2):(combination?1:0);
 return {
  en:['No connections','Combination','Sequence','Combination and sequence'],
  de:['Ohne Verbindungen','Kombination','Sequenz','Kombination und Sequenz'],
  ru:['Без соединений','Каскад','Комбинация','Каскад и комбинация']
 }[props.locale][index];
});
const counts=computed(()=>{
 const rows=props.assessment.elements;
 const jumps=rows.flatMap(row=>row.parts).filter(p=>p.family==='jump'||p.form==='W').length;
 const connections=rows.filter(row=>row.parts.length>1).length;
 return {
  en:'Jumps: '+jumps+' · Connections: '+connections,
  de:'Sprünge: '+jumps+' · Verbindungen: '+connections,
  ru:'Прыжки: '+jumps+' · Соединения: '+connections
 }[props.locale];
});
</script>
<template>
<details data-testid="result-details">
 <summary>
  <strong>{{labels.program}} {{position}}</strong> · {{description}}
  <span class="codes">{{variable?.map(i=>entries[i]!.code).join(' · ') || (comparison?same:entries.map(e=>e.code).join(' · '))}}</span>
  <small class="counts">{{counts}}</small>
 </summary>
<p v-if="comparison && overlap">{{keepLabel}} · {{overlap}}</p>
<ol class="suggestion-elements">
 <li v-for="(_,index) in entries" :key="index" :class="{variable:variable?.includes(index)}">
  <div class="suggestion-element-heading"><span>{{assessment.elements[index]?.parts.map(part=>`${formName(locale,part.form)}${part.level==null?'':` ${part.level===0?'B':part.level}`}`).join(' + ')}}</span><strong>{{number(assessment.elements[index]?.creditedHundredths)}}</strong></div>
  <code>{{entries[index]!.code}}</code><small class="provenance">{{entries[index]!.requiredId?retained:added}}</small>
  <template v-if="(assessment.elements[index]?.parts.length??0)>1">
   <small v-if="entries[index]!.elementKey.endsWith(':true')">{{labels.sequence}}</small>
   <button data-testid="exclude-result" :aria-disabled="excluded.has(connectionIdentity(entries[index]!.elementKey))" @click="!excluded.has(connectionIdentity(entries[index]!.elementKey))&&emit('exclude',entries[index]!.elementKey)">{{excluded.has(connectionIdentity(entries[index]!.elementKey))?labels.excluded:labels.exclude}} {{entries[index]!.code}}</button>
  </template>
 </li>
</ol>
<p v-if="replaceable && !stale">{{replace}} {{replaceable}}</p>
<button :data-testid="comparison?'adopt-comparison':'adopt-result'" aria-describedby="adoption-hint" :disabled="stale" @click="emit('adopt')">{{adoptLabel}}</button>
<button :data-testid="comparison?'save-comparison-variant':'save-result-variant'" :disabled="stale" @click="emit('variant')">{{saveLabel}}</button>
</details>
</template>

<style scoped>
.counts{display:block;color:var(--muted);font-size:.875rem;margin:2px 0 0 1rem}
details>button{margin:4px 8px 0 0}
details{flex:1;min-width:0;overflow-wrap:anywhere}
details[open]{padding-bottom:10px}
summary{padding:10px 0;min-height:44px}
.codes{font-family:monospace;font-size:1rem;margin-left:10px}
button{max-width:100%;overflow-wrap:anywhere}
p{color:var(--muted);font-size:.875rem}
.suggestion-elements{margin:8px 0 12px;padding-left:1.55rem;font-variant-numeric:tabular-nums}
.suggestion-elements>li{padding:5px 0;margin:0;border-bottom:1px solid var(--line)}
.suggestion-elements>li::marker{font-size:.8rem;color:var(--muted)}
.suggestion-elements .variable code{text-decoration:underline;text-underline-offset:3px;font-weight:700;color:var(--accent)}
.suggestion-elements button{font-size:.875rem;margin:4px 0}
</style>
