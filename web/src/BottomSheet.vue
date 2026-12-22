<script setup lang="ts">
import {ref} from 'vue';
import ActionIcon from './ActionIcon.vue';
import type {Locale} from './i18n';

// On a phone, the dialog rises from the bottom edge. On a wide screen, it stays in the center.
defineProps<{title:string;locale:Locale}>();
const emit=defineEmits<{close:[]}>();
const closeText={en:'Close',de:'Schließen',ru:'Закрыть'};
const dialog=ref<HTMLDialogElement>();
let pressedOutside=false;
function press(event:MouseEvent){pressedOutside=outside(event);}
function outside(event:MouseEvent){
 if(event.target!==dialog.value)return false;
 const box=dialog.value!.getBoundingClientRect();
 return event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom;
}
// A text selection can end outside. Only a press that also starts outside closes the dialog.
function release(event:MouseEvent){
 if(pressedOutside&&outside(event))emit('close');
}
defineExpose({dialog});
</script>

<template>
 <dialog ref="dialog" class="bottom-sheet" :aria-label="title" @cancel.prevent="emit('close')" @pointerdown="press" @click="release">
  <div class="sheet-heading">
   <h1>{{title}}</h1>
   <button type="button" class="sheet-close" :aria-label="closeText[locale]" @click="emit('close')"><ActionIcon name="close"/></button>
  </div>
  <slot/>
 </dialog>
</template>
