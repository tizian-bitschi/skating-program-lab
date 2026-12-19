<script setup lang="ts">
import {computed,ref} from 'vue';
import type {Profile} from './api';
import {createProgram,differs,emptyLibrary,latest,libraryKey,parseLibrary,preserve,snapshot,type Library,type SavedProgram} from './library';
import type {Locale} from './i18n';
import type {Workspace} from './workspace';

const props=defineProps<{locale:Locale;workspace?:Workspace;profiles:Profile[];categoryLabel:(profile:Profile)=>string}>();
const emit=defineEmits<{open:[workspace:Workspace,id:string]}>();
const labels=computed(()=>({
 de:{
  versionOpen:'Version öffnen',mode:'Vollständige Prüfung',title:'Bibliothek',name:'Name der Kür',base:'Kür',variant:'Variante',copy:'Kopie',create:'Neue Kür',save:'Version speichern',
  branch:'Als Variante sichern',current:'Aktiv',dirty:'Änderungen im Entwurf',open:'Öffnen',rename:'Umbenennen',duplicate:'Duplizieren',
  delete:'In den Papierkorb',confirm:'Diese Kür mit allen Versionen in den Papierkorb verschieben?',yes:'Verschieben',cancel:'Abbrechen',
  trash:'Papierkorb',restore:'Wiederherstellen',versions:'Versionen',favorite:'Favorit',options:'Bearbeiten',empty:'Noch keine Kür gespeichert.',
  saved:'Gespeichert',error:'Meine Küren lassen sich nicht lesen. Die gespeicherten Daten bleiben erhalten.',
  failed:'Speichern fehlgeschlagen. Prüfe den freien Browserspeicher.',conflict:'Die Sammlung hat sich in einem anderen Tab geändert.',retry:'Sammlung neu laden',
  hint:'Beim Wechsel bleiben Änderungen als Version erhalten.',draft:'Entwurf',blank:'Ohne Elemente',updated:'Zuletzt gespeichert'
 },
 en:{
  versionOpen:'Open version',mode:'Complete check',title:'Library',name:'Program name',base:'Program',variant:'Variant',copy:'Copy',create:'New program',save:'Save version',
  branch:'Save as variant',current:'Active',dirty:'Draft changes',open:'Open',rename:'Rename',duplicate:'Duplicate',
  delete:'Move to trash',confirm:'Move this program and all versions to the trash?',yes:'Move',cancel:'Cancel',
  trash:'Trash',restore:'Restore',versions:'Versions',favorite:'Favorite',options:'Edit',empty:'No programs saved.',
  saved:'Saved',error:'Cannot read the program library. The saved data is unchanged.',
  failed:'Save failed. Check the available browser storage.',conflict:'The library changed in another tab.',retry:'Reload library',
  hint:'When you switch programs, the app saves changes as a version.',draft:'Draft',blank:'No elements',updated:'Last saved'
 },
 ru:{
  versionOpen:'Открыть версию',mode:'Полная проверка',title:'Библиотека',name:'Название программы',base:'Программа',variant:'Вариант',copy:'Копия',create:'Новая программа',save:'Сохранить версию',
  branch:'Сохранить как вариант',current:'Активна',dirty:'Изменения в черновике',open:'Открыть',rename:'Переименовать',duplicate:'Создать копию',
  delete:'В корзину',confirm:'Переместить программу со всеми версиями в корзину?',yes:'Переместить',cancel:'Отмена',
  trash:'Корзина',restore:'Восстановить',versions:'Версии',favorite:'Избранное',options:'Изменить',empty:'Нет сохранённых программ.',
  saved:'Сохранено',error:'Не удалось загрузить программы. Данные не изменены.',
  failed:'Не удалось сохранить. Проверьте свободное место в браузере.',conflict:'Список изменился в другой вкладке.',retry:'Обновить список',
  hint:'При смене программы изменения сохраняются как новая версия.',draft:'Черновик',blank:'Нет элементов',updated:'Последнее сохранение'
 }
})[props.locale]);

const data=ref(emptyLibrary()),error=ref<'error'|'failed'|'conflict'>(),notice=ref('');
const title=ref(''),confirmId=ref(''),editId=ref(''),editName=ref('');
let source:string|null=null;
function load(){
 try{
  const raw=localStorage.getItem(libraryKey);
  data.value=raw===null?emptyLibrary():parseLibrary(raw);
  source=raw;
  error.value=undefined;
  notice.value=confirmId.value=editId.value='';
 }catch{error.value='error';}
}
load();

const activeId=computed(()=>data.value.activeId);
const current=computed(()=>data.value.programs.find(p=>p.id===activeId.value));
const activeName=computed(()=>current.value?.name??'');
const live=computed(()=>data.value.programs.filter(p=>p.deletedAt===null)
 .sort((a,b)=>Number(b.favorite)-Number(a.favorite)||latest(b).at-latest(a).at));
const trash=computed(()=>data.value.programs.filter(p=>p.deletedAt!==null));
const isDirty=computed(()=>{
 const w=props.workspace;
 if(!w)return false;
 if(current.value)return differs(w,latest(current.value).workspace);
 const l=w.personalLimits;
 return !!(w.entries.length||w.complete||w.excludedConnections.length||w.allowMixedDirections||l.steps||
  Object.keys(l.spins).length||Object.keys(l.jumps).length||Object.keys(l.unlevelledElements).length);
});
function write(mutate:(next:Library)=>void){
 if(error.value)return false;
 try{
  if(localStorage.getItem(libraryKey)!==source){error.value='conflict';return false;}
  const next=source===null?emptyLibrary():parseLibrary(source);
  mutate(next);
  const raw=JSON.stringify(next);
  const checked=parseLibrary(raw);
  localStorage.setItem(libraryKey,raw);
  source=raw;
  data.value=checked;
  notice.value=labels.value.saved;
  confirmId.value=editId.value='';
  return true;
 }catch{error.value='failed';return false;}
}
function saveCurrent(){
 const w=props.workspace;
 if(!w)return false;
 const ok=write(next=>preserve(next,w,title.value.trim()||labels.value.base));
 if(ok)title.value='';
 return ok;
}
function saveVariant(w:Workspace,name?:string){
 const variant=name?.trim()||[activeName.value,labels.value.variant].filter(Boolean).join(' · ');
 return write(next=>{createProgram(next,w,variant);});
}
function storeVariant(){
 if(props.workspace&&saveVariant(props.workspace,title.value))title.value='';
}
function activate(id:string){
 title.value='';
 return write(next=>{next.activeId=id;});
}
function newProgram(){
 const w=props.workspace;
 if(!w)return;
 const fresh=snapshot({...w,entries:[],complete:false});
 let id='';
 if(write(next=>{
  if(isDirty.value)preserve(next,w,labels.value.draft);
  id=createProgram(next,fresh,(!current.value&&title.value.trim())||labels.value.base).id;
 })){
  title.value='';
  emit('open',fresh,id);
 }
}
function openVersion(program:SavedProgram,w:Workspace){
 if(!props.workspace||error.value)return;
 const target=snapshot({...w,locale:props.locale});
 if(!write(next=>{if(isDirty.value)preserve(next,props.workspace!,labels.value.draft);}))return;
 emit('open',target,program.id);
}
function change(program:SavedProgram,mutate:(p:SavedProgram,next:Library)=>void){
 write(next=>{
  const item=next.programs.find(p=>p.id===program.id)!;
  mutate(item,next);
 });
}
function remove(program:SavedProgram){
 change(program,(p,next)=>{
  if(next.activeId===p.id){
   if(props.workspace)preserve(next,props.workspace,p.name);
   next.activeId=null;
  }
  p.deletedAt=Date.now();
 });
}
function formatDate(at:number){
 return new Date(at).toLocaleString(props.locale,{dateStyle:'medium',timeStyle:'short'});
}
function contextName(w:Workspace){
 const profile=props.profiles.find(p=>p.context.profile===w.context.profile);
 return (profile?props.categoryLabel(profile):w.context.profile)+' · '+(w.complete?labels.value.mode:labels.value.draft);
}
function codes(w:Workspace){return w.entries.map(e=>e.code).join(' · ')||labels.value.blank;}
defineExpose({activeId,activeName,isDirty,saveCurrent,newProgram,saveVariant,activate,error});
</script>

<template>
 <div class="library">
  <h2>{{labels.title}}</h2>
  <div v-if="error" role="alert">{{labels[error]}} <button @click="load">{{labels.retry}}</button></div>
  <fieldset v-else :disabled="!workspace">
   <div class="toolbar">
    <strong v-if="current">{{activeName}}</strong>
    <input v-else v-model="title" :aria-label="labels.name" :placeholder="labels.name" maxlength="100" @keydown.enter.prevent="saveCurrent">
    <button class="primary" data-testid="library-save" @click="saveCurrent">{{labels.save}}</button>
    <input v-if="current" v-model="title" :aria-label="labels.variant" :placeholder="labels.variant" maxlength="100" @keydown.enter.prevent="storeVariant">
    <button v-if="current" data-testid="library-variant" @click="storeVariant">{{labels.branch}}</button>
    <button data-testid="library-new" @click="newProgram">{{labels.create}}</button>
   </div>
   <p role="status">{{isDirty?labels.dirty+' · '+labels.hint:notice}}</p>
   <p v-if="!live.length">{{labels.empty}}</p>
   <article v-for="p in live" :key="p.id" data-testid="library-program" :class="{active:p.id===activeId}">
    <div class="row">
     <button class="star" :aria-pressed="p.favorite" :aria-label="labels.favorite+' · '+p.name" @click="change(p,item=>item.favorite=!item.favorite)">{{p.favorite?'★':'☆'}}</button>
     <h3>{{p.name}} <small v-if="p.id===activeId">{{labels.current}}</small></h3>
     <button data-testid="library-open" @click="openVersion(p,latest(p).workspace)">{{labels.open}}</button>
    </div>
    <p class="meta">{{contextName(latest(p).workspace)}}</p>
    <code>{{codes(latest(p).workspace)}}</code>
    <p class="meta">{{labels.updated}} · <time :datetime="new Date(latest(p).at).toISOString()">{{formatDate(latest(p).at)}}</time></p>
    <details>
     <summary>{{labels.options}} · {{labels.versions}} ({{p.versions.length}})</summary>
     <div v-if="confirmId===p.id" class="row">
      <strong>{{labels.confirm}}</strong>
      <button @click="confirmId=''">{{labels.cancel}}</button>
      <button class="danger" data-testid="library-confirm" @click="remove(p)">{{labels.yes}}</button>
     </div>
     <form v-else-if="editId===p.id" class="row" @submit.prevent="change(p,item=>item.name=editName.trim())">
      <input v-model="editName" :aria-label="labels.name" maxlength="100" required>
      <button type="submit" :disabled="!editName.trim()">{{labels.rename}}</button>
      <button type="button" @click="editId=''">{{labels.cancel}}</button>
     </form>
     <div v-else class="row">
      <button data-testid="library-rename" @click="editId=p.id;editName=p.name">{{labels.rename}}</button>
      <button data-testid="library-duplicate" @click="saveVariant(latest(p).workspace,p.name+' · '+labels.copy)">{{labels.duplicate}}</button>
      <button class="danger" data-testid="library-delete" @click="confirmId=p.id">{{labels.delete}}</button>
     </div>
     <ol reversed>
      <li v-for="(v,i) in [...p.versions].reverse()" :key="p.versions.length-i">
       <div class="row"><span>{{formatDate(v.at)}}</span><button data-testid="library-version" @click="openVersion(p,v.workspace)">{{labels.versionOpen}}</button></div>
       <code>{{codes(v.workspace)}}</code>
      </li>
     </ol>
    </details>
   </article>
   <details v-if="trash.length" class="trash">
    <summary>{{labels.trash}} ({{trash.length}})</summary>
    <div class="row" v-for="p in trash" :key="p.id"><strong>{{p.name}}</strong><button data-testid="library-restore" @click="change(p,item=>item.deletedAt=null)">{{labels.restore}}</button></div>
   </details>
  </fieldset>
 </div>
</template>

<style scoped>
.library{overflow-wrap:anywhere;max-width:900px;margin-inline:auto}
fieldset{border:0;margin:0;padding:0}
.toolbar,.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.toolbar strong,.row span,.row strong{flex:1 1 10rem}
input{max-width:100%;min-height:44px;background:white;border:1px solid var(--border);border-radius:6px;padding:8px}
article,.trash{border-top:1px solid var(--line);padding:12px 0}
.active small,.meta,[role=status]{font-size:14px;color:var(--muted)}
.active small{margin-left:8px;color:var(--accent)}
.primary{color:white;background:var(--accent)}
.danger{color:#943116}
.star{font-size:24px;padding:0;min-width:44px;border:none}
.meta,[role=status]{margin:4px 0}
ol{padding-left:32px}
li{margin-top:8px}
.row h3{margin-right:12px;min-width:0}
</style>
