<script setup lang="ts">
import ActionIcon from './ActionIcon.vue';
import {appText} from './app-text';
import type {Locale} from './i18n';

defineProps<{locale:Locale;source:string}>();
</script>

<template>
 <button type="button">
  <ActionIcon name="copy"/>
  <span class="copy-source">{{appText[locale].copy}} · {{source}}</span>
 </button>
</template>
