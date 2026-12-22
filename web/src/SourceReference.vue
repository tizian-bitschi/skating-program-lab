<script setup lang="ts">
import {edition} from './source-topics';
import ActionIcon from './ActionIcon.vue';
import {computed} from 'vue';
import type {Source} from './api';
import type {Locale} from './i18n';
const props=defineProps<{source:Source;locale:Locale}>();
const label=computed(()=>({en:'Open original source',de:'Originalquelle öffnen',ru:'Открыть оригинал источника'})[props.locale]);
const date=computed(()=>edition(props.source,props.locale));
</script>
<template><span><b>{{source.document}}</b><span v-if="date"> · {{date}}</span><span class="location">{{source.location}}</span> <a v-if="source.url" :href="source.url" target="_blank" rel="noopener" :aria-label="`${label}: ${source.document}, ${date}`">{{label}} <ActionIcon name="external"/></a></span></template>
<style scoped>
span{overflow-wrap:anywhere}
.location{display:block;white-space:pre-line}
a {display:flex;width:fit-content;color:#006956;align-items:center;gap:6px;min-height:44px;max-width:100%;vertical-align:middle}
svg {flex:none}
</style>
