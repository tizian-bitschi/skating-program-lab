<script setup lang="ts">
import {computed,ref,watch} from 'vue';
import ActionIcon from './ActionIcon.vue';
import {constructionStatus} from './assessment-findings';
import type {LibraryCheck} from './library-assessments';
import {editorText} from './manual-text';
import type {ProgramEntry} from './api';
import {partLabel,type Locale} from './i18n';
import {appText} from './app-text';

defineEmits<{practice:[]}>();
const props=defineProps<{
 name:string; category:string; locale:Locale; entries:ProgramEntry[];
 check?:LibraryCheck;
}>();
const ui=computed(()=>appText[props.locale]);
const value=(n?:number|null)=>n==null?'—':(n/100).toLocaleString(props.locale,{minimumFractionDigits:2,maximumFractionDigits:2});
const rows=computed(()=>props.entries.map((entry,i)=>{
 const detail=props.check?.plan?.elements.find(el=>el.entryId===entry.id);
 const label=detail?.parts.map(p=>partLabel(props.locale,p)).join(' + ');
 return {order:i+1,code:entry.code,label:label??'',bv:value(detail?.creditedHundredths)};
}));
const status=computed(()=>{
 const labels=editorText[props.locale];
 if(props.check?.pending)return labels.checking;
 if(props.check?.failed)return labels.failed;
 return props.check?.plan?ui.value[constructionStatus(props.check.plan)]:ui.value.input_unavailable;
});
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
  <p>{{category}} · 2026/27 · {{status}}</p>
  <ol>
   <li v-for="row in rows" :key="row.order">
    <span>{{row.order}}</span><code>{{row.code}}</code><span>{{row.label}}</span><strong>{{row.bv}}</strong>
   </li>
  </ol>
  <p class="total">{{ui.value}} <strong>{{value(check?.plan?.totalHundredths)}}</strong></p>
  <div class="sheet-actions">
   <button @click="print"><ActionIcon name="printer"/>{{ui.print}}</button>
   <button data-testid="download-plan" @click="download"><ActionIcon name="download"/>{{ui.download}}</button>
   <button id="practise-steps" @click="$emit('practice')">{{ui.practice}}</button>
   <span role="status">{{receipt}}</span>
  </div>
 </article>
</template>

<style scoped>
.sheet{font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.sheet ol{padding:0;margin:20px 0}
.sheet li{display:grid;grid-template-columns:1.75em minmax(4em,22%) 1fr auto;align-items:baseline;gap:8px;padding:14px 0;border-bottom:1px solid var(--line);break-inside:avoid}
.sheet li span{margin:0}
.sheet li span:first-child{color:var(--muted)}
.total{text-align:right;font-size:1.25rem}
.sheet-actions{display:flex;flex-wrap:wrap;gap:8px}
.sheet-actions button{display:flex;align-items:center;gap:8px}
@media print{.sheet-actions{display:none}}
</style>
