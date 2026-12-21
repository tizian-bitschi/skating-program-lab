<script setup lang="ts">
import {text,type Locale} from './i18n';
const names:Record<Locale,string>={de:'Deutsch',en:'English',ru:'Русский'};
defineProps<{compact?:boolean}>();
const locale=defineModel<Locale>({required:true});
</script>

<template>
 <label>
  <span>{{text(locale,'language')}}</span>
  <select :class="{'compact-language':compact}" aria-label="Language" :title="text(locale,'language')" v-model="locale">
   <option v-for="(name,code) in names" :key="code" :value="code" :aria-label="name">{{compact?code.toUpperCase():name}}</option>
  </select>
 </label>
</template>
