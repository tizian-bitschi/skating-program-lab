<script setup lang="ts">
import {computed,ref,watch} from 'vue';
import ActionIcon from './ActionIcon.vue';
import CheckResult from './CheckResult.vue';
import {checkState,type LibraryCheck} from './library-assessments';
import {editorText} from './manual-text';
import type {ProgramEntry,Repertoire} from './api';
import {partLabel,type Locale} from './i18n';
import {appText} from './app-text';

const props=defineProps<{
 name:string; category:string; locale:Locale; entries:ProgramEntry[];
 check?:LibraryCheck; repertoire?:Repertoire;
}>();
const ui=computed(()=>appText[props.locale]);
const value=(n?:number|null)=>n==null?'—':(n/100).toLocaleString(props.locale,{minimumFractionDigits:2,maximumFractionDigits:2});
const rows=computed(()=>props.entries.map((entry,i)=>{
 const detail=props.check?.plan?.elements.find(el=>el.entryId===entry.id);
 const parts=detail?.parts.length?detail.parts:entry.code.split('+').filter(code=>code!=='SEQ').map(code=>
  props.repertoire?.elements.find(element=>element.code===code)??{form:code,level:null});
 const label=parts.map(part=>partLabel(props.locale,part)).join(' + ');
 return {order:i+1,code:entry.code,label,bv:value(detail?.creditedHundredths)};
}));
const state=computed(()=>checkState(props.check));
// The sheet uses the short names of the results.
const status=computed(()=>({...editorText[props.locale],...ui.value})[state.value]);
const receipt=ref('');
watch(()=>[props.name,props.locale,props.entries,props.check],()=>{receipt.value='';});
function download(){
 const data=[props.name,props.category+' · 2026/27',status.value,'',
  ...rows.value.map(row=>[row.order+'.',row.code,row.label,row.bv].join('  ')),
  '',ui.value.value+' '+value(props.check?.plan?.totalHundredths)];
 const url=URL.createObjectURL(new Blob([data.join('\n')],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');
 a.href=url;
 a.download=props.name.replace(/[^\p{L}\p{N} _-]/gu,'_').slice(0,90)+'.txt';
 a.click();
 receipt.value={en:'Download requested',de:'Download gestartet',ru:'Запрошена загрузка'}[props.locale]+' · '+a.download;
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function print(){
 receipt.value={de:'Wähle im Druckfenster deinen Drucker oder „Als PDF speichern“.',en:'Print requested. Choose Save as PDF for a file.',ru:'Запрошена печать. Для файла выберите сохранение в PDF.'}[props.locale];
 window.print();
}
</script>

<template>
 <article class="sheet">
  <h2>{{name}}</h2>
  <p>{{category}} · 2026/27</p>
  <div class="summary" :data-check="state">
   <strong><CheckResult :state="state">{{status}}</CheckResult></strong>
   <span class="total">{{ui.value}} <strong>{{value(check?.plan?.totalHundredths)}}</strong></span>
  </div>
  <ol>
   <li v-for="row in rows" :key="row.order">
    <span>{{row.order}}</span><code>{{row.code}}</code><span>{{row.label}}</span><strong>{{row.bv}}</strong>
   </li>
  </ol>
  <div class="sheet-actions">
   <button class="main-action" @click="print"><ActionIcon name="printer"/>{{ui.print}}</button>
   <button data-testid="download-plan" @click="download"><ActionIcon name="download"/>{{ui.download}}</button>
   <span role="status">{{receipt}}</span>
  </div>
 </article>
</template>

<style scoped>
.sheet{font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.sheet h2{font-size:1.6rem;margin-bottom:4px}
.sheet p{margin:0 0 12px}
.summary{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 16px;padding:12px;font-size:1.125rem}
.total{font-size:1.25rem}
.sheet ol{padding:0;margin:0 0 16px}
.sheet li{display:grid;grid-template-columns:1.5em 1fr auto;align-items:baseline;gap:2px 8px;padding:14px 0;border-bottom:1px solid var(--line);break-inside:avoid;font-size:1.25rem}
.sheet li span:first-child{color:var(--muted)}
.sheet li span:last-of-type{grid-column:2/-1;grid-row:2;font-size:1.125rem}
@media(min-width:740px){
 .sheet li{grid-template-columns:1.5em minmax(10em,28%) 1fr auto}
 .sheet li span:last-of-type{grid-column:3;grid-row:1}
}
.sheet-actions{display:flex;flex-wrap:wrap;gap:8px}
.sheet-actions button{display:flex;align-items:center;gap:8px}
@media(max-width:600px){.summary{font-size:1rem}}
@media print{.sheet-actions{display:none}}
</style>
