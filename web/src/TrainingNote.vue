<script setup lang="ts">
import {computed,nextTick,ref,watch} from 'vue';
import {appText} from './app-text';
import type {Locale} from './i18n';
import {readNote,writeNote,type Exercise} from './training-note';

const props=defineProps<{
 locale:Locale,programId:string|null,programName:string,canSave:boolean,busy:boolean,exercise?:Exercise,close:string
}>();
const emit=defineEmits<{firstVersion:[],restore:[exercise:Exercise]}>();
const t=computed(()=>({
 en:{
  title:'Training note',first:'Save the first version before you attach a pattern.',
  attach:'Attach pattern',open:'Open pattern',replace:'Replace pattern',remove:'Remove note',
  confirm:'Replace the saved pattern?',yes:'Confirm replacement',cancel:'Cancel',
  saved:'Pattern saved in this browser.',removed:'Note removed.',
  damaged:'Cannot read this note.',failed:'Cannot update the note. Check storage and the active program.'
 },
 de:{
  title:'Notiz',first:'Speichere die erste Version, bevor du eine Folge hinzufügst.',
  attach:'Folge hinzufügen',open:'Folge öffnen',replace:'Folge ersetzen',remove:'Notiz entfernen',
  confirm:'Gespeicherte Folge ersetzen?',yes:'Ersetzen bestätigen',cancel:'Abbrechen',
  saved:'Folge in diesem Browser gespeichert.',removed:'Notiz entfernt.',
  damaged:'Diese Notiz ist nicht lesbar.',failed:'Die Notiz blieb unverändert. Prüfe den Speicher und die aktive Kür.'
 },
 ru:{
  title:'Заметка',first:'Сохраните первую версию перед добавлением связки.',
  attach:'Добавить связку',open:'Открыть связку',replace:'Заменить связку',remove:'Удалить заметку',
  confirm:'Заменить сохранённую связку?',yes:'Подтвердить замену',cancel:'Отмена',
  saved:'Связка сохранена в этом браузере.',removed:'Заметка удалена.',
  damaged:'Не удалось прочитать заметку.',failed:'Заметка не изменена. Проверьте хранилище и активную программу.'
 }
})[props.locale]);
const dialog=ref<HTMLDialogElement>(),trigger=ref<HTMLButtonElement>(),replace=ref<HTMLButtonElement>(),cancel=ref<HTMLButtonElement>();
const note=ref(readNote(props.programId));
const confirming=ref(false),opened=ref(false);
const status=ref<'saved'|'removed'|'failed'>();
watch(()=>props.programId,(id,old)=>{
 if(old)dialog.value?.close();
 note.value=readNote(id);
 confirming.value=false;
 if(id&&!old&&opened.value)nextTick(()=>dialog.value?.querySelector('button')?.focus());
});
function open(){
 note.value=readNote(props.programId);
 status.value=undefined;
 opened.value=true;
 confirming.value=false;
 trigger.value?.focus({preventScroll:true});
 dialog.value?.showModal();
}
async function confirmReplacement(value:boolean){
 confirming.value=value;
 await nextTick();
 (value?cancel:replace).value?.focus();
}
async function update(exercise?:Exercise){
 if(!props.programId||!props.canSave)return;
 try{
  writeNote(props.programId,note.value.raw,exercise);
  note.value=readNote(props.programId);
  status.value=exercise?'saved':'removed';
 }catch{status.value='failed';}
 await confirmReplacement(false);
 if(!replace.value)dialog.value?.querySelector('button')?.focus();
}
</script>
<template>
 <button v-if="exercise||note.raw!==null||opened" ref="trigger" class="note-trigger" :disabled="busy" @click="open">{{t.title}}</button>
 <dialog ref="dialog" :aria-label="t.title" @close="opened=false">
  <h2>{{t.title}} · {{programName}}</h2>
  <p v-if="!canSave" role="alert">{{t.failed}}</p>
  <template v-if="!programId">
   <p>{{t.first}}</p>
   <button :disabled="!canSave" @click="emit('firstVersion')">{{appText[locale].save}}</button>
  </template>
  <template v-else-if="confirming">
   <p role="alert">{{t.confirm}}</p>
   <button ref="cancel" @click="confirmReplacement(false)">{{t.cancel}}</button>
   <button :disabled="!canSave" @click="update(exercise)">{{t.yes}}</button>
  </template>
  <template v-else>
   <p v-if="status==='failed'" role="alert">{{t.failed}}</p>
   <p v-else-if="status" role="status">{{t[status]}}</p>
   <p v-if="note.error" role="alert">{{t[note.error]}}</p>
   <button v-if="note.exercise" @click="emit('restore',note.exercise);dialog?.close()">{{t.open}}</button>
   <template v-if="note.raw!==null">
    <button v-if="exercise" ref="replace" :disabled="!canSave" @click="confirmReplacement(true)">{{t.replace}}</button>
    <button :disabled="!canSave" @click="update()">{{t.remove}}</button>
   </template>
   <button v-else-if="exercise" :disabled="!canSave||!!note.error" @click="update(exercise)">{{t.attach}}</button>
  </template>
  <button v-if="!confirming" @click="dialog?.close()">{{close}}</button>
 </dialog>
</template>
<style scoped>
.note-trigger{min-height:44px}
dialog{border:0;border-radius:16px;padding:20px;width:min(92vw,400px);color:var(--ink);overflow-wrap:anywhere}
dialog::backdrop{background:#122c3e99}
h2{font-size:1.15rem;margin:0}
dialog button{width:100%;margin-top:12px;min-height:44px}
[role=alert]{color:#a32222}
@media(max-width:1099px){
 .note-trigger{flex:1;min-width:0;padding:4px;font-size:14px;line-height:1.15}
}
</style>
