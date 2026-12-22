<script setup lang="ts">
import {computed,nextTick,ref} from 'vue';
import type {Profile} from './api';
import {text,type Locale} from './i18n';
import {categoryKey} from './category-summary';
import BottomSheet from './BottomSheet.vue';
import CategoryRules from './CategoryRules.vue';

const props=defineProps<{filled:boolean;profiles:Profile[];locale:Locale;name:(profile:Profile)=>string}>();
const selected=defineModel<string>({required:true});
const emit=defineEmits<{closed:[];copy:[profile:Profile]}>();
const sheet=ref<InstanceType<typeof BottomSheet>>();
const dialog=computed(()=>sheet.value?.dialog);
const reading=ref<Profile>();
// The category that waits for a decision, because the program has elements.
const target=ref<Profile>();
let action:(()=>void)|undefined;
const opened=ref(false);
const labels=computed(()=>({
 en:{select:'Select',cancel:'Cancel',question:'This program has elements. Each category has its own rules.',copy:(name:string)=>`Make a copy in ${name}`,convert:'Change this program'},
 de:{select:'Auswählen',cancel:'Abbrechen',question:'Diese Kür enthält schon Elemente. In jeder Kategorie gelten eigene Regeln.',copy:(name:string)=>`Als Kopie in ${name}`,convert:'Diese Kür umstellen'},
 ru:{select:'Выбрать',cancel:'Отмена',question:'В программе уже есть элементы. В каждой категории свои правила.',copy:(name:string)=>`Создать копию: ${name}`,convert:'Изменить эту программу'}
})[props.locale]);
function groupOf(profile:Profile){
 const key=categoryKey(profile.label);
 return key==='senior'?'Senior':key?'Adult':'other';
}
const groups=computed(()=>['Adult','Senior','other'].map(group=>({
 title:group==='Senior'&&props.locale==='ru'?'Сеньоры':group==='other'?text(props.locale,'category'):group,
 items:props.profiles.filter(p=>groupOf(p)===group)
})).filter(group=>group.items.length));
/** Show the categories, or read the rules of one category. */
function open(profile?:Profile){
 history.pushState({...history.state,categories:profile?.context.profile??true},'');
 restore();
}
function restore(){
 const state=history.state?.categories;
 if(!state){
  if(!dialog.value?.open)return false;
  dialog.value.close();
  opened.value=false;
  target.value=undefined;
  emit('closed');
  const next=action;
  action=undefined;
  next?.();
 }else{
  opened.value=true;
  reading.value=props.profiles.find(p=>p.context.profile===state);
  nextTick(()=>{
   if(!dialog.value)return;
   if(!dialog.value.open)dialog.value.showModal();
   dialog.value.scrollTop=0;
  });
 }
 return true;
}
async function choose(p:Profile){
 if(props.filled&&p.context.profile!==selected.value){
  target.value=p;
  await nextTick();
  document.getElementById('copy-to-category')?.focus();
  return;
 }
 convert(p);
}
function convert(p:Profile){
 selected.value=p.context.profile;
 history.back();
}
function copy(p:Profile){
 action=()=>emit('copy',p);
 history.back();
}
function back(){history.back();}
defineExpose({open,restore,opened});
</script>
<template>
 <BottomSheet v-if="opened" ref="sheet" class="category-sheet" :title="target?name(target):reading?name(reading)+' · 2026/27':text(locale,'category')" :locale="locale" @close="back">
  <CategoryRules v-if="reading" :label="reading.label" :sources="reading.sources" :locale="locale"/>
  <div v-else-if="target" class="decision">
   <p>{{labels.question}}</p>
   <button id="copy-to-category" data-testid="copy-to-category" @click="copy(target)">{{labels.copy(name(target))}}</button>
   <button data-testid="convert-category" @click="convert(target)">{{labels.convert}}</button>
   <button @click="back">{{labels.cancel}}</button>
  </div>
  <template v-else>
   <section v-for="group in groups" :key="group.title">
    <h2>{{group.title}}</h2>
    <button v-for="p in group.items" :key="p.context.profile" class="choice" :data-testid="'select-'+p.context.profile" :aria-current="p.context.profile===selected" :aria-label="labels.select+' · '+name(p)" @click="choose(p)">
     {{name(p)}} <span v-if="p.context.profile===selected">✓</span>
    </button>
   </section>
  </template>
 </BottomSheet>
</template>
<style scoped>
.category-sheet{line-height:1.5}
.category-sheet :deep(h2){font-size:18px;margin:12px 0 4px;overflow-wrap:anywhere}
section h2{font-size:14px;color:var(--muted)}
button{color:#006956;background:white;min-height:48px;font:inherit;font-weight:600;padding:8px}
.decision{display:grid;gap:8px}
.decision button{border:1px solid #759197;border-radius:6px}
.choice{display:flex;align-items:center;justify-content:space-between;width:100%;text-align:left;border:0;border-bottom:1px solid var(--line);border-radius:0}
.choice[aria-current=true],button:hover{background:#e2f5ef}
</style>
