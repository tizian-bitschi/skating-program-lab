<script setup lang="ts">
import ActionMenu from './ActionMenu.vue';
import BottomSheet from './BottomSheet.vue';
import LibraryAssessment from './LibraryAssessment.vue';
import {useLibraryChecks,type LibraryCheck} from './library-assessments';
import ActionIcon from './ActionIcon.vue';
import {appText} from './app-text';
import {computed,nextTick,ref,onUnmounted} from 'vue';
import type {Profile} from './api';
import {createProgram,current as currentState,differs,emptyLibrary,keepDraft,latest,libraryKey,parseLibrary,saveVersion,snapshot,type Library,type SavedProgram} from './library';
import type {Locale} from './i18n';
import type {Workspace} from './workspace';

const props=defineProps<{visible:boolean;draftCheck?:LibraryCheck;locale:Locale;workspace?:Workspace;writable:boolean;profiles:Profile[];categoryLabel:(profile:Profile)=>string}>();
const emit=defineEmits<{versions:[id:string];naming:[];back:[];resume:[];open:[workspace:Workspace,commit:()=>boolean,unchanged:()=>boolean]}>();
const labels=computed(()=>({
 de:{
  version:'Version',latest:'Neueste',versionOpen:'Version öffnen',storage:'Deine Küren werden in diesem Browser gespeichert.',title:'Meine Küren',name:'Name der Kür',base:'Kür',copy:'Kopie',create:'Neue Kür',confirmCreate:'Anlegen',
  current:'Aktiv',rename:'Umbenennen',
  delete:'In den Papierkorb',confirm:'Diese Kür mit allen Versionen in den Papierkorb verschieben?',yes:'Verschieben',cancel:'Abbrechen',
  trash:'Papierkorb',restore:'Wiederherstellen',versions:'Versionen',favorite:'Favorit',empty:'Noch keine Kür gespeichert.',
  error:'Meine Küren lassen sich nicht lesen. Die gespeicherten Daten bleiben erhalten.',
  failed:'Speichern fehlgeschlagen. Prüfe den freien Browserspeicher.',conflict:'Die Sammlung hat sich in einem anderen Tab geändert.',retry:'Sammlung neu laden',
  category:'Kategorie',choose:'Kategorie wählen',changed:'geändert',noVersion:'Noch keine Version',unsaved:'Diese Kür hat Änderungen ohne Version. Die gewählte Version ersetzt sie.',saveFirst:'Erst Version speichern',replace:'Änderungen verwerfen',blank:'Ohne Elemente',updated:'Letzte Version'
 },
 en:{
  version:'Version',latest:'Latest',versionOpen:'Open version',storage:'Your programs are saved in this browser.',title:'My programs',name:'Program name',base:'Program',copy:'Copy',create:'New program',confirmCreate:'Create',
  current:'Active',rename:'Rename',
  delete:'Move to trash',confirm:'Move this program and all versions to the trash?',yes:'Move',cancel:'Cancel',
  trash:'Trash',restore:'Restore',versions:'Versions',favorite:'Favorite',empty:'No programs saved.',
  error:'Cannot read the program library. The saved data is unchanged.',
  failed:'Save failed. Check the available browser storage.',conflict:'The library changed in another tab.',retry:'Reload library',
  category:'Category',choose:'Choose a category',changed:'changed',noVersion:'No version yet',unsaved:'This program has changes without a version. The selected version replaces them.',saveFirst:'Save version first',replace:'Discard changes',blank:'No elements',updated:'Latest version'
 },
 ru:{
  version:'Версия',latest:'Последняя',versionOpen:'Открыть версию',storage:'Ваши программы сохраняются в этом браузере.',title:'Мои программы',name:'Название программы',base:'Программа',copy:'Копия',create:'Новая программа',confirmCreate:'Создать',
  current:'Активна',rename:'Переименовать',
  delete:'В корзину',confirm:'Переместить программу со всеми версиями в корзину?',yes:'Переместить',cancel:'Отмена',
  trash:'Корзина',restore:'Восстановить',versions:'Версии',favorite:'Избранное',empty:'Нет сохранённых программ.',
  error:'Не удалось загрузить программы. Данные не изменены.',
  failed:'Не удалось сохранить. Проверьте свободное место в браузере.',conflict:'Список изменился в другой вкладке.',retry:'Обновить список',
  category:'Категория',choose:'Выберите категорию',changed:'изменена',noVersion:'Версий пока нет',unsaved:'В программе есть изменения без версии. Выбранная версия заменит их.',saveFirst:'Сначала сохранить версию',replace:'Отменить изменения',blank:'Нет элементов',updated:'Последняя версия'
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
const live=computed(()=>data.value.programs.filter(p=>p.deletedAt===null)
 .sort((a,b)=>Number(b.favorite)-Number(a.favorite)||Number(b.id===activeId.value)-Number(a.id===activeId.value)||currentState(b).at-currentState(a).at));
const selected=computed(()=>live.value.find(p=>p.id===selectedId.value));
const backButton=ref<HTMLButtonElement>();
const menus=ref<InstanceType<typeof ActionMenu>[]>([]);
function restoreMenu(){return menus.value.some(menu=>menu.restore());}
function focusMenu(id:string){document.getElementById('library-menu-'+id)?.focus();}
function showVersions(id:string){
 emit('versions',id);
 restoreVersions(id);
}
function restoreVersions(id?:string){
 const returning=!id&&props.visible?selected.value:undefined;
 selectedId.value=id;
 replacing.value=undefined;
 if(selected.value){
  nextTick(()=>{window.scrollTo(0,0);backButton.value?.focus();});
 }else if(returning)nextTick(()=>focusMenu(returning.id));
}
const savedCheck=useLibraryChecks(()=>{
 if(!props.visible||!props.workspace||error.value)return new Map();
 return new Map(live.value.filter(p=>p.id!==activeId.value||selectedId.value===p.id).map(p=>[p.id,(selectedId.value===p.id&&latest(p)||currentState(p)).workspace]));
});
const trash=computed(()=>data.value.programs.filter(p=>p.deletedAt!==null));
function hasChanges(program:SavedProgram){
 const version=latest(program);
 return !version||differs(displayPlan(program),version.workspace);
}
function versionState(program:SavedProgram){
 const count=program.versions.length;
 if(!count)return labels.value.noVersion;
 return labels.value.version+' '+count+(hasChanges(program)?', '+labels.value.changed:'');
}
const versionCount=computed(()=>current.value?.versions.length??0);
const activeState=computed(()=>current.value?versionState(current.value):'');
function write(mutate:(next:Library)=>void){
 if(!props.writable||!props.workspace||error.value)return false;
 try{
  if(localStorage.getItem(libraryKey)!==source){error.value='conflict';return false;}
  const next=source===null?emptyLibrary():parseLibrary(source);
  mutate(next);
  delete next.inheritedFrom;
  const raw=JSON.stringify(next);
  const checked=parseLibrary(raw);
  localStorage.setItem(libraryKey,raw);
  source=raw;
  data.value=checked;
  confirmId.value='';
  return true;
 }catch{error.value='failed';return false;}
}
function saveCurrent(){
 const w=props.workspace;
 return !!w&&!!activeId.value&&write(next=>saveVersion(next.programs.find(p=>p.id===next.activeId)!,w));
}
/** Earlier releases could keep a draft without a program. Give it a row in the list. */
function adoptDraft(){
 const w=props.workspace;
 if(w?.entries.length&&!activeId.value)write(next=>{next.activeId=createProgram(next,w,labels.value.base).id;});
}
/** Close the program without a change to its stored state. */
function release(){
 if(activeId.value)write(next=>{next.activeId=null;});
}
function copySuggestion(w:Workspace,label:string,automatic:string,saved:()=>void){
 requestName('copy',label,automatic,name=>{
  if(write(next=>createProgram(next,w,name||automatic)))saved();
 });
}
const sheet=ref<InstanceType<typeof BottomSheet>>();
const dialog=computed(()=>sheet.value?.dialog);
const field=ref<HTMLInputElement>();
type NameAction='rename'|'copy'|'create';
const action=ref<NameAction>(),origin=ref(''),category=ref('');
const actionLabel=computed(()=>action.value==='copy'?appText[props.locale].copy:action.value&&labels.value[action.value]);
const naming=computed(()=>!!action.value);
let submitName:((name:string)=>void)|undefined;
let accepted=false;
let suspended:{kind:NameAction;source:string|null;draft:string;submit:(name:string)=>void}|undefined;
function draftState(){return JSON.stringify(props.workspace);}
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
 category.value='';
 submitName=submit;
 accepted=false;
 emit('naming');
 await showNaming();
}
async function showNaming(){
 suspended=undefined;
 await nextTick();
 dialog.value?.showModal();
 if(action.value==='create')dialog.value?.querySelector('select')?.focus();
 else field.value?.select();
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
  const open=next.programs.find(p=>p.id===next.activeId);
  if(open)keepDraft(open,draft);
  next.activeId=select(next);
 }),()=>data.value===library&&draftState()===before);
}
function copyProgram(program?:SavedProgram){
 const w=program?displayPlan(program):props.workspace;
 if(!w)return;
 const target=snapshot({...w,locale:props.locale});
 const sourceName=program?.name||activeName.value;
 const automatic=[sourceName,labels.value.copy].filter(Boolean).join(' · ');
 requestName('copy',sourceName,automatic,name=>{
  switchProgram(target,next=>createProgram(next,target,name||automatic).id);
 });
}
/** Copy the open program into another category and open the copy. The original stays the same. */
function copyToCategory(profile:Profile){
 const w=props.workspace;
 if(!w)return;
 const target=snapshot({...w,context:profile.context});
 switchProgram(target,next=>createProgram(next,target,[activeName.value,props.categoryLabel(profile)].filter(Boolean).join(' · ')).id);
}
/** The first free name: Program, Program 2, Program 3. */
function freeName(){
 const base=labels.value.base,used=new Set(data.value?.programs.map(p=>p.name));
 for(let i=1;;i++){
  const name=i===1?base:base+' '+i;
  if(!used.has(name))return name;
 }
}
function newProgram(){
 const automatic=freeName();
 requestName('create','',automatic,name=>{
  const w=props.workspace,profile=props.profiles.find(p=>p.context.profile===category.value);
  if(!w||!profile)return;
  const fresh=snapshot({...w,context:profile.context,entries:[],complete:false});
  switchProgram(fresh,next=>createProgram(next,fresh,name||automatic).id);
 });
}
// The index of the version that would replace changes without a version.
const replacing=ref<number>();
async function requestVersion(program:SavedProgram,index:number){
 if(!hasChanges(program))return openVersion(program,program.versions[index]!.workspace);
 replacing.value=index;
 await nextTick();
 document.getElementById('keep-changes')?.focus();
}
function saveAndOpen(program:SavedProgram,index:number){
 const w=displayPlan(program),target=program.versions[index]!.workspace;
 if(change(program,item=>saveVersion(item,w)))openVersion(program,target);
}
async function cancelReplacement(){
 const index=replacing.value;
 replacing.value=undefined;
 await nextTick();
 document.getElementById('open-version-'+index)?.focus();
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
function requestRename(program=current.value){
 if(program)requestName('rename','',program.name,name=>{if(name)change(program,item=>item.name=name);});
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
  return null;
 });
}
function formatDate(at:number){
 return new Date(at).toLocaleString(props.locale,{dateStyle:'medium',timeStyle:'short'});
}
function displayPlan(program:SavedProgram){
 return program.id===activeId.value&&props.workspace?props.workspace:currentState(program).workspace;
}
function contextName(w:Workspace){
 const profile=props.profiles.find(p=>p.context.profile===w.context.profile);
 return profile?props.categoryLabel(profile):w.context.profile;
}
function codes(w:Workspace){return w.entries.map(e=>e.code).join(' · ')||labels.value.blank;}
// A category control above saved versions would change the open draft instead.
const readingVersions=computed(()=>!!selected.value);
// Without a writable workspace, only the open program stays accessible.
const blocked=computed(()=>!props.writable||!props.workspace);
defineExpose({restoreMenu,restoreVersions,showVersions,versionCount,readingVersions,activeId,activeName,activeState,adoptDraft,release,saveCurrent,copyToCategory,requestRename,copySuggestion,copyProgram,naming,finishNaming,restoreNaming,error,problem});
</script>

<template>
 <div class="library">
  <h2>{{selected?labels.versions+' · '+selected.name:labels.title}}</h2>
  <p class="meta">{{labels.storage}}</p>
  <div v-if="error" role="alert">{{labels[error]}} <button @click="load">{{labels.retry}}</button></div>
  <div v-else>
   <section v-if="selected">
    <button ref="backButton" class="return" @click="emit('back')"><ActionIcon name="back"/>{{appText[locale].backToLibrary}}</button>
    <ol>
     <li v-for="(v,i) in [...selected.versions].reverse()" :key="selected.versions.length-i">
      <strong>{{labels.version}} {{selected.versions.length-i}}{{i?'':' · '+labels.latest}}</strong>
      <time class="meta" :datetime="new Date(v.at).toISOString()">{{formatDate(v.at)}}</time>
      <span>{{contextName(v.workspace)}}</span>
      <code>{{codes(v.workspace)}}</code>
      <LibraryAssessment v-if="!i" :locale="locale" :check="savedCheck(selected.id)"/>
      <div v-if="replacing===selected.versions.length-1-i" class="row" role="group" :aria-label="labels.unsaved">
       <strong>{{labels.unsaved}}</strong>
       <button id="keep-changes" :disabled="blocked" data-testid="keep-changes" @click="saveAndOpen(selected,replacing)">{{labels.saveFirst}}</button>
       <button class="danger" :disabled="blocked" data-testid="discard-changes" @click="openVersion(selected,v.workspace)">{{labels.replace}}</button>
       <button @click="cancelReplacement">{{labels.cancel}}</button>
      </div>
      <button v-else :id="'open-version-'+(selected.versions.length-1-i)" :disabled="blocked" data-testid="library-version" :aria-label="labels.versionOpen+' · '+(selected.versions.length-i)" @click="requestVersion(selected,selected.versions.length-1-i)">{{labels.versionOpen}}</button>
     </li>
    </ol>
   </section>
   <div v-show="!selected">
    <button :disabled="blocked" class="primary create" data-testid="library-new" @click="newProgram">{{labels.create}}</button>
   <p v-if="!live.length">{{labels.empty}}</p>
   <article v-for="p in live" :key="p.id" data-testid="library-program" :class="{active:p.id===activeId}">
    <div class="row program-heading">
     <span class="icon-action">
      <button :disabled="blocked" class="star" :aria-pressed="p.favorite" :aria-label="labels.favorite+' · '+p.name" @click="toggleFavorite(p,$event)">
       <ActionIcon name="star"/>
      </button>
      <span role="tooltip">{{labels.favorite}}</span>
     </span>
     <button class="open" :disabled="blocked&&p.id!==activeId" data-testid="library-open" :aria-current="p.id===activeId?'true':undefined" @click="p.id===activeId?emit('resume'):openVersion(p,currentState(p).workspace)">
      <strong>{{p.name}}</strong>
      <span>{{contextName(displayPlan(p))}}</span>
      <span><template v-if="p.id===activeId"><b class="current">{{labels.current}}</b> · </template><span data-testid="version-state">{{versionState(p)}}</span></span>
      <LibraryAssessment :locale="locale" :check="p.id===activeId?draftCheck:savedCheck(p.id)"/>
      <code>{{codes(displayPlan(p))}}</code>
      <span v-if="latest(p)" class="meta">{{labels.updated}} · <time :datetime="new Date(latest(p)!.at).toISOString()">{{formatDate(latest(p)!.at)}}</time></span>
     </button>
     <ActionMenu ref="menus" :disabled="blocked" :id="'library-menu-'+p.id" data-testid="library-menu" :name="'library-'+p.id" :locale="locale" :program="p.name" v-slot="{close}">
      <button v-if="p.versions.length" data-testid="library-versions" @click="close(()=>showVersions(p.id))"><ActionIcon name="library"/>{{labels.versions}} ({{p.versions.length}})</button>
      <button data-testid="library-rename" @click="close(()=>requestRename(p))"><ActionIcon name="rename"/>{{labels.rename}}</button>
      <button :data-testid="p.id===activeId?'library-variant':'library-duplicate'" @click="close(()=>copyProgram(p.id===activeId?undefined:p))"><ActionIcon name="copy"/>{{appText[locale].copy}}</button>
      <button class="danger" data-testid="library-delete" @click="close(()=>confirmRemoval(p.id))"><ActionIcon name="trash"/>{{labels.delete}}</button>
     </ActionMenu>
    </div>
    <div v-if="confirmId===p.id" class="row">
     <strong>{{p.name}} · {{labels.confirm}}</strong>
     <button ref="cancelButton" class="cancel" @click="cancelRemoval">{{labels.cancel}}</button>
     <button class="danger" :disabled="blocked" data-testid="library-confirm" @click="remove(p)">{{labels.yes}}</button>
    </div>
   </article>
   <details v-if="trash.length" class="trash">
    <summary>{{labels.trash}} ({{trash.length}})</summary>
    <div class="row" v-for="p in trash" :key="p.id"><strong>{{p.name}}</strong><button :disabled="blocked" data-testid="library-restore" @click="change(p,item=>item.deletedAt=null)">{{labels.restore}}</button></div>
   </details>
   </div>
  </div>
   <article v-if="workspace && error">
    <button class="open" data-testid="library-draft" aria-current="true" @click="emit('resume')">
     <strong>{{activeName||labels.base}}</strong>
     <span class="current">{{labels.current}}</span>
     <span>{{contextName(workspace)}}</span>
     <LibraryAssessment :locale="locale" :check="draftCheck"/>
     <code>{{codes(workspace)}}</code>
    </button>
   </article>
 </div>
 <Teleport to="body">
  <BottomSheet v-if="naming" ref="sheet" class="naming" :title="actionLabel??''" :locale="locale" @close="closeNaming()">
   <form @submit.prevent="closeNaming(true)">
    <p v-if="origin">{{origin}}</p>
    <label v-if="action==='create'">{{labels.category}}
     <select v-model="category" data-testid="new-category" required>
      <option value="" disabled>{{labels.choose}}</option>
      <option v-for="p in profiles" :key="p.context.profile" :value="p.context.profile">{{categoryLabel(p)}}</option>
     </select>
    </label>
    <label>{{labels.name}}<input ref="field" v-model="title" maxlength="100"></label>
    <div class="row">
     <button class="primary" :disabled="action==='rename'&&!title.trim()||action==='create'&&!category">{{action==='create'?labels.confirmCreate:actionLabel}}</button>
     <button type="button" @click="closeNaming()">{{labels.cancel}}</button>
    </div>
   </form>
  </BottomSheet>
 </Teleport>
</template>

<style scoped>
.naming p{background:#e2f5ef;padding:8px}
.naming :is(input,select){display:block;width:100%;margin:4px 0 16px}

.library{overflow-wrap:anywhere;max-width:900px;margin-inline:auto}
.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.row span,.row strong{flex:1 1 10rem}
:is(input,select){font:inherit;max-width:100%;min-height:44px;background:white;border:1px solid var(--border);border-radius:6px;padding:8px}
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
