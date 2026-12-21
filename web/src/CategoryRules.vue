<script setup lang="ts">
import SourceReference from './SourceReference.vue';
import type {Source} from './api';
import {isApplicationSource,references,topic} from './source-topics';
import {computed} from 'vue';
import {categorySummary} from './category-summary';
import {text,type Locale} from './i18n';
const props=defineProps<{locale:Locale;label:string;sources:Source[]}>();
const rules=computed(()=>categorySummary(props.locale,props.label));
const documents=computed(()=>references(props.sources,props.locale));
const assumption=computed(()=>props.sources.filter(isApplicationSource).map(s=>topic(s,props.locale)).find(Boolean));
const heading=computed(()=>({en:'Application assumption',de:'Annahme der Anwendung',ru:'Допущение приложения'})[props.locale]);
</script>
<template>
   <template v-if="rules">
    <h2>{{text(locale,'jumps')}}</h2><p>{{rules.jumps}}</p>
    <p>{{rules.repetitions}}</p>
    <p>{{rules.connections}}</p>
    <h2>{{text(locale,'spins')}}</h2><p>{{rules.spins}}</p>
    <h2>{{text(locale,'other')}}</h2><p>{{rules.other}}</p>
   </template>
   <details class="sources" :key="label">
    <summary>{{text(locale,'source')}}</summary>
    <ul><li v-for="source in documents" :key="source.document+source.version">
     <SourceReference :source="source" :locale="locale"/>
    </li></ul>
    <aside v-if="assumption">
     <h2>{{heading}}</h2>
     <p>{{assumption}}</p>
    </aside>
   </details>
</template>
<style scoped>
summary{line-height:1.5;padding:10px 0;min-height:44px;cursor:pointer;color:#006956}
aside{border-top:1px solid #cadbd7;line-height:1.5}
ul{list-style:none;padding:0}
li{padding:10px 0;border-top:1px solid #cadbd7;line-height:1.5}
</style>
