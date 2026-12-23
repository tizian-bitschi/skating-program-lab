<script setup lang="ts">
import ActionIcon from './ActionIcon.vue';
import {computed,nextTick,onMounted,onUnmounted,ref,watch,watchEffect} from 'vue';
import type {Locale} from './i18n';
import {appText} from './app-text';
import StepTracing from './StepTracing.vue';
import {edges as startEdges,loadPractice,savePractice,type Practice} from './step-storage';
import {compactWidth,glideBefore,kinds,pitch,tracingWidth,withChangeFoot,type Mark,type Step,type Pattern} from './step-tracing';

const props=defineProps<{locale:Locale,compact:boolean}>();
const copy={
 de:{
  codes:{ThreeTurn:'3',Bracket:'Gd',Rocker:'W',Counter:'Gw',Loop:'Schl',Twizzle:'Tw',Mohawk:'Mo',Choctaw:'Cho',ChangeFoot:'Ums'},
  details:'Eine freie Folge hat keine festen Positionen. Auf derselben Seite endest du auf der Startkante. Beim Seitenwechsel ändert sich nur der Fuß. Die Wiederholung ist gespiegelt. Beim Umsetzen trittst du am Ende auf den anderen Fuß und behältst die Richtung. Das zählt nicht als Schritt.',
  help:'Hilfe',close:'Schließen',settings:'Einstellungen',end:'Ende',zoom:'Nur Spurenbild',both:'Spur und Schritte',cancel:'Abbrechen',replace:'Neue Folge erzeugen',minus:'Länge verringern',plus:'Länge erhöhen',read:'Lies von unten nach oben. Über der Karte wählst du den ersten Durchgang oder die Wiederholung.',
  tracing:'Spurenbild',download:'SVG speichern',pass:'Erster Durchgang',note:'Schematische Spur mit Einlaufkante und Schrittkürzel.',
  lobe:'Bogen',axis:'Linie',
  types:'Schrittarten',type:'Spurmuster',serpentine:'S-Muster',free:'Frei',
  glide:'Gleiten',guide:'Auf jedem Halbkreis machst du einen Schritt oder gleitest auf derselben Kante. Gleiten zählt nicht als Schritt. An der Linie wechselst du mit Wende, Gegenwende oder Choctaw den Bogen.',
  combined:'Startkante und Schritte',start:'Startkante',length:'Schritte am Stück',side:'Wiederholung',same:'Gleiche Seite',alternate:'Seitenwechsel',
  off:'Aus',allowed:'Erlaubt',required:'Pflicht',hint:'Pflichtschritte kommen mindestens einmal vor. Alle Schritte dürfen sich wiederholen.',
  create:'Folge erzeugen',earlier:'Vorherige Folge',edit:'Einstellungen ändern',next:'Nächste Folge',swipe:'Wische nach links oder wähle „Nächste Folge“ für ein neues Muster.',select:'Wähle „Nächste Folge“ für ein neues Muster.',only:'Mit diesen Einstellungen gibt es nur diese Folge.',position:'Folge {n} von {total}',more:'Weitere Aktionen',share:'Teilen',copied:'Link kopiert',copy:'Kopiere diesen Link:',openCode:'Code öffnen',open:'Öffnen',code:'Zu diesem Code gibt es keine Folge. Prüfe den Code.',noneShort:'Keine passende Folge',possible:{one:'mögliche Folge',other:'mögliche Folgen'},
  legend:'Kantenlegende',list:'Schritte',entry:'Einlaufkante',exit:'Auslaufkante',roles:'Einlauf → Auslauf',
  first:'Start',again:'Wiederholung',empty:'Wähle mindestens einen Schritt aus.',none:'Keine passende Folge. Ändere die Länge, die Pflichtschritte oder die Seite.',
  error:'Die Verbindung zum Dienst ist fehlgeschlagen. Versuche es erneut.',
  key:'L/R = links/rechts · F/B = vorwärts/rückwärts · O/I = außen/innen',
  names:{ThreeTurn:'Dreier',Bracket:'Gegendreier',Rocker:'Wende',Counter:'Gegenwende',Loop:'Schlinge',Twizzle:'Twizzle',Mohawk:'Mohawk',Choctaw:'Choctaw',ChangeFoot:'Umsetzen'} satisfies Record<Mark,string>
 },
 en:{
  codes:{ThreeTurn:'3',Bracket:'Br',Rocker:'Rk',Counter:'Ctr',Loop:'Loop',Twizzle:'Tw',Mohawk:'Mo',Choctaw:'Cho',ChangeFoot:'CoF'},
  details:'A free pattern has no fixed positions. On the same side, finish on the starting edge. To alternate sides, change only the foot. The repeat is a mirror image. For a change of foot, step onto the other foot at the end and keep the direction. It does not count as a step.',
  help:'Help',close:'Close',settings:'Settings',end:'Finish',zoom:'Tracing only',both:'Tracing and steps',cancel:'Cancel',replace:'Generate new pattern',minus:'Decrease length',plus:'Increase length',read:'Read from bottom to top. Select the first pass or the repeat above the card.',
  tracing:'Step tracing',download:'Download SVG',pass:'First pass',note:'Schematic tracing with entry edges and step codes.',
  lobe:'Lobe',axis:'Axis',
  types:'Step types',type:'Pattern type',serpentine:'S pattern',free:'Free pattern',
  glide:'Glide',guide:'On each lobe, do one step or glide on the same edge. A glide does not count as a step. At the axis, use a Rocker, Counter or Choctaw.',
  combined:'Starting edge and length',start:'Starting edge',length:'Length',side:'Repeat on',same:'Same side',alternate:'Alternate sides',
  off:'Off',allowed:'Allowed',required:'Required',hint:'Each required step occurs at least once. Any step can occur more than once.',
  create:'Generate pattern',earlier:'Previous pattern',edit:'Change settings',next:'Next pattern',swipe:'Swipe left or select “Next pattern” for a new pattern.',select:'Select “Next pattern” for a new pattern.',only:'This is the only pattern for these settings.',position:'Pattern {n} of {total}',more:'More actions',share:'Share',copied:'Link copied',copy:'Copy this link:',openCode:'Open a code',open:'Open',code:'No pattern has this code. Check the code.',noneShort:'No pattern fits',possible:{one:'possible pattern',other:'possible patterns'},
  legend:'Edge legend',list:'Steps',entry:'Entry edge',exit:'Exit edge',roles:'Entry → exit',
  first:'Start',again:'Repeat',empty:'Select at least one step.',none:'No pattern fits. Change the length, required steps or side.',
  error:'Cannot reach the service. Try again.',
  key:'L/R = left/right · F/B = forward/backward · O/I = outside/inside',
  names:{ThreeTurn:'Three Turn',Bracket:'Bracket',Rocker:'Rocker',Counter:'Counter',Loop:'Loop',Twizzle:'Twizzle',Mohawk:'Mohawk',Choctaw:'Choctaw',ChangeFoot:'Change of foot'} satisfies Record<Mark,string>
 },
 ru:{
  codes:{ThreeTurn:'3',Bracket:'Ск',Rocker:'Кр',Counter:'Вкр',Loop:'Пт',Twizzle:'Тв',Mohawk:'Мо',Choctaw:'Чо',ChangeFoot:'См'},
  details:'В свободном рисунке нет заданных позиций. На той же стороне проход заканчивается на начальном ребре. При смене стороны меняется только нога. Повтор зеркальный. При смене ноги в конце встаньте на другую ногу и сохраните направление. Это не считается шагом.',
  help:'Справка',close:'Закрыть',settings:'Настройки',end:'Финиш',zoom:'Только рисунок',both:'Рисунок и шаги',cancel:'Отмена',replace:'Создать новую связку',minus:'Уменьшить длину',plus:'Увеличить длину',read:'Читайте снизу вверх. Над карточкой выберите первый проход или повтор.',
  tracing:'Рисунок следа',download:'Скачать SVG',pass:'Первый проход',note:'Схема следа с указанием входного ребра и обозначения шага.',
  lobe:'Дуга',axis:'Ось',
  types:'Типы шагов',type:'Рисунок',serpentine:'По змейке',free:'Свободный',
  glide:'Скольжение',guide:'На каждой дуге выполните один шаг или скользите на том же ребре. Скольжение не считается шагом. На оси выполните крюк, выкрюк или чоктау.',
  combined:'Ребро и длина',start:'Начальное ребро',length:'Число шагов',side:'Повтор',same:'Та же сторона',alternate:'Смена стороны',
  off:'Выкл.',allowed:'Можно',required:'Обязательно',hint:'Каждый обязательный шаг встречается хотя бы один раз. Шаги могут повторяться.',
  create:'Составить связку',earlier:'Предыдущая связка',edit:'Изменить настройки',next:'Следующая связка',swipe:'Смахните влево или выберите «Следующая связка».',select:'Выберите «Следующая связка» для нового рисунка.',only:'Для этих настроек есть только одна связка.',position:'Связка {n} из {total}',more:'Другие действия',share:'Поделиться',copied:'Ссылка скопирована',copy:'Скопируйте ссылку:',openCode:'Открыть код',open:'Открыть',code:'Связки с таким кодом нет. Проверьте код.',noneShort:'Нет подходящей связки',possible:{one:'возможная связка',few:'возможные связки',other:'возможных связок'},
  legend:'Обозначения рёбер',list:'Шаги',entry:'Ребро входа',exit:'Ребро выхода',roles:'Вход → выход',
  first:'Старт',again:'Повтор',empty:'Выберите хотя бы один шаг.',none:'Нет подходящей связки. Измените длину, обязательные шаги или сторону.',
  error:'Нет связи с сервером. Повторите попытку.',
  key:'L/R = левая/правая · F/B = вперёд/назад · O/I = наружу/внутрь',
  names:{ThreeTurn:'Тройка',Bracket:'Скобка',Rocker:'Крюк',Counter:'Выкрюк',Loop:'Петля',Twizzle:'Твизл',Mohawk:'Моухок',Choctaw:'Чоктау',ChangeFoot:'Смена ноги'} satisfies Record<Mark,string>
 }
};
const t=computed(()=>copy[props.locale]);
const touch=matchMedia('(any-pointer:coarse)');
const canSwipe=ref(touch.matches);
const updateInput=()=>canSwipe.value=touch.matches;
touch.addEventListener('change',updateInput);
onUnmounted(()=>touch.removeEventListener('change',updateInput));
const nextHint=computed(()=>canSwipe.value?t.value.swipe:t.value.select);
const modes=ref(kinds.map(()=>'allowed'));
const changeFoot=ref('allowed');
const allowed=computed(()=>kinds.filter((_,i)=>modes.value[i]!=='off'));
const start=ref('LFO'),length=ref(4),side=ref('alternate');
const layout=ref<'serpentine'|'free'>('serpentine');
const serpentine=computed(()=>layout.value==='serpentine');
const maximum=16;
const minimum=computed(()=>serpentine.value?2:1);
const validLength=computed(()=>Number.isInteger(length.value)&&length.value>=minimum.value&&length.value<=maximum);
watch(layout,()=>{if(!validLength.value)length.value=4;});
// Long numbers do not fit on a phone.
function format(count:number,compactDisplay:'long'|'short'='long'){
 return new Intl.NumberFormat(props.locale,count<1e6?{}:{notation:'compact',compactDisplay,maximumFractionDigits:0}).format(count);
}
const diagram=ref<InstanceType<typeof StepTracing>>();
const repeat=ref(false);
const pattern=ref<Pattern>(),busy=ref(false),problem=ref<'none'|'error'|'code'>();
const help=ref<HTMLDialogElement>();
function openHelp(event:MouseEvent){
 (event.currentTarget as HTMLButtonElement).focus({preventScroll:true});
 history.pushState({...history.state,help:true},'');
 help.value?.showModal();
}
let finishAfterHelp=false;
function syncView(){
 if(history.state?.help)help.value?.showModal();
 else help.value?.close();
 if(previous.value&&!history.state?.editing)restore();
 if(finishAfterHelp&&!history.state?.help){
  finishAfterHelp=false;
  if(history.state?.practice&&history.state.editing){
   history.back();
   focusAction();
  }
 }
 const shared=history.state?.code;
 if(shared){
  history.replaceState({practice:true},'');
  void openCode(shared);
 }
}
function dismissHelp(){
 if(history.state?.help)history.back();
}
onMounted(()=>{
 const saved=loadPractice();
 if(saved){
  // The list of patterns starts again after a reload.
  if(saved.pattern)saved.pattern.number=1;
  apply(saved);
 }
 // A reload keeps the settings open. Cancel then returns to the stored pattern.
 if(pattern.value&&history.state?.editing)startEditing();
 syncView();
 window.addEventListener('popstate',syncView);
});
onUnmounted(()=>{
 request?.abort();
 window.removeEventListener('popstate',syncView);
});
const stage=ref<HTMLElement>();
const clip=ref<HTMLElement>();
const size=ref({width:tracingWidth,height:440});
const expanded=ref(false);
const tools=ref<HTMLElement>(),legend=ref<HTMLElement>();
function useTool(action:()=>void){
 tools.value?.hidePopover();
 action();
}
const conditions=computed(()=>({start:start.value,length:length.value,alternate:side.value==='alternate',serpentine:serpentine.value,
 changeFoot:side.value==='alternate'?changeFoot.value:'off',
 allowed:allowed.value,required:kinds.filter((_,i)=>modes.value[i]==='required')}));
const possible=ref<number>();
const possibleText=computed(()=>{
 const count=possible.value;
 if(count===undefined)return '';
 if(!count)return t.value.noneShort;
 const forms:Partial<Record<Intl.LDMLPluralRule,string>>&{other:string}=t.value.possible;
 const form=count<1e6?new Intl.PluralRules(props.locale).select(count):'other';
 return format(count)+' '+(forms[form]??forms.other);
});
watch(()=>!pattern.value&&validLength.value&&allowed.value.length?JSON.stringify(conditions.value):'',async(body,_,onCleanup)=>{
 possible.value=undefined;
 if(!body)return;
 const controller=new AbortController();
 onCleanup(()=>controller.abort());
 try{
  const response=await fetch('/api/v1/step-patterns/count',{signal:controller.signal,method:'POST',headers:{'Content-Type':'application/json'},body});
  const count=response.ok?(await response.json()).count:undefined;
  if(!controller.signal.aborted)possible.value=count;
 }catch{/* The number is optional. Generate reports a service failure. */}
},{immediate:true});
const position=computed(()=>{
 const p=pattern.value;
 return p?.count&&p.number?t.value.position.replace('{n}',format(p.number)).replace('{total}',format(p.count,'short')):'';
});
function snapshot():Practice{
 return {pattern:pattern.value,layout:layout.value,start:start.value,length:length.value,side:side.value,modes:[...modes.value],changeFoot:changeFoot.value};
}
function apply(saved:Practice){
 layout.value=saved.layout;
 start.value=saved.start;
 length.value=saved.length;
 side.value=saved.side;
 modes.value=[...saved.modes];
 changeFoot.value=saved.changeFoot;
 pattern.value=saved.pattern;
}
const previous=ref<Practice>();
const earlier=ref<Practice[]>([]);
const only=computed(()=>pattern.value?.count===1);
// Unfinished changes to the settings must not replace the stored pattern.
watch([modes,changeFoot,start,length,side,layout,pattern],()=>{
 if(!previous.value&&validLength.value)savePractice(snapshot());
},{deep:true});
function showEarlier(){
 const last=earlier.value.pop();
 if(!last)return;
 apply(last);
 repeat.value=false;
 problem.value=undefined;
 clip.value?.scrollTo(0,0);
 if(!earlier.value.length)void nextTick(focusAction);
}
const editButton=ref<HTMLButtonElement>(),mainAction=ref<HTMLButtonElement>(),settings=ref<HTMLFormElement>();
// The browser cannot focus a disabled button.
function focusAction(){(only.value?editButton.value:mainAction.value)?.focus();}
let request:AbortController|undefined;
// The patterns already shown for one set of settings, with the last one at the end.
let shown:{settings:string,patterns:Step[][],number:number}={settings:'',patterns:[],number:0};
const same=(a:Step[],b:Step[])=>a.join()===b.join();
function startEditing(){
 previous.value=snapshot();
 pattern.value=undefined;
 problem.value=undefined;
}
function edit(){
 if(!pattern.value)return;
 history.pushState({practice:true,editing:true},'');
 startEditing();
 void nextTick(()=>settings.value?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus());
}
function cancel(){history.back();}
function restore(){
 request?.abort();
 const saved=previous.value;
 if(!saved)return;
 apply(saved);
 previous.value=undefined;
 problem.value=undefined;
 void nextTick(()=>editButton.value?.focus());
}
watchEffect(onCleanup=>{
 if(!stage.value)return;
 const observer=new ResizeObserver(([entry])=>{
  const {width,height}=entry.contentRect;
  if(width&&height)size.value={width,height};
 });
 observer.observe(stage.value);
 onCleanup(()=>observer.disconnect());
});
// The change of foot has a row in the tracing and the table, but it is not a step.
const drawn=computed(()=>pattern.value&&withChangeFoot(pattern.value));
const rows=computed(()=>{
 const p=drawn.value;
 if(!p)return [];
 return p.steps.flatMap((step,i)=>{
  const row={step,i,glide:false};
  return glideBefore(p,i)?[{...row,glide:true},row]:[row];
 });
});
const edges=computed(()=>repeat.value?drawn.value?.repeat:drawn.value?.states);
// Glides hold an edge between steps and do not count.
const passSummary=computed(()=>{
 if(!pattern.value||!edges.value)return '';
 const count=pattern.value.steps.length;
 const form=new Intl.PluralRules(props.locale).select(count);
 const noun={
  de:form==='one'?'Schritt':'Schritte',
  en:form==='one'?'step':'steps',
  ru:form==='one'?'шаг':form==='few'?'шага':'шагов'
 }[props.locale];
 return `${count} ${noun} · ${edges.value[0]} → ${edges.value.at(-1)}`;
});
const fit=computed(()=>{
 const {width,height}=size.value;
 const count=rows.value.length+2;
 // Scale both dimensions by the same factor to keep the arcs circular.
 const available=(height-4)/count;
 // Tall rows can put the placement below the edges to leave more room for the blade.
 const stacked=props.compact&&available>=57&&width>=296;
 const desktopTrackPercent=55;
 const maxUnit=props.compact
  ?Math.max(width*0.44,width-(stacked?146:178))*pitch/compactWidth
  :(width-2)*desktopTrackPercent/100*pitch/tracingWidth;
 // Keep every glide in the same row as its lobe. Scroll from the start
 // when the available height cannot accommodate readable labels.
 const unit=Math.max(props.compact?32:48,Math.min(maxUnit,available));
 return {
  stacked,dense:unit<50,
  style:{'--track':props.compact?unit*compactWidth/pitch+'px':desktopTrackPercent+'%','--card':unit*count+'px','--full':count*50+'px'}
 };
});
// Dense phone rows and the desktop columns show the exit edge only.
const showsEntry=computed(()=>props.compact&&!fit.value.dense);
async function generate(animation?:Animation){
 if(!validLength.value||!allowed.value.length)return;
 const settings=conditions.value;
 const key=JSON.stringify(settings);
 const current=(pattern.value??previous.value?.pattern)?.steps;
 const seen=shown.settings===key?shown.patterns:[];
 // A pattern for other settings counts only for the next draw.
 const edited=(!!previous.value||!pattern.value?.count)&&shown.settings!==key;
 const exclude=current?[...seen.filter(steps=>!same(steps,current)),current]:seen;
 await load(async signal=>{
  await animation?.finished;
  return fetch('/api/v1/step-patterns',{signal,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...settings,exclude})});
 },result=>{
  // A pattern that was already shown starts a new round.
  const restart=edited||exclude.some(steps=>same(steps,result.steps));
  const round=restart?[]:exclude;
  const before=shown.settings===key?shown.number:round.length;
  const number=restart||before>=result.count!?1:before+1;
  // shortcut: remember 200 patterns, increase this if short practice sets become larger.
  shown={settings:key,patterns:[...round,result.steps].slice(-200),number};
  return {...result,number};
 });
}
const code=ref('');
/** Open the pattern for a code or a shared link. The permitted steps stay the same. */
async function openCode(text:string){
 const value=text.trim().replace(/^.*#steps=/,'');
 if(!value)return;
 await load(signal=>fetch('/api/v1/step-patterns/'+encodeURIComponent(value),{signal}),result=>{
  layout.value=result.placements?'serpentine':'free';
  start.value=result.states[0]!;
  length.value=result.steps.length;
  side.value=result.repeat[0]===result.states[0]?'same':'alternate';
  code.value='';
  return result;
 });
}
const notice=ref('');
let noticeTimer:ReturnType<typeof setTimeout>;
onUnmounted(()=>clearTimeout(noticeTimer));
async function share(){
 const url=location.origin+location.pathname+'#steps='+pattern.value!.code;
 if(props.compact&&navigator.share){
  // The skater can close the share dialog.
  try{await navigator.share({title:appText[props.locale].steps,url});return;}
  catch(error){if((error as Error).name==='AbortError')return;}
 }
 clearTimeout(noticeTimer);
 try{
  await navigator.clipboard.writeText(url);
  notice.value=t.value.copied;
  noticeTimer=setTimeout(()=>notice.value='',3500);
 }catch{notice.value=t.value.copy+' '+url;}
}
/** Send a request. Replace the pattern only if the request is successful. */
async function load(send:(signal:AbortSignal)=>Promise<Response>,accept:(result:Pattern)=>Pattern){
 if(busy.value)return;
 const controller=new AbortController();
 request=controller;
 busy.value=true;
 problem.value=undefined;
 notice.value='';
 try{
  const response=await send(controller.signal);
  const result=await response.json();
  if(controller.signal.aborted)return;
  if(response.ok){
   if(previous.value&&history.state?.practice&&history.state.editing){
    if(history.state.help)finishAfterHelp=true;
    else history.back();
   }
   repeat.value=false;
   const last=previous.value??snapshot();
   const next=accept(result);
   if(last.pattern&&!(last.start===start.value&&last.side===side.value&&last.layout===layout.value&&same(last.pattern.steps,result.steps)))earlier.value.push(last);
   previous.value=undefined;
   pattern.value=next;
   clip.value?.scrollTo(0,0);
   if(document.querySelector('#panel-steps[aria-current]'))window.scrollTo(0,0);
  }else problem.value=result.code==='noPattern'?'none':result.code==='invalidCode'?'code':'error';
 }catch{if(!controller.signal.aborted)problem.value='error';}
 finally{
  request=undefined;
  busy.value=false;
  const view=clip.value,height=view?.clientHeight,top=view?.scrollTop;
  if(!controller.signal.aborted)void nextTick(()=>{
   focusAction();
   // An error message makes the card shorter. Keep the same steps at the top.
   if(problem.value&&view&&height&&top)view.scrollTop=top+view.clientHeight-height;
  });
 }
}

const card=ref<HTMLElement>();
function showNext(){
 if(only.value)return;
 if(!card.value||matchMedia('(prefers-reduced-motion: reduce)').matches)return void generate();
 void generate(card.value.animate([{transform:card.value.style.transform},{transform:'translateX(-110%)'}],140));
}
const offset=ref(0);
let drag:{id:number,x:number,y:number}|undefined;
function begin(e:PointerEvent){
 if(!e.isPrimary||e.button!==0||busy.value||only.value)return;
 (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY};
}
function move(e:PointerEvent){
 if(drag?.id===e.pointerId)offset.value=Math.min(0,e.clientX-drag.x);
}
function finish(e:PointerEvent){
 if(drag?.id!==e.pointerId)return;
 const distance=e.clientX-drag.x;
 if(e.type==='pointerup'&&-distance>Math.max(58,Math.abs(e.clientY-drag.y)))showNext();
 drag=undefined;
 offset.value=0;
}
</script>

<template>
 <Teleport defer to="#practice-heading" :disabled="!compact">
  <div class="practice-title">
   <h1>{{appText[locale].steps}}</h1>
   <button class="tool" :aria-label="t.help" @click="openHelp">?</button>
  </div>
 </Teleport>
 <p v-if="compact&&!pattern&&(problem||!allowed.length)" role="alert">{{problem?t[problem]:t.empty}}</p>
 <dialog @close="dismissHelp" ref="help" :aria-label="t.help">
  <h2 autofocus tabindex="-1">{{appText[locale].steps}}</h2>
  <p>{{t.read}}</p>
  <p>{{t.key}}</p>
  <p>{{([...kinds,'ChangeFoot'] as const).map(step=>t.codes[step]+' = '+t.names[step]).join(' · ')}}</p>
  <p>{{t.guide}}</p>
  <p>{{t.details}}</p>
  <p>{{t.hint}}</p>
  <p>{{nextHint}}</p>
  <button class="main-action" @click="help?.close()"><ActionIcon name="close"/>{{t.close}}</button>
 </dialog>
 <div class="practice" :aria-busy="busy">
  <form ref="settings" v-if="!pattern" id="pattern-settings" @submit.prevent="generate()" @change="problem=undefined">
   <fieldset :disabled="busy">
    <div class="settings">
     <div role="group" :aria-label="t.type">{{t.type}}
      <div class="pair"><button v-for="mode in (['serpentine','free'] as const)" :key="mode" type="button" :aria-pressed="layout===mode" @click="layout=mode;problem=undefined">{{t[mode]}}</button></div>
     </div>
     <span class="combined">{{t.combined}}</span>
     <label><span>{{t.start}}</span><select v-model="start" :aria-label="t.start"><option v-for="s in startEdges" :key="s">{{s}}</option></select></label>
     <div class="length"><label for="practice-length">{{t.length}} ({{minimum}}–{{maximum}})</label>
      <div class="pair">
       <button type="button" :aria-label="t.minus" :disabled="!validLength||length<=minimum" @click="length--;problem=undefined">−</button><span role="tooltip">{{t.minus}}</span>
       <input id="practice-length" type="number" inputmode="numeric" required :min="minimum" :max="maximum" v-model="length" :aria-invalid="!validLength">
       <button type="button" :aria-label="t.plus" :disabled="!validLength||length>=maximum" @click="length++;problem=undefined">+</button><span role="tooltip">{{t.plus}}</span>
      </div>
     </div>
     <div role="group" :aria-label="t.side">{{t.side}}
      <div class="pair"><button v-for="option in (['same','alternate'] as const)" :key="option" type="button" :aria-pressed="side===option" @click="side=option;problem=undefined">{{t[option]}}</button></div>
     </div>
    </div>
    <p v-if="!compact">{{t.key}}</p>
    <p v-if="serpentine&&!compact" class="guide">{{t.guide}}</p>
    <div class="types"><h2>{{t.types}}</h2><output :class="{none:possible===0}">{{possibleText}}</output></div>
    <div class="choices">
     <div v-for="(kind,i) in kinds" :key="kind" role="group" :aria-label="t.names[kind]">
      {{t.names[kind]}}
      <div class="segments">
       <button v-for="state in (['off','allowed','required'] as const)" :key="state"
        type="button" :aria-pressed="modes[i]===state" @click="modes[i]=state;problem=undefined">{{t[state]}}</button>
      </div>
     </div>
     <div v-if="side==='alternate'" role="group" :aria-label="t.names.ChangeFoot">
      {{t.names.ChangeFoot}}
      <div class="segments">
       <button v-for="state in (['off','allowed','required'] as const)" :key="state"
        type="button" :aria-pressed="changeFoot===state" @click="changeFoot=state;problem=undefined">{{t[state]}}</button>
      </div>
     </div>
    </div>
    <p v-if="!compact">{{allowed.length?t.hint:t.empty}}</p>
    <div class="open-code">
     <label for="pattern-code">{{t.openCode}}</label>
     <input id="pattern-code" v-model="code" placeholder="SA-LFO-81" autocomplete="off" autocapitalize="characters" spellcheck="false" @keydown.enter.prevent="openCode(code)">
     <button type="button" :disabled="!code.trim()" @click="openCode(code)">{{t.open}}</button>
    </div>
   </fieldset>
  </form>
  <div v-else class="deck">
   <div v-if="compact" class="pattern-bar">
    <p class="position" role="status">{{position||pattern.code}}</p>
    <button ref="editButton" :disabled="busy" :aria-label="t.edit" @click="edit">{{t.settings}}</button>
    <button class="tool" data-testid="pattern-tools" :aria-label="t.more" popovertarget="pattern-tools"><ActionIcon name="more"/></button>
   </div>
   <div v-if="compact" id="pattern-tools" ref="tools" popover>
    <button v-if="pattern.code" @click="useTool(share)"><ActionIcon name="share"/>{{t.share}} <span class="code">{{pattern.code}}</span></button>
    <button @click="useTool(()=>expanded=!expanded)"><ActionIcon :name="expanded?'program':'steps'"/>{{expanded?t.both:t.zoom}}</button>
    <button @click="useTool(()=>legend?.showPopover())"><ActionIcon name="info"/>{{t.legend}}</button>
    <button @click="useTool(()=>diagram?.download())"><ActionIcon name="download"/>{{t.download}}</button>
   </div>
   <div class="trace-tools">
    <h2 v-if="!compact">{{t.tracing}} <span class="pass-summary">{{passSummary}}</span></h2>
    <div v-if="side==='alternate'" class="passes">
     <button :aria-pressed="!repeat" @click="repeat=false">{{t.pass}}</button>
     <button :aria-pressed="repeat" @click="repeat=true">{{t.again}}</button>
    </div>
    <template v-if="!compact">
     <button class="tool" :aria-label="t.legend" popovertarget="edge-legend"><ActionIcon name="info"/></button>
     <button @click="diagram?.download()">{{t.download}}</button>
     <button v-if="pattern.code" @click="share">{{t.share}}</button>
    </template>
   </div>
   <div id="edge-legend" ref="legend" popover>
    <p>{{t.tracing}}: <b>{{t.entry}}</b></p>
    <p>{{t.list}}: <b><template v-if="showsEntry">{{t.entry}} → </template>{{t.exit}}</b></p>
    <p v-for="part in t.key.split(' · ')" :key="part">{{part}}</p>
   </div>
   <div class="edge-roles" :class="{single:side!=='alternate'}" :style="fit.style">
    <strong v-if="compact" class="pass-summary">{{passSummary}}</strong>
    <span v-else>{{t.entry}}</span>
    <span>{{compact&&expanded?t.entry:showsEntry?t.roles:t.exit}}</span>
   </div>
   <div ref="stage" class="stage">
   <div ref="clip" class="clip" tabindex="0" aria-live="polite"
     @pointerdown="begin" @pointermove="move" @pointerup="finish" @pointercancel="finish" @lostpointercapture="finish">
    <article ref="card" :class="{stacked:fit.stacked,dense:fit.dense,expanded:compact&&expanded}"
     :style="[fit.style,{transform:'translateX('+offset+'px) rotate('+offset/35+'deg)'}]">
     <StepTracing ref="diagram" :pattern="drawn!" :repeat="repeat" :title="t.tracing" :codes="t.codes" :names="t.names" :compact="compact&&!expanded"/>
     <div v-if="compact&&edges" class="mobile-table">
      <div class="boundary">{{t.first}} <b>{{edges[0]}}</b></div>
      <div v-for="{step,i,glide} in rows" :key="i+'-'+glide" class="row" :class="{glide}">
       <div class="step-name">
        <small v-if="!glide">{{step==='ChangeFoot'?'':i+1}}</small>{{glide?t.glide:t.names[step]}}
        <span class="edge-pair"><template v-if="!fit.dense||glide">{{edges[i]}}<template v-if="!glide"> → </template></template><template v-if="!glide">{{edges[i+1]}}</template></span>
        <strong v-if="drawn?.placements&&!glide" class="placement">{{t[drawn.placements[i]]}}</strong>
       </div>
      </div>
      <div class="boundary">{{t.end}} <b>{{edges.at(-1)}}</b></div>
     </div>
     <div v-else-if="drawn" class="passes-table">
     <div class="row heading"><span>{{t.first}}</span><b>{{side==='alternate'?'1 · ':''}}{{drawn.states[0]}}</b><b v-if="side==='alternate'">2 · {{drawn.repeat[0]}}</b></div>
     <template v-for="(step,i) in drawn.steps" :key="i">
     <div v-if="glideBefore(drawn,i)" class="row glide">
      <span>{{t.glide}}</span>
      <b>{{drawn.states[i]}}</b><b v-if="side==='alternate'">{{drawn.repeat[i]}}</b>
     </div>
     <div class="row">
      <span class="step-name"><small>{{step==='ChangeFoot'?'':i+1}}</small>{{t.names[step]}}
       <strong v-if="drawn.placements" class="placement">{{t[drawn.placements[i]]}}</strong>
      </span>
      <b>{{drawn.states[i+1]}}</b><b v-if="side==='alternate'">{{drawn.repeat[i+1]}}</b>
     </div>
     </template>
     <div class="row finish"><span>{{t.end}}</span><b>{{drawn.states.at(-1)}}</b><b v-if="side==='alternate'">{{drawn.repeat.at(-1)}}</b></div>
     </div>
    </article>
   </div>
   </div>
   <p v-if="!compact&&!only">{{nextHint}}</p>
   <p v-if="!compact">{{t.note}} {{t.key}}</p>
  </div>
  <p v-if="!compact&&pattern" class="position" role="status">{{position||pattern.code}}</p>
  <p v-if="notice" class="notice" role="status">{{notice}}</p>
  <p v-if="only" id="only-pattern" class="only">{{t.only}}</p>
  <div class="actions">
   <template v-if="pattern">
    <button v-if="!compact" ref="editButton" :disabled="busy" @click="edit">{{t.edit}}</button>
    <button class="earlier" data-testid="earlier-pattern" :disabled="busy||!earlier.length" :aria-label="t.earlier" @click="showEarlier"><ActionIcon name="previous"/></button>
    <button ref="mainAction" class="main-action" :disabled="busy||only" :aria-describedby="only?'only-pattern':undefined" @click="showNext">{{t.next}}</button>
   </template>
   <template v-else>
    <button v-if="previous" type="button" @click="cancel">{{t.cancel}}</button>
    <button ref="mainAction" form="pattern-settings" class="main-action" :disabled="busy||!allowed.length||!validLength">{{previous?t.replace:t.create}}</button>
   </template>
  </div>
  <p v-if="problem&&(!compact||pattern)" role="alert">{{t[problem]}}</p>
 </div>
</template>

<style scoped>
.practice{max-width:760px;--pass:21%;--repeat:30%;--single:32%}
.practice:has(form){max-width:100%}
fieldset{border:0;padding:0;margin:0;min-width:0}
.settings,.choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 24px}
.settings{grid-template-columns:1.5fr 1fr 1fr 1.6fr;gap:12px}
.settings label{align-content:end}
.guide{background:var(--ice);color:var(--ink);border-left:3px solid var(--accent);padding:10px 12px}
label{font-weight:600;display:grid;gap:6px;align-items:center}
select{font-weight:400;width:100%;min-width:0}
p,small{color:var(--muted)}
p{font-size:.92rem;margin:14px 0}
[role=alert]{color:#a32222;font-weight:600}
.trace-tools,.passes{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.trace-tools{margin-bottom:12px}
.trace-tools h2{margin:0 auto 0 0;font-size:1.12rem}
.passes{margin-right:12px}
.passes [aria-pressed=true]{background:var(--ink);color:white}
article,.edge-roles{display:grid;grid-template-columns:var(--track) minmax(0,1fr);align-items:center}
.edge-roles{color:var(--muted);font-size:14px;font-weight:600;line-height:1.3}
.pass-summary{color:var(--ink);white-space:nowrap}
h2 .pass-summary{display:block;font-size:.875rem;line-height:1.4;letter-spacing:0;color:var(--muted)}
.edge-roles>span:first-child{text-align:center}
.edge-roles span:last-child:not(:first-child){justify-self:end;text-align:center;white-space:nowrap}
#pattern-tools{inset:auto 0 0;margin:0 auto;width:min(100%,480px);border:0;border-radius:16px 16px 0 0;padding:12px 12px max(12px,env(safe-area-inset-bottom));color:var(--ink)}
#pattern-tools::backdrop{background:#122c3e99}
#pattern-tools button{display:flex;align-items:center;gap:14px;width:100%;min-height:52px;border:0;padding:4px 10px;text-align:left}
#pattern-tools button+button{border-top:1px solid var(--line);border-radius:0}
#pattern-tools .code{margin-left:auto;color:var(--muted);font-size:14px;overflow-wrap:anywhere}
.notice{position:fixed;inset:auto 12px 84px;z-index:3;margin:0 auto;width:fit-content;max-width:min(92vw,480px);padding:10px 16px;border-radius:8px;background:#122c3e;color:white;font-weight:600;overflow-wrap:anywhere;user-select:text}
.open-code{display:grid;grid-template-columns:auto minmax(0,220px) auto;justify-content:start;align-items:center;gap:8px;margin-top:12px}
.open-code input{min-width:0;min-height:44px;padding:4px 8px;font-size:16px}
#edge-legend{inset:0;margin:auto;width:max-content;max-width:min(92vw,360px);border:1px solid var(--border);border-radius:12px;padding:12px 16px;color:var(--ink);box-shadow:0 6px 24px #122c3e44}
#edge-legend p{margin:4px 0;color:inherit}
article svg{width:100%;height:auto;display:block;margin:auto}
.passes-table{display:flex;flex-direction:column-reverse;justify-content:flex-start;align-self:stretch;border-left:1px solid var(--line)}
.passes-table .row{min-height:0;flex:1}
.clip{display:flex;flex-direction:column-reverse;overflow-y:auto;overflow-x:hidden;scroll-padding-block:1rem;min-height:0;background:var(--ice);border-radius:12px;touch-action:pan-y pinch-zoom;user-select:none;cursor:grab}
article{flex:none;margin-block:auto;background:white;border:1px solid var(--border);border-radius:12px;overflow:hidden}
.clip:active{cursor:grabbing}
.row{display:grid;grid-template-columns:minmax(0,1fr) var(--pass) var(--repeat);align-items:center;min-height:54px;font-size:1.15rem;border-top:1px solid var(--line)}
.row:not(:has(b+b)){grid-template-columns:1fr var(--single)}
.row span{padding-left:12px;font-weight:600}
.step-name{display:grid;grid-template-columns:1.35rem 1fr;align-items:baseline;overflow-wrap:anywhere}
.placement{grid-column:2;font-size:.85rem;color:var(--muted);font-weight:500}
small{display:inline-block;width:2em;font-size:.8rem}
.row b{text-align:center;letter-spacing:.04em}
.row b+b{color:var(--accent)}
.heading{background:var(--ink);color:white;border:0;align-items:center}
.heading b+b{color:#8df3d7}
.row:last-child{background:var(--ice)}
.row.glide{background:#f3f7f8;color:var(--muted);font-size:.92rem}
.glide span{padding-left:calc(12px + 1.35rem);overflow-wrap:anywhere}
.actions{display:flex;gap:8px;flex-wrap:wrap}
.tool{position:relative;width:44px;height:44px;padding:0;display:grid;place-items:center}
.tool::after{display:none;content:attr(aria-label);position:absolute;right:0;bottom:100%;z-index:2;background:#122c3e;color:white;font-size:14px;padding:5px 8px;border-radius:4px;width:max-content;pointer-events:none}
.tool:focus-visible::after{display:block}
@media(hover:hover){.tool:hover::after{display:block}}
@media(min-width:1100px){
 .edge-roles span:last-child:not(:first-child){width:calc(var(--pass) + var(--repeat))}
 .edge-roles.single span:last-child{width:var(--single)}
 .practice-title{display:flex;align-items:center;justify-content:space-between}
 dialog{width:min(92vw,480px)}
 .practice:has(.deck) .main-action{order:-1}
 .practice:has(.deck){width:100%;flex:1;min-height:0;display:flex;flex-direction:column}
 .deck{display:flex;flex-direction:column;min-height:0;flex:1}
 .stage{flex:1;min-height:0;display:grid;grid-template-rows:minmax(0,1fr)}
 article{height:calc(var(--card) + 2px)}
 article svg,.passes-table{height:var(--card)}
 .dense .passes-table .row{font-size:.95rem;line-height:1.05}
 .dense .step-name{grid-template-columns:1.3rem 1fr auto;align-items:center}
 .dense .placement{grid-column:3}
}
@media(min-width:1100px) and (max-height:820px){
 .deck>p{display:none}
 .actions{margin-top:12px}
 form p,[role=alert]{margin-block:6px;padding-block:6px}
 .practice-title h1{margin-bottom:8px}
}
@media(max-width:1099px){
 .practice,.practice-title{width:100%;max-width:640px;margin-inline:auto}
 .practice-title,.pattern-bar,.trace-tools,.boundary{display:flex;align-items:center;justify-content:space-between}
 .practice-title h1{font-size:1.2rem;margin:0}
 .practice,.deck,.stage{display:flex;flex-direction:column;min-height:0;flex:1}
 .deck,.practice{gap:8px}
 .tool{flex:none;font-size:1.2rem;border-color:var(--line)}
 .practice-title .tool::after{top:100%;bottom:auto}
 .edge-roles{display:flex;justify-content:space-between;gap:8px;min-height:18px}
 .pattern-bar{gap:8px}
 .pattern-bar .position{flex:1;padding:0;color:var(--ink);font-weight:600}
 .pattern-bar button:not(.tool){min-height:44px;padding:4px 14px}
 .trace-tools{margin:0}
 .trace-tools:empty{display:none}
 .passes{flex:1;margin:0}
 .passes{flex-wrap:nowrap;gap:0}
 .passes button{flex:1;padding:5px;font-size:1rem;white-space:nowrap}
 .passes button:first-child{border-radius:8px 0 0 8px}
 .passes button:last-child{border-radius:0 8px 8px 0}
 .clip{background:white;flex:1}
 article{height:calc(var(--card) + 2px);border-color:var(--line);margin-top:0}
 article svg{height:var(--card);max-width:none}
 article :deep(.annotation){display:none}
 .mobile-table{min-width:0;border-left:1px solid var(--line);align-self:start}
 .mobile-table .row,.boundary{flex:1;min-height:0;padding:0 clamp(6px,2vw,14px);border-color:var(--line)}
 .boundary{background:var(--ink);color:white;font-weight:600}
 .boundary:last-child{background:var(--ice);color:var(--accent)}
 .mobile-table .row{display:flex;align-items:center;container-type:inline-size}
 .step-name{width:100%;font-size:clamp(15px,10.5cqw,21px);line-height:1.2;grid-template-columns:1.3rem 1fr auto;row-gap:4px}
 .step-name small{grid-row:1/3;align-self:center;font-weight:700;color:var(--accent)}
 .glide .step-name{padding-left:1.3rem;display:flex;justify-content:space-between;align-items:center;font-size:.95rem}
 .row .edge-pair{grid-column:2;grid-row:2;padding:0;font-size:clamp(12px,7cqw,16px);color:var(--muted);white-space:nowrap}
 .step-name .placement{grid-column:3;grid-row:2;font-size:clamp(11px,6.5cqw,14px);color:var(--accent)}
 .stacked .step-name{grid-template-columns:1.3rem 1fr;row-gap:1px}
 .stacked .glide .step-name{padding-left:0;flex-wrap:wrap}
 .stacked .step-name .placement{grid-column:2;grid-row:3}
 .stacked .step-name small{grid-row:1/4}
 .mobile-table{display:flex;flex-direction:column-reverse;height:var(--card)}
 article.expanded{display:block;height:100%;min-height:var(--full)}
 article.expanded svg{height:100%;width:100%}
 article.expanded :deep(.annotation){display:inline}
 article.expanded .mobile-table{display:none}
 .dense .boundary{line-height:1.15}
 .dense .step-name{display:flex;align-items:center;gap:6px;line-height:1.15;font-size:clamp(13px,8cqw,17px)}
 .dense .step-name small{width:1.3em;flex:none}
 .dense .edge-pair{margin-left:auto;font-size:14px}
 .dense .row:not(.glide) .edge-pair::before{content:'→ ';content:'→ '/''}
 .dense .placement{display:none}
 .dense .glide .step-name{font-size:13px;font-weight:400}
 .actions{flex-wrap:nowrap}
 .actions button{flex:1;min-width:0;padding:6px 2px;font-size:clamp(14px,4vw,16px);line-height:1.15;min-height:48px;overflow-wrap:anywhere}
 .actions .main-action{flex:1.15}
 .actions .earlier{flex:0 0 48px}
 form{min-height:0;flex:1;overflow:auto;scroll-padding:5px}
 .settings label{grid-template-columns:1fr;gap:3px;padding:0;border:0;font-size:.9rem;line-height:1.15;min-width:0}
 select{font-size:16px;min-height:44px;padding:5px 6px}
 form p,.position,.only,[role=alert]{margin:0;font-size:14px;padding:5px}
 dialog{border:0;border-radius:16px;padding:20px;width:min(92vw,400px);color:var(--ink)}
 dialog::backdrop{background:#122c3e99}
 dialog button{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:16px}
}
/* In landscape, the card uses the full height and the controls are beside it. */
@media(max-height:500px) and (min-width:560px) and (max-width:1099px){
 .practice:has(.deck){display:grid;grid-template-columns:minmax(0,1fr) min(288px,48vw);grid-template-rows:auto auto auto 1fr auto;gap:4px 16px;max-width:none}
 .deck{display:contents}
 .stage{grid-area:1/1/-1/2}
 .pattern-bar,.edge-roles,.trace-tools,.practice:has(.deck) .actions,.practice:has(.deck)>:is([role=alert],.only){grid-column:2}
 .edge-roles{flex-wrap:wrap;font-size:12px}
 .practice:has(.deck)>:is([role=alert],.only){align-self:start}
 .practice:has(.deck)>:is([role=alert],.only){font-size:13px;line-height:1.3;padding:2px}
 .pattern-bar .position{font-size:13px;line-height:1.2}
 .pattern-bar button:not(.tool){padding-inline:6px;font-size:14px}
 .practice:has(.deck) .actions{grid-row:5}
 .practice:has(.deck) .actions button{padding-inline:4px;font-size:14px;overflow-wrap:normal}
 .passes button{padding-inline:2px;font-size:14px}
}
@media(min-height:740px) and (max-width:1099px){
 .actions button,.tool,.passes button{min-height:52px}
 .tool{width:52px}
 .pattern-bar button:not(.tool){min-height:52px}
 .settings label{font-size:1rem}
}
@media(max-width:360px){
 .edge-roles{font-size:12px;letter-spacing:-.02em}
 .passes button{padding-inline:2px;font-size:14px}
}
@media(max-height:700px) and (max-width:1099px){
 .practice,.deck{gap:5px}
 .settings label{gap:1px;font-size:13px}
 .actions button{min-height:44px}
}
.settings>div{display:grid;align-content:end;gap:4px;font-weight:600}
.pair{display:flex;gap:3px}
.pair button,.pair input{flex:1;min-width:0;min-height:44px;padding:3px;text-align:center;white-space:normal;font-size:1rem}
.pair input{appearance:textfield}
.pair input::-webkit-inner-spin-button{appearance:none}
.pair input[aria-invalid=true]{border-color:#a32222}
.pair button[aria-label]{flex:none;width:44px}
.length{position:relative;margin-top:26px;grid-template-columns:minmax(0,1fr)}
.length [role=tooltip]{display:none;position:absolute;bottom:calc(100% + 4px);right:0;width:max-content;background:#122c3e;color:white;font-size:14px;padding:2px 6px;border-radius:4px;pointer-events:none}
.length button:focus-visible+[role=tooltip]{display:block}
@media(hover:hover){.length button:hover+[role=tooltip]{display:block}}
.length:has(button:hover) button:not(:hover)+[role=tooltip]{display:none}

.actions{position:sticky;bottom:0;background:white;padding-block:4px}

.combined{display:none}
.types{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:12px 0 0}
.types output{color:var(--muted);font-size:14px;font-weight:600;text-align:right}
.types .none{color:#a32222}
fieldset h2{font-size:18px;margin:0}
.choices{row-gap:0}
.choices [role=group]{display:grid;grid-template-columns:35% 65%;align-items:center;border-bottom:1px solid var(--line);padding:4px 0;overflow-wrap:anywhere}
.segments,.settings [role=group] .pair{display:flex;gap:0;border-radius:8px;padding:2px;background:#edf3f5}
.segments button,.settings [role=group] button{flex:1;min-width:44px;min-height:44px;border:0;border-radius:6px;background:transparent;color:var(--ink);font-size:14px;padding:2px;white-space:normal;overflow-wrap:anywhere;box-shadow:none}
.segments button[aria-pressed=true],.settings button[aria-pressed=true]{background:#006956;color:white;font-weight:700}
.segments button:focus-visible,.settings button:focus-visible{outline:2px solid #122c3e;outline-offset:1px}
@media(max-width:1099px){
 .choices{grid-template-columns:1fr;font-size:15px}
 .settings{gap:0;align-items:center;grid-template-columns:35% minmax(0,1fr) max(40%,140px)}
 .settings [role=group]{grid-column:1/-1;grid-template-columns:35% 65%;align-items:center;gap:0;padding:4px 0;border-bottom:1px solid var(--line);font-size:15px;font-weight:400}
 :global([data-panel=steps] #area-steps:has(form)){padding:4px 18px 12px}
 .practice-title{max-width:none;color:white}
 .practice-title h1{font-size:16px;color:inherit}
 .practice-title .tool{width:44px;min-height:44px;background:transparent;color:inherit;border:0;font-size:14px}
 .practice-title .tool::before{content:"";position:absolute;width:18px;height:18px;border:1px solid currentColor;border-radius:50%}
 .practice:has(form) .actions button{min-height:50px}
 .combined{display:block;font-size:15px;padding-right:24px}
 .settings>label{padding-right:4px}
 .settings [role=group]:first-child{padding-bottom:7px}
 .open-code{padding-bottom:8px;grid-template-columns:35% minmax(0,1fr) auto;font-size:15px}
 .open-code label{font-weight:400}
 .types{position:sticky;top:0;z-index:1;background:white;padding-bottom:5px}
 form{scroll-padding-top:40px}
 .choices:lang(ru) .segments{display:grid;grid-template-columns:24% 29% 47%}
 .settings>label span,.length label{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
 .settings select{min-height:44px;font-weight:700}
 .settings .length{margin:6px 0 6px 8px}
 .length .pair{gap:0}
 .length input{border:0;font-weight:700}
 .settings [role=group]:last-child{border-top:1px solid var(--line)}
}
@media(max-width:374px){
 .choices [role=group],.settings [role=group]{grid-template-columns:1fr;gap:3px}
 :global([data-panel=steps] #area-steps:has(form)){padding-inline:10px}
 .settings{grid-template-columns:1fr 1fr}
 .combined{grid-column:1/-1}
}
</style>
