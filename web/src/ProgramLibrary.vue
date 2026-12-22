<script setup lang="ts">
import ActionMenu from './ActionMenu.vue';
import LibraryAssessment from './LibraryAssessment.vue';
import {useLibraryChecks,type LibraryCheck} from './library-assessments';
import ActionIcon from './ActionIcon.vue';
import {appText} from './app-text';
import {computed,nextTick,ref,onUnmounted} from 'vue';
import type {Profile} from './api';
import {createProgram,differs,emptyLibrary,latest,libraryKey,parseLibrary,preserve,snapshot,type Library,type SavedProgram} from './library';
import type {Locale} from './i18n';
import {workspaceText,type Workspace} from './workspace';

const props=defineProps<{visible:boolean;draftCheck?:LibraryCheck;locale:Locale;draftName:string;workspace?:Workspace;writable:boolean;profiles:Profile[];categoryLabel:(profile:Profile)=>string}>();
const emit=defineEmits<{versions:[id:string];naming:[];back:[];resume:[];name:[value:string];open:[workspace:Workspace,commit:()=>boolean,unchanged:()=>boolean]}>();
const labels=computed(()=>({
 de:{
  version:'Version',latest:'Neueste',versionOpen:'Version öffnen',storage:'Deine Küren werden in diesem Browser gespeichert.',title:'Bibliothek',name:'Name der Kür',base:'Kür',copy:'Kopie',create:'Neue Kür',confirmCreate:'Anlegen',
  current:'Aktiv',rename:'Umbenennen',
  delete:'In den Papierkorb',confirm:'Diese Kür mit allen Versionen in den Papierkorb verschieben?',yes:'Verschieben',cancel:'Abbrechen',
  trash:'Papierkorb',restore:'Wiederherstellen',versions:'Versionen',favorite:'Favorit',empty:'Noch keine Kür gespeichert.',
  error:'Meine Küren lassen sich nicht lesen. Die gespeicherten Daten bleiben erhalten.',
  failed:'Speichern fehlgeschlagen. Prüfe den freien Browserspeicher.',conflict:'Die Sammlung hat sich in einem anderen Tab geändert.',retry:'Sammlung neu laden',
  draft:'Entwurf',blank:'Ohne Elemente',updated:'Letzte Version'
 },
 en:{
  version:'Version',latest:'Latest',versionOpen:'Open version',storage:'Your programs are saved in this browser.',title:'Library',name:'Program name',base:'Program',copy:'Copy',create:'New program',confirmCreate:'Create',
  current:'Active',rename:'Rename',
  delete:'Move to trash',confirm:'Move this program and all versions to the trash?',yes:'Move',cancel:'Cancel',
  trash:'Trash',restore:'Restore',versions:'Versions',favorite:'Favorite',empty:'No programs saved.',
  error:'Cannot read the program library. The saved data is unchanged.',
  failed:'Save failed. Check the available browser storage.',conflict:'The library changed in another tab.',retry:'Reload library',
  draft:'Draft',blank:'No elements',updated:'Latest version'
 },
 ru:{
  version:'Версия',latest:'Последняя',versionOpen:'Открыть версию',storage:'Ваши программы сохраняются в этом браузере.',title:'Библиотека',name:'Название программы',base:'Программа',copy:'Копия',create:'Новая программа',confirmCreate:'Создать',
  current:'Активна',rename:'Переименовать',
  delete:'В корзину',confirm:'Переместить программу со всеми версиями в корзину?',yes:'Переместить',cancel:'Отмена',
  trash:'Корзина',restore:'Восстановить',versions:'Версии',favorite:'Избранное',empty:'Нет сохранённых программ.',
  error:'Не удалось загрузить программы. Данные не изменены.',
  failed:'Не удалось сохранить. Проверьте свободное место в браузере.',conflict:'Список изменился в другой вкладке.',retry:'Обновить список',
  draft:'Черновик',blank:'Нет элементов',updated:'Последняя версия'
 }
})[props.locale]);

const data=ref(emptyLibrary()),error=ref<'error'|'failed'|'conflict'>();
const title=ref(''),confirmId=ref('');
const selectedId=ref<string>();
let source:string|null=null;
function load(){
 try{
  const raw=localStorage.getItem(libraryKey);
  data.value=raw===null?emptyLibrary():parseLibrary(raw);
  source=raw;
  selectedId.value=undefined;
  error.value=undefined;
  confirmId.value='';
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
const selected=computed(()=>live.value.find(p=>p.id===selectedId.value));
const backButton=ref<HTMLButtonElement>();
const menus=ref<InstanceType<typeof ActionMenu>[]>([]);
const draftMenu=ref<InstanceType<typeof ActionMenu>>();
function restoreMenu(){return !!draftMenu.value?.restore()||menus.value.some(menu=>menu.restore());}
function focusMenu(id:string){document.getElementById('library-menu-'+id)?.focus();}
function showVersions(id:string){
 emit('versions',id);
 restoreVersions(id);
}
function restoreVersions(id?:string){
 const returning=!id&&props.visible?selected.value:undefined;
 selectedId.value=id;
 if(selected.value){
  nextTick(()=>{window.scrollTo(0,0);backButton.value?.focus();});
 }else if(returning)nextTick(()=>focusMenu(returning.id));
}
const savedCheck=useLibraryChecks(()=>{
 if(!props.visible||!props.workspace||error.value)return new Map();
 return new Map(live.value.filter(p=>p.id!==activeId.value||selectedId.value===p.id).map(p=>[p.id,latest(p).workspace]));
});
const trash=computed(()=>data.value.programs.filter(p=>p.deletedAt!==null));
const isDirty=computed(()=>{
 const w=props.workspace;
 if(!w)return false;
 if(current.value)return !!props.draftName.trim()&&props.draftName.trim()!==activeName.value||differs(w,latest(current.value).workspace);
 if(props.draftName.trim())return true;
 const inherited=data.value.programs.find(p=>p.id===data.value.inheritedFrom);
 if(inherited)return differs(w,{...latest(inherited).workspace,entries:[],complete:false});
 const l=w.personalLimits;
 if(w.context.profile!==props.profiles[0]?.context.profile)return true;
 return !!(w.entries.length||w.complete||w.excludedConnections.length||w.allowMixedDirections||l.steps||
  Object.keys(l.spins).length||Object.keys(l.jumps).length||Object.keys(l.unlevelledElements).length);
});
// Automatic storage of the draft does not create a version.
const versionState=computed(()=>{
 const t=workspaceText[props.locale];
 if(!current.value)return t.first;
 if(isDirty.value)return t.changed;
 // A storage failure must not look like a successful save.
 return props.writable?t.stored:'';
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
  confirmId.value='';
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
 if(ok)emit('name','');
 return ok;
}
function copySuggestion(w:Workspace,label:string,automatic:string,saved:()=>void){
 requestName('copy',label,automatic,name=>{
  if(write(next=>createProgram(next,w,name||automatic)))saved();
 });
}
const dialog=ref<HTMLDialogElement>();
const field=ref<HTMLInputElement>();
type NameAction='rename'|'copy'|'create';
const action=ref<NameAction>(),origin=ref('');
const actionLabel=computed(()=>action.value==='copy'?appText[props.locale].copy:action.value&&labels.value[action.value]);
const naming=computed(()=>!!action.value);
let submitName:((name:string)=>void)|undefined;
let accepted=false;
let suspended:{kind:NameAction;source:string|null;draft:string;submit:(name:string)=>void}|undefined;
function draftState(){return JSON.stringify([props.draftName,props.workspace]);}
function restoreNaming(){
 if(!suspended||error.value||source!==suspended.source||draftState()!==suspended.draft)return false;
 action.value=suspended.kind;
 submitName=suspended.submit;
 void showNaming();
 return true;
}
async function requestName(kind:NameAction,from:string,initial:string,submit:(name:string)=>void){
 action.value=kind;
 origin.value=from;
 title.value=initial;
 submitName=submit;
 accepted=false;
 emit('naming');
 await showNaming();
}
async function showNaming(){
 suspended=undefined;
 await nextTick();
 dialog.value?.showModal();
 field.value?.select();
}
function closeNaming(save=false){accepted=save;emit('back');}
function finishNaming(){
 if(!dialog.value?.open)return false;
 dialog.value.close();
 if(accepted)submitName?.(title.value.trim());
 else if(action.value&&submitName){
  suspended={kind:action.value,source,draft:draftState(),submit:submitName};
 }
 submitName=undefined;
 action.value=undefined;
 return true;
}
function switchProgram(target:Workspace,select:(next:Library)=>string|null){
 const draft=props.workspace;
 if(!draft||error.value)return;
 const before=draftState();
 const library=data.value;
 emit('open',target,()=>write(next=>{
  if(isDirty.value)keepDraft(next,draft,props.draftName.trim());
  next.activeId=select(next);
  if(next.activeId)delete next.inheritedFrom;
 }),()=>data.value===library&&draftState()===before);
}
function copyProgram(program?:SavedProgram){
 const w=program?latest(program).workspace:props.workspace;
 if(!w)return;
 const target=snapshot({...w,locale:props.locale});
 const sourceName=program?.name||props.draftName.trim()||activeName.value;
 const automatic=[sourceName,labels.value.copy].filter(Boolean).join(' · ');
 requestName('copy',program?.name??draftSource.value,automatic,name=>{
  switchProgram(target,next=>createProgram(next,target,name||automatic).id);
 });
}
function newProgram(){
 const w=props.workspace;
 if(!w)return;
 const fresh=snapshot({...w,entries:[],complete:false});
 requestName('create',contextName(w),labels.value.base,name=>{
  switchProgram(fresh,next=>createProgram(next,fresh,name||labels.value.base).id);
 });
}
function openVersion(program:SavedProgram,w:Workspace){
 switchProgram(snapshot({...w,locale:props.locale}),()=>program.id);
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
function renameProgram(program:SavedProgram,name:string){
 if(name && change(program,item=>item.name=name) && program.id===activeId.value)emit('name','');
}
function requestRename(program=current.value){
 const name=program?displayName(program):props.draftName.trim();
 requestName('rename',name||labels.value.draft,name,value=>{
  if(program)renameProgram(program,value);
  else emit('name',value);
 });
}
const cancelButton=ref<HTMLButtonElement[]>([]);
async function confirmRemoval(id:string){
 confirmId.value=id;
 await nextTick();
 cancelButton.value[0]?.focus();
}
async function cancelRemoval(){
 const id=confirmId.value;
 confirmId.value='';
 await nextTick();
 focusMenu(id);
}
function remove(program:SavedProgram){
 if(program.id!==activeId.value){
  change(program,item=>item.deletedAt=Date.now());
  return;
 }
 if(!props.workspace)return;
 switchProgram(snapshot({...props.workspace,entries:[],complete:false}),next=>{
  next.programs.find(p=>p.id===program.id)!.deletedAt=Date.now();
  next.inheritedFrom=program.id;
  return null;
 });
}
function formatDate(at:number){
 return new Date(at).toLocaleString(props.locale,{dateStyle:'medium',timeStyle:'short'});
}
function displayPlan(program:SavedProgram){
 return program.id===activeId.value&&props.workspace?props.workspace:latest(program).workspace;
}
function contextName(w:Workspace){
 const profile=props.profiles.find(p=>p.context.profile===w.context.profile);
 return profile?props.categoryLabel(profile):w.context.profile;
}
function codes(w:Workspace){return w.entries.map(e=>e.code).join(' · ')||labels.value.blank;}
// A category control above saved versions would change the open draft instead.
const readingVersions=computed(()=>!!selected.value);
defineExpose({restoreMenu,restoreVersions,readingVersions,activeId,activeName,isDirty,saveCurrent,newProgram,requestRename,copySuggestion,copyProgram,naming,finishNaming,restoreNaming,error,problem});
</script>

<template>
 <div class="library">
  <h2>{{selected?labels.versions+' · '+displayName(selected):labels.title}}</h2>
  <p class="meta">{{labels.storage}}</p>
  <div v-if="error" role="alert">{{labels[error]}} <button @click="load">{{labels.retry}}</button></div>
  <fieldset v-else :disabled="!writable||!workspace">
   <section v-if="selected">
    <button ref="backButton" class="return" @click="emit('back')"><ActionIcon name="back"/>{{appText[locale].backToLibrary}}</button>
    <ol>
     <li v-for="(v,i) in [...selected.versions].reverse()" :key="selected.versions.length-i">
      <strong>{{labels.version}} {{selected.versions.length-i}}{{i?'':' · '+labels.latest}}</strong>
      <time class="meta" :datetime="new Date(v.at).toISOString()">{{formatDate(v.at)}}</time>
      <span>{{contextName(v.workspace)}}</span>
      <code>{{codes(v.workspace)}}</code>
      <LibraryAssessment v-if="!i" :locale="locale" :check="savedCheck(selected.id)"/>
      <button data-testid="library-version" :aria-label="labels.versionOpen+' · '+(selected.versions.length-i)" @click="openVersion(selected,v.workspace)">{{labels.versionOpen}}</button>
     </li>
    </ol>
   </section>
   <div v-show="!selected">
    <button class="primary create" data-testid="library-new" @click="newProgram">{{labels.create}}</button>
   <p v-if="!live.length&&!isDirty">{{labels.empty}}</p>
   <article v-for="p in live" :key="p.id" data-testid="library-program" :class="{active:p.id===activeId}">
    <div class="row program-heading">
     <span class="icon-action">
      <button class="star" :aria-pressed="p.favorite" :aria-label="labels.favorite+' · '+displayName(p)" @click="toggleFavorite(p,$event)">
       <ActionIcon name="star"/>
      </button>
      <span role="tooltip">{{labels.favorite}}</span>
     </span>
     <button class="open" data-testid="library-open" :aria-current="p.id===activeId?'true':undefined" @click="p.id===activeId?emit('resume'):openVersion(p,latest(p).workspace)">
      <strong>{{displayName(p)}}</strong>
      <span v-if="p.id===activeId"><b class="current">{{labels.current}}</b><template v-if="versionState"> · <span data-testid="version-state">{{versionState}}</span></template></span>
      <span>{{contextName(displayPlan(p))}}</span>
      <LibraryAssessment :locale="locale" :check="p.id===activeId?draftCheck:savedCheck(p.id)"/>
      <code>{{codes(displayPlan(p))}}</code>
      <span class="meta">{{labels.updated}} · <time :datetime="new Date(latest(p).at).toISOString()">{{formatDate(latest(p).at)}}</time></span>
     </button>
     <ActionMenu ref="menus" :id="'library-menu-'+p.id" data-testid="library-menu" :name="'library-'+p.id" :locale="locale" :program="displayName(p)" v-slot="{close}">
      <button data-testid="library-versions" @click="close(()=>showVersions(p.id))"><ActionIcon name="library"/>{{labels.versions}} ({{p.versions.length}})</button>
      <button data-testid="library-rename" @click="close(()=>requestRename(p))"><ActionIcon name="rename"/>{{labels.rename}}</button>
      <button :data-testid="p.id===activeId?'library-variant':'library-duplicate'" @click="close(()=>copyProgram(p.id===activeId?undefined:p))"><ActionIcon name="copy"/>{{appText[locale].copy}}</button>
      <button class="danger" data-testid="library-delete" @click="close(()=>confirmRemoval(p.id))"><ActionIcon name="trash"/>{{labels.delete}}</button>
     </ActionMenu>
    </div>
    <div v-if="confirmId===p.id" class="row">
     <strong>{{displayName(p)}} · {{labels.confirm}}</strong>
     <button ref="cancelButton" class="cancel" @click="cancelRemoval">{{labels.cancel}}</button>
     <button class="danger" data-testid="library-confirm" @click="remove(p)">{{labels.yes}}</button>
    </div>
   </article>
   <details v-if="trash.length" class="trash">
    <summary>{{labels.trash}} ({{trash.length}})</summary>
    <div class="row" v-for="p in trash" :key="p.id"><strong>{{p.name}}</strong><button data-testid="library-restore" @click="change(p,item=>item.deletedAt=null)">{{labels.restore}}</button></div>
   </details>
   </div>
  </fieldset>
   <article v-if="workspace && (error || (!selected && !current && isDirty))">
    <div class="row program-heading">
    <button class="open" data-testid="library-draft" aria-current="true" @click="emit('resume')">
     <strong>{{draftName.trim()||activeName||labels.draft}}</strong>
     <span><b class="current">{{labels.current}}</b><template v-if="!error"> · <span data-testid="version-state">{{versionState}}</span></template></span>
     <span>{{contextName(workspace)}}</span>
     <LibraryAssessment :locale="locale" :check="draftCheck"/>
     <code>{{codes(workspace)}}</code>
    </button>
    <ActionMenu v-if="!error" ref="draftMenu" id="library-menu-draft" data-testid="library-menu" name="library-draft" :locale="locale" :program="draftSource" v-slot="{close}">
     <button :disabled="!writable" @click="close(()=>requestRename())"><ActionIcon name="rename"/>{{labels.rename}}</button>
     <button :disabled="!writable" data-testid="library-variant" @click="close(()=>copyProgram())"><ActionIcon name="copy"/>{{appText[locale].copy}}</button>
    </ActionMenu>
    </div>
   </article>
 </div>
 <Teleport to="body">
  <dialog v-if="naming" ref="dialog" class="naming" aria-labelledby="naming-action" @cancel.prevent="closeNaming()">
   <form @submit.prevent="closeNaming(true)">
    <h2 id="naming-action">{{actionLabel}}</h2>
    <p>{{origin}}</p>
    <label>{{labels.name}}<input ref="field" v-model="title" maxlength="100" autofocus></label>
    <div class="row">
     <button class="primary" :disabled="action==='rename'&&!title.trim()">{{action==='create'?labels.confirmCreate:actionLabel}}</button>
     <button type="button" @click="closeNaming()">{{labels.cancel}}</button>
    </div>
   </form>
  </dialog>
 </Teleport>
</template>

<style scoped>
.naming{width:min(26rem,94vw);padding:16px;border:1px solid var(--line);border-radius:8px;color:var(--ink);overflow-wrap:anywhere}
.naming::backdrop{background:#122c3e66}
.naming h2{margin:0}
.naming p{background:#e2f5ef;padding:8px}
.naming input{display:block;width:100%;margin:4px 0 16px}

.library{overflow-wrap:anywhere;max-width:900px;margin-inline:auto}
fieldset{min-width:0;border:0;margin:0;padding:0}
.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.row span,.row strong{flex:1 1 10rem}
input{max-width:100%;min-height:44px;background:white;border:1px solid var(--border);border-radius:6px;padding:8px}
.create{margin-bottom:8px}
article,.trash{border-top:1px solid var(--line);padding:12px 0}
.meta{font-size:14px;color:var(--muted);margin:4px 0}
.primary{color:white;background:var(--accent)}
.danger{color:#943116}
.row .icon-action{position:relative;flex:0 0 auto}
.icon-action [role=tooltip]{width:max-content;display:none;position:absolute;bottom:100%;left:50%;transform:translateX(-50%);padding:4px;background:var(--ink);color:white;pointer-events:none}
.icon-action button:focus-visible+[role=tooltip]{display:block}
@media(hover:hover){.icon-action button:hover+[role=tooltip]{display:block}}
.star[aria-pressed=true] svg{fill:currentColor}
.star+[role=tooltip]{left:0;transform:none}
.star{scroll-margin-block:100px;padding:0;min-width:44px;border:none}
ol{list-style:none;padding:0}
li{display:grid;justify-items:start;gap:6px;border-top:1px solid var(--line);padding:12px 0}
li strong{color:var(--accent)}
.program-heading{align-items:flex-start}
.open{width:100%;flex:1;min-width:0;display:block;text-align:left;border:none;background:white;font-weight:400;padding:8px;overflow-wrap:anywhere}
.open:hover{background:var(--ice)}
.open>span,.open>strong,.open>code{display:block}
.open>strong{font-size:1.15rem}
.current{color:#006956;font-weight:600}
summary{min-height:44px;padding:10px 0;cursor:pointer}
</style>
