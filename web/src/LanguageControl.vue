<script setup lang="ts">
import {text,type Locale} from './i18n';
defineProps<{compact?:boolean}>();
const locale=defineModel<Locale>({required:true});
</script>

<template>
 <label>
  <span>{{text(locale,'language')}}</span>
  <select aria-label="Language" v-model="locale">
   <option value="de">{{compact?'DE':'Deutsch'}}</option><option value="en">{{compact?'EN':'English'}}</option><option value="ru">{{compact?'RU':'Русский'}}</option>
  </select>
 </label>
</template>
