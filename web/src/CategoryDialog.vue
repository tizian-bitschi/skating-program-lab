<script setup lang="ts">
import {computed,nextTick,ref} from 'vue';
import type {Profile} from './api';
import {text,type Locale} from './i18n';
import CategoryRules from './CategoryRules.vue';

const props=defineProps<{profiles:Profile[];locale:Locale;name:(profile:Profile)=>string}>();
const selected=defineModel<string>({required:true});
const emit=defineEmits<{closed:[]}>();
const dialog=ref<HTMLDialogElement>();
const reading=ref<Profile>();
const opened=ref(false);
const labels=computed(()=>({
 en:{rules:'Rules',select:'Select',back:'Back',close:'Close'},
 de:{rules:'Regeln',select:'Auswählen',back:'Zurück',close:'Schließen'},
 ru:{rules:'Правила',select:'Выбрать',back:'Назад',close:'Закрыть'}
})[props.locale]);
function groupOf(profile:Profile){
 if(['women','men'].includes(profile.label))return 'Senior';
 if(['bronze','silver','gold','masters'].includes(profile.label))return 'Adult';
 return 'other';
}
const groups=computed(()=>['Adult','Senior','other'].map(group=>({
 title:group==='Senior'&&props.locale==='ru'?'Сеньоры':group==='other'?text(props.locale,'category'):group,
 items:props.profiles.filter(p=>groupOf(p)===group)
})).filter(group=>group.items.length));
let caller:HTMLElement|undefined;
function open(profile?:Profile,event?:Event){
 caller=event?.currentTarget as HTMLElement|undefined;
 history.pushState({...history.state,categories:profile?.context.profile??true},'');
 restore();
}
function restore(){
 const state=history.state?.categories;
 if(!state){
  if(!dialog.value?.open)return false;
  dialog.value.close();
  opened.value=false;
  caller=undefined;
  emit('closed');
 }else{
  opened.value=true;
  reading.value=props.profiles.find(p=>p.context.profile===state);
  const target=reading.value?undefined:caller;
  nextTick(()=>{
   if(!dialog.value)return;
   if(!dialog.value.open)dialog.value.showModal();
   if(target)target.focus();
   else{
    dialog.value.scrollTop=0;
    dialog.value.querySelector('button')?.focus();
   }
  });
 }
 return true;
}
function choose(p:Profile){
 selected.value=p.context.profile;
 history.back();
}
function back(){history.back();}
defineExpose({open,restore,opened});
</script>
<template>
 <dialog v-if="opened" ref="dialog" aria-labelledby="category-title" @cancel.prevent="back">
  <div class="top">
   <h1 id="category-title">{{reading?name(reading)+' · 2026/27':text(locale,'category')}}</h1>
   <button @click="back">{{reading?labels.back:labels.close}}</button>
  </div>
  <CategoryRules v-if="reading" :label="reading.label" :sources="reading.sources" :locale="locale"/>
  <div v-show="!reading">
   <section v-for="group in groups" :key="group.title">
    <h2>{{group.title}}</h2>
    <div v-for="p in group.items" :key="p.context.profile" class="choice">
     <button :data-testid="'select-'+p.context.profile" :aria-current="p.context.profile===selected" :aria-label="labels.select+' · '+name(p)" @click="choose(p)">
      {{name(p)}} <span v-if="p.context.profile===selected">✓</span>
     </button>
     <button v-if="groupOf(p)!=='other'" :aria-label="labels.rules+' · '+name(p)" @click="open(p,$event)">{{labels.rules}}</button>
    </div>
   </section>
  </div>
 </dialog>
</template>
<style scoped>
dialog{width:min(36rem,100%);max-width:100%;max-height:100dvh;border:0;padding:0 16px 16px;color:#122c3e;background:white;overscroll-behavior:contain;line-height:1.5;font-size:16px}
dialog::backdrop{background:#122c3e88}
.top,.choice{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #cadbd7}
.top{position:sticky;top:0;background:white;gap:6px;padding:8px 0}
h1,h2{font-size:18px;margin:12px 0 4px;overflow-wrap:anywhere}
h1{margin:0}
button{color:#006956;background:white;border:none;min-height:44px;font:inherit;font-weight:600;padding:8px}
.choice button:first-child{text-align:left;flex:1}
button[aria-current=true],button:hover{background:#e2f5ef}
</style>
