<script setup lang="ts">
import ActionIcon from './ActionIcon.vue';
import type {CheckState} from './library-assessments';

defineProps<{state:CheckState}>();
const icons={compliant:'check',incomplete:'incomplete',noncompliant:'warning'} as const;
</script>
<template>
 <span class="check-state">
  <ActionIcon v-if="state in icons" :name="icons[state as keyof typeof icons]"/>
  <span><slot/></span>
 </span>
</template>
<style scoped>
.check-state{display:inline-flex;align-items:center;gap:6px;min-width:min-content}
.check-state>span{overflow-wrap:break-word}
.check-state svg{flex:none;width:20px;height:20px}
</style>
