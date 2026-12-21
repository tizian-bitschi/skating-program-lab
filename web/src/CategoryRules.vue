<script setup lang="ts">
import {computed} from 'vue';
import {categorySummary} from './category-summary';
import {text,type Locale} from './i18n';
const props=defineProps<{locale:Locale;label:string}>();
const rules=computed(()=>categorySummary(props.locale,props.label));
</script>
<template>
   <template v-if="rules">
    <h2>{{text(locale,'jumps')}}</h2><p>{{rules.jumps}}</p>
    <p>{{rules.repetitions}}</p>
    <p>{{rules.connections}}</p>
    <h2>{{text(locale,'spins')}}</h2><p>{{rules.spins}}</p>
    <h2>{{text(locale,'other')}}</h2><p>{{rules.other}}</p>
   </template>
</template>
