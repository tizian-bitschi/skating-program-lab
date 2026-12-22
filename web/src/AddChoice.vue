<script setup lang="ts">
import ActionIcon from './ActionIcon.vue';
defineOptions({inheritAttrs:false});
defineProps<{label:string}>();
</script>
<template>
 <div class="add-choice">
  <button type="button" v-bind="$attrs" :aria-label="label"><ActionIcon name="add"/></button>
  <span role="tooltip">{{label}}</span>
 </div>
</template>
<style scoped>
.add-choice {position:relative}
.add-choice button {display:grid;place-items:center;min-width:44px;padding:0}
.add-choice button:focus-visible {outline-offset:-3px}
[role=tooltip] {display:none;position:absolute;top:50%;transform:translateY(-50%);right:52px;padding:5px 8px;border-radius:4px;background:#122c3e;color:white;pointer-events:none;width:max-content;max-width:60vw}
button:focus-visible + [role=tooltip] {display:block}
@media(hover:hover){button:hover + [role=tooltip] {display:block}}
</style>
