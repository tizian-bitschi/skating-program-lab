<script setup lang="ts">
defineProps<{summary?:string}>();
</script>
<template>
 <details v-if="summary">
  <summary>{{summary}}</summary>
  <slot/>
 </details>
 <div v-else><slot/></div>
</template>
