<script setup lang="ts">
import {computed} from 'vue';
import {groupFindings} from './assessment-findings';
import type {Locale} from './i18n';
import type {LibraryCheck} from './library-assessments';
import {editorText} from './manual-text';

const props=defineProps<{locale:Locale;check?:LibraryCheck}>();
const labels=computed(()=>editorText[props.locale]);
const unknown=computed(()=>({en:'Unknown',de:'Unbekannt',ru:'Нет данных'})[props.locale]);
const plan=computed(()=>props.check?.plan?.construction==='input_unavailable'?undefined:props.check?.plan);
const findings=computed(()=>groupFindings(plan.value,props.locale,()=>'').length);
const total=computed(()=>{
 const value=plan.value?.totalHundredths;
 return value==null?unknown.value:(value/100).toLocaleString(props.locale,{minimumFractionDigits:2});
});
</script>

<template>
 <p v-if="check?.pending">{{labels.checking}}</p>
 <p v-else>
  <span v-if="check?.failed">{{labels.failed}}</span>
  <span v-else-if="check && !plan">{{labels.input_unavailable}}</span>
  <strong>{{labels.total}}: {{total}}</strong>
  <span>{{labels.category}}: {{plan?findings:unknown}}</span>
  <span>{{labels.personal}}: {{plan?.personalConflicts.length??unknown}}</span>
 </p>
</template>

<style scoped>
p{display:flex;flex-wrap:wrap;gap:2px 16px;margin:6px 0}
</style>
