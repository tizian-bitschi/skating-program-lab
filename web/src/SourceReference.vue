<script setup lang="ts">
import ActionIcon from './ActionIcon.vue';
import {computed} from 'vue';
import type {Source} from './api';
import type {Locale} from './i18n';
const props=defineProps<{source:Source;locale:Locale}>();
const label=computed(()=>({en:'Open original source',de:'Originalquelle öffnen',ru:'Открыть оригинал источника'})[props.locale]);
</script>
<template><span>{{source.document}} · {{source.version}} · {{source.location}} <a v-if="source.url" :href="source.url" target="_blank" rel="noopener" :aria-label="`${label}: ${source.document}, ${source.version}`">{{label}} <ActionIcon name="external"/></a></span></template>
<style scoped>
a {display:inline-flex;align-items:center;gap:6px;min-height:44px;max-width:100%;vertical-align:middle}
svg {flex:none}
</style>
