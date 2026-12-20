<script setup lang="ts">
import LibraryAssessment from './LibraryAssessment.vue';
import {useLibraryChecks,type LibraryCheck} from './library-assessments';
import {checkText} from './manual-text';
import ActionIcon from './ActionIcon.vue';
import {appText} from './app-text';
import {computed,nextTick,ref,onUnmounted} from 'vue';
import type {Profile} from './api';
import {createProgram,differs,emptyLibrary,latest,libraryKey,parseLibrary,preserve,snapshot,type Library,type SavedProgram} from './library';
import type {Locale} from './i18n';
import {workspaceText,type Workspace} from './workspace';

const props=defineProps<{visible:boolean;draftCheck?:LibraryCheck;locale:Locale;draftName:string;workspace?:Workspace;writable:boolean;profiles:Profile[];categoryLabel:(profile:Profile)=>string}>();
const emit=defineEmits<{name:[value:string];open:[workspace:Workspace,id:string]}>();
const labels=computed(()=>({
 de:{
  versionOpen:'Version öffnen',mode:'Vollständige Prüfung',title:'Bibliothek',name:'Name der Kür',base:'Kür',variant:'Name für Kopie oder neue Kür',copy:'Kopie',create:'Neue Kür',
  current:'Aktiv',open:'Öffnen',rename:'Umbenennen',
  delete:'In den Papierkorb',confirm:'Diese Kür mit allen Versionen in den Papierkorb verschieben?',yes:'Verschieben',cancel:'Abbrechen',
  trash:'Papierkorb',restore:'Wiederherstellen',versions:'Versionen',favorite:'Favorit',options:'Bearbeiten',empty:'Noch keine Kür gespeichert.',
  saved:'Gespeichert',error:'Meine Küren lassen sich nicht lesen. Die gespeicherten Daten bleiben erhalten.',
  failed:'Speichern fehlgeschlagen. Prüfe den freien Browserspeicher.',conflict:'Die Sammlung hat sich in einem anderen Tab geändert.',retry:'Sammlung neu laden',
  hint:'Beim Wechsel bleiben Änderungen als Version erhalten.',draft:'Entwurf',blank:'Ohne Elemente',updated:'Zuletzt gespeichert'
 },
 en:{
  versionOpen:'Open version',mode:'Complete check',title:'Library',name:'Program name',base:'Program',variant:'Copy or new program name',copy:'Copy',create:'New program',
  current:'Active',open:'Open',rename:'Rename',
  delete:'Move to trash',confirm:'Move this program and all versions to the trash?',yes:'Move',cancel:'Cancel',
  trash:'Trash',restore:'Restore',versions:'Versions',favorite:'Favorite',options:'Edit',empty:'No programs saved.',
  saved:'Saved',error:'Cannot read the program library. The saved data is unchanged.',
  failed:'Save failed. Check the available browser storage.',conflict:'The library changed in another tab.',retry:'Reload library',
  hint:'When you switch programs, the app saves changes as a version.',draft:'Draft',blank:'No elements',updated:'Last saved'
 },
 ru:{
  versionOpen:'Открыть версию',mode:'Полная проверка',title:'Библиотека',name:'Название программы',base:'Программа',variant:'Название копии или новой программы',copy:'Копия',create:'Новая программа',
  current:'Активна',open:'Открыть',rename:'Переименовать',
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
function checkLibrary(event:StorageEvent){
 if((event.key===libraryKey||event.key===null)&&event.storageArea===localStorage&&event.newValue!==source)error.value='conflict';
}
window.addEventListener('storage',checkLibrary);
onUnmounted(()=>window.removeEventListener('storage',checkLibrary));

const problem=computed(()=>error.value?labels.value[error.value]:undefined);
const activeId=computed(()=>data.value.activeId);
const current=computed(()=>data.value.programs.find(p=>p.id===activeId.value));
const activeName=computed(()=>current.value?.name??'');
const draftSource=computed(()=>[labels.value.draft,props.draftName.trim()||activeName.value].filter(Boolean).join(' · '));
const live=computed(()=>data.value.programs.filter(p=>p.deletedAt===null)
 .sort((a,b)=>Number(b.favorite)-Number(a.favorite)||latest(b).at-latest(a).at));
const savedCheck=useLibraryChecks(()=>{
 if(!props.visible||!props.workspace||error.value)return new Map();
 return new Map(live.value.filter(p=>p.id!==activeId.value).map(p=>[p.id,latest(p).workspace]));
});
const trash=computed(()=>data.value.programs.filter(p=>p.deletedAt!==null));
const isDirty=computed(()=>{
 const w=props.workspace;
 if(!w)return false;
 if(current.value)return !!props.draftName.trim()&&props.draftName.trim()!==activeName.value||differs(w,latest(current.value).workspace);
 const l=w.personalLimits;
 return !!(w.entries.length||w.complete||w.excludedConnections.length||w.allowMixedDirections||l.steps||
  Object.keys(l.spins).length||Object.keys(l.jumps).length||Object.keys(l.unlevelledElements).length);
});
function write(mutate:(next:Library)=>void){
 if(!props.writable||!props.workspace||error.value)return false;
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
function keepDraft(next:Library,w:Workspace,requested:string){
 const active=next.programs.find(p=>p.id===next.activeId);
 if(active&&requested)active.name=requested;
 preserve(next,w,requested||labels.value.base);
}
function displayName(program:SavedProgram){
 return program.id===activeId.value&&props.draftName.trim()||program.name;
}
function saveCurrent(name?:string){
 const w=props.workspace;
 if(!w)return false;
 const ok=write(next=>keepDraft(next,w,name||props.draftName.trim()));
 if(ok){title.value='';emit('name','');}
 return ok;
}
function saveVariant(w:Workspace,name?:string){
 const variant=name?.trim()||[props.draftName.trim()||activeName.value,labels.value.copy].filter(Boolean).join(' · ');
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
  if(isDirty.value)keepDraft(next,w,props.draftName.trim());
  id=createProgram(next,fresh,title.value.trim()||(!isDirty.value&&props.draftName.trim())||labels.value.base).id;
 })){
  title.value='';
  emit('open',fresh,id);
 }
}
function openVersion(program:SavedProgram,w:Workspace){
 if(!props.workspace||error.value)return;
 const target=snapshot({...w,locale:props.locale});
 if(!write(next=>{if(isDirty.value)keepDraft(next,props.workspace!,props.draftName.trim());}))return;
 emit('open',target,program.id);
}
function change(program:SavedProgram,mutate:(p:SavedProgram,next:Library)=>void){
 return write(next=>{
  const item=next.programs.find(p=>p.id===program.id)!;
  mutate(item,next);
 });
}
async function toggleFavorite(program:SavedProgram,event:MouseEvent){
 const button=event.currentTarget as HTMLButtonElement;
 if(change(program,item=>item.favorite=!item.favorite)){
  await nextTick();
  button.focus();
  button.scrollIntoView({block:'nearest'});
 }
}
function renameProgram(program:SavedProgram){
 if(change(program,item=>item.name=editName.value.trim()) && program.id===activeId.value)emit('name','');
}
function remove(program:SavedProgram){
 change(program,(p,next)=>{
  if(next.activeId===p.id){
   if(props.workspace)keepDraft(next,props.workspace,props.draftName.trim());
   next.activeId=null;
  }
  p.deletedAt=Date.now();
 });
}
function formatDate(at:number){
 return new Date(at).toLocaleString(props.locale,{dateStyle:'medium',timeStyle:'short'});
}
function displayPlan(program:SavedProgram){
 return program.id===activeId.value&&props.workspace?props.workspace:latest(program).workspace;
}
function contextName(w:Workspace,active:boolean){
 const profile=props.profiles.find(p=>p.context.profile===w.context.profile);
 return (profile?props.categoryLabel(profile):w.context.profile)+' · '+(active&&props.draftCheck?.once?checkText[props.locale].once:w.complete?labels.value.mode:labels.value.draft);
}
function codes(w:Workspace){return w.entries.map(e=>e.code).join(' · ')||labels.value.blank;}
defineExpose({activeId,activeName,isDirty,saveCurrent,newProgram,saveVariant,activate,error,problem});
</script>

<template>
 <div class="library">
  <h2>{{labels.title}}</h2>
  <div v-if="error" role="alert">{{labels[error]}} <button @click="load">{{labels.retry}}</button></div>
  <fieldset v-else :disabled="!writable||!workspace">
   <div class="toolbar">
    <strong v-if="current">{{draftName.trim()||activeName}}</strong>
    <input v-else :value="draftName" @input="emit('name',($event.target as HTMLInputElement).value)" :aria-label="labels.name" :placeholder="labels.name" maxlength="100" @keydown.enter.prevent="saveCurrent()">
    <button class="primary" data-testid="library-save" @click="saveCurrent()"><ActionIcon name="save"/>{{appText[locale].save}}</button>
    <input v-if="current" v-model="title" :aria-label="labels.variant" :placeholder="labels.name" maxlength="100" @keydown.enter.prevent="storeVariant">
    <button data-testid="library-variant" @click="storeVariant"><ActionIcon name="copy"/><span class="copy-source">{{appText[locale].copy}} · {{draftSource}}</span></button>
    <button data-testid="library-new" @click="newProgram">{{labels.create}}</button>
   </div>
   <p v-if="writable&&workspace" role="status">{{isDirty?labels.hint:notice}}</p>
  <div v-if="workspace&&!current&&isDirty" class="draft-card">
   <strong>{{draftName.trim()||labels.current}}</strong> · {{contextName(workspace,true)}}
   <LibraryAssessment :locale="locale" :check="draftCheck"/>
   <p>{{codes(workspace)}}</p>
  </div>
   <p v-if="!live.length&&!isDirty">{{labels.empty}}</p>
   <article v-for="p in live" :key="p.id" data-testid="library-program" :class="{active:p.id===activeId}">
    <div class="row program-heading">
     <span class="icon-action">
      <button class="star" :aria-pressed="p.favorite" :aria-label="labels.favorite+' · '+displayName(p)" @click="toggleFavorite(p,$event)">
       <ActionIcon name="star"/>
      </button>
      <span role="tooltip">{{labels.favorite}}</span>
     </span>
     <h3>{{displayName(p)}} <small v-if="p.id===activeId">{{labels.current}}</small></h3>
     <span class="icon-action"><button data-testid="library-rename" :aria-label="labels.rename+' · '+displayName(p)" :title="labels.rename+' · '+displayName(p)" @click="editId=p.id;editName=displayName(p)"><ActionIcon name="rename"/></button><span role="tooltip">{{labels.rename}}</span></span>
     <button data-testid="library-open" @click="openVersion(p,displayPlan(p))">{{labels.open}}</button>
    </div>
    <form v-if="editId===p.id" class="row" @submit.prevent="renameProgram(p)">
      <input v-model="editName" :aria-label="labels.name" maxlength="100" required>
      <button type="submit" :disabled="!editName.trim()">{{labels.rename}}</button>
      <button type="button" @click="editId=''">{{labels.cancel}}</button>
     </form>
    <p class="meta">{{contextName(displayPlan(p),p.id===activeId)}}</p>
    <LibraryAssessment :locale="locale" :check="p.id===activeId?draftCheck:savedCheck(p.id)"/>
    <code>{{codes(displayPlan(p))}}</code>
    <p v-if="p.id===activeId && isDirty" class="meta">{{workspaceText[locale].changed}}</p><p v-else class="meta">{{labels.updated}} · <time :datetime="new Date(latest(p).at).toISOString()">{{formatDate(latest(p).at)}}</time></p>
    <details>
     <summary>{{labels.options}} · {{labels.versions}} ({{p.versions.length}})</summary>
     <div v-if="confirmId===p.id" class="row">
      <strong>{{labels.confirm}}</strong>
      <button @click="confirmId=''">{{labels.cancel}}</button>
      <button class="danger" data-testid="library-confirm" @click="remove(p)">{{labels.yes}}</button>
     </div>
     <div v-else class="row">
       <button v-if="p.id!==activeId" data-testid="library-duplicate" @click="saveVariant(displayPlan(p),displayName(p)+' · '+labels.copy)"><ActionIcon name="copy"/><span class="copy-source">{{appText[locale].copy}} · {{p.name}}</span></button>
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
.draft-card{background:var(--ice);padding:12px 16px;margin-block:12px;border-radius:8px}
.draft-card p{margin:4px 0}
.library{overflow-wrap:anywhere;max-width:900px;margin-inline:auto}
fieldset{min-width:0;border:0;margin:0;padding:0}
.toolbar,.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.toolbar strong,.row span,.row strong{flex:1 1 10rem}
input{max-width:100%;min-height:44px;background:white;border:1px solid var(--border);border-radius:6px;padding:8px}
article,.trash{border-top:1px solid var(--line);padding:12px 0}
.active small,.meta,[role=status]{font-size:14px;color:var(--muted)}
.active small{margin-left:8px;color:var(--accent)}
.primary{color:white;background:var(--accent)}
.danger{color:#943116}
.row .icon-action{position:relative;flex:0 0 auto}
.icon-action [role=tooltip]{width:max-content;display:none;position:absolute;bottom:100%;left:50%;transform:translateX(-50%);padding:4px;background:var(--ink);color:white;pointer-events:none}
.icon-action button:is(:hover,:focus-visible)+[role=tooltip]{display:block}
[data-testid=library-rename]{min-width:44px;padding:4px}
.star[aria-pressed=true] svg{fill:currentColor}
.star+[role=tooltip]{left:0;transform:none}
.star{scroll-margin-block:100px;padding:0;min-width:44px;border:none}
.meta,[role=status]{margin:4px 0}
ol{padding-left:32px}
li{margin-top:8px}
.row h3{margin-right:4px;min-width:0}
.program-heading>[data-testid=library-open]{margin-left:auto}
</style>
