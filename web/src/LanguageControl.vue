<script setup lang="ts">
import {text,type Locale} from './i18n';
const locale=defineModel<Locale>({required:true});
</script>

<template>
 <label>
  <span>{{text(locale,'language')}}</span>
  <select aria-label="Language" v-model="locale">
   <option value="de">Deutsch</option><option value="en">English</option><option value="ru">Русский</option>
  </select>
 </label>
</template>
