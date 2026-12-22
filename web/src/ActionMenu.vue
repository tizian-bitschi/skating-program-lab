<script setup lang="ts">
import {computed,ref} from 'vue';
import ActionIcon from './ActionIcon.vue';
import BottomSheet from './BottomSheet.vue';
import type {Locale} from './i18n';

// The name identifies this menu in the browser history. Attributes apply to the trigger.
defineOptions({inheritAttrs:false});
const props=defineProps<{name:string;locale:Locale;program?:string}>();
const text=computed(()=>({
 en:'Program menu',
 de:'Kürmenü',
 ru:'Меню программы'
}[props.locale]));
const label=computed(()=>[text.value,props.program].filter(Boolean).join(' · '));
const sheet=ref<InstanceType<typeof BottomSheet>>();
const dialog=computed(()=>sheet.value?.dialog);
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
  <span role="tooltip">{{text}}</span>
 </span>
 <BottomSheet ref="sheet" class="program-menu" :title="label" :locale="locale" @close="close()">
  <slot :close="close"/>
 </BottomSheet>
</template>
