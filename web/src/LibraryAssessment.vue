<script setup lang="ts">
import {computed} from 'vue';
import CheckResult from './CheckResult.vue';
import {groupFindings} from './assessment-findings';
import type {Locale} from './i18n';
import {checkState,type LibraryCheck} from './library-assessments';
import {editorText} from './manual-text';

const props=defineProps<{locale:Locale;check?:LibraryCheck}>();
const labels=computed(()=>editorText[props.locale]);
const unknown=computed(()=>({en:'Unknown',de:'Unbekannt',ru:'Нет данных'})[props.locale]);
const state=computed(()=>checkState(props.check));
const plan=computed(()=>props.check?.plan?.construction==='input_unavailable'?undefined:props.check?.plan);
const findings=computed(()=>groupFindings(plan.value,props.locale).length);
const total=computed(()=>{
 const value=plan.value?.totalHundredths;
 return value==null?unknown.value:(value/100).toLocaleString(props.locale,{minimumFractionDigits:2});
});
</script>

<template>
 <span class="assessment" :data-check="state">
  <CheckResult v-if="check" :state="state">{{labels[state]}}</CheckResult>
  <template v-if="!check?.pending&&state!=='empty'">
   <strong>{{labels.total}}: {{total}}</strong>
   <span v-if="!plan||findings">{{labels.category}}: {{plan?findings:unknown}}</span>
  </template>
 </span>
 <span class="personal" v-if="!check?.pending&&(!plan||plan.personalConflicts.length)">{{labels.personal}}: {{plan?.personalConflicts.length??unknown}}</span>
</template>

<style scoped>
.assessment{display:flex;align-items:center;flex-wrap:wrap;gap:2px 16px;margin:6px 0;padding:6px;border-radius:6px}
.personal{display:block;margin:6px 0;padding-left:8px;border-left:3px solid var(--border)}
</style>
