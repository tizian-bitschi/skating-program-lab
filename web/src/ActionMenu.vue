<script setup lang="ts">
import {computed,ref} from 'vue';
import ActionIcon from './ActionIcon.vue';
import type {Locale} from './i18n';

// The name identifies this menu in the browser history. Attributes apply to the trigger.
defineOptions({inheritAttrs:false});
const props=defineProps<{name:string;locale:Locale;program?:string}>();
const text=computed(()=>({
 en:{menu:'Program menu',close:'Close'},
 de:{menu:'Kürmenü',close:'Schließen'},
 ru:{menu:'Меню программы',close:'Закрыть'}
}[props.locale]));
const label=computed(()=>[text.value.menu,props.program].filter(Boolean).join(' · '));
const dialog=ref<HTMLDialogElement>();
// Back closes the menu later. A second click before that must not leave the view.
let closing=false;
let action:(()=>void)|undefined;
function show(){
 closing=false;
 dialog.value?.showModal();
}
function open(){
 history.pushState({...history.state,menu:props.name},'');
 show();
}
function close(next?:()=>void){
 if(closing)return;
 closing=true;
 action=next;
 history.back();
}
/** Follow the browser history. Return true if the entry belongs to this menu. */
function restore(){
 if(history.state?.menu===props.name){
  if(!dialog.value?.open)show();
  return true;
 }
 if(!dialog.value?.open)return false;
 dialog.value.close();
 const next=action;
 action=undefined;
 next?.();
 return true;
}
defineExpose({restore});
</script>

<template>
 <span class="menu-trigger">
  <button v-bind="$attrs" :aria-label="label" aria-haspopup="dialog" @click="open"><ActionIcon name="more"/></button>
  <span role="tooltip">{{text.menu}}</span>
 </span>
 <dialog ref="dialog" class="program-menu" :aria-label="label" @cancel.prevent="close()">
  <strong>{{label}}</strong>
  <slot :close="close"/>
  <button type="button" @click="close()"><ActionIcon name="close"/>{{text.close}}</button>
 </dialog>
</template>
