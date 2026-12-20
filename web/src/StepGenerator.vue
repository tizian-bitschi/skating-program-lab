<script setup lang="ts">
import ActionIcon from './ActionIcon.vue';
import {computed,ref,watch,watchEffect} from 'vue';
import type {Locale} from './i18n';
import {appText} from './app-text';
import StepTracing from './StepTracing.vue';
import TrainingNote from './TrainingNote.vue';
import type {Exercise} from './training-note';
import {glideBefore,kinds,type Step,type Pattern} from './step-tracing';

const props=defineProps<{locale:Locale,compact:boolean,active:boolean,programId:string|null,programName:string,canSave:boolean}>();
defineEmits<{firstVersion:[]}>();
const copy={
 de:{
  help:'Hilfe',close:'Schließen',settings:'Einstellungen',end:'Ende',zoom:'Nur Spurenbild',both:'Spur und Schritte',cancel:'Zur Folge',read:'Lies von unten nach oben. 1 und 2 wechseln zwischen den Durchgängen.',
  tracing:'Spurenbild',download:'SVG speichern',pass:'Erster Durchgang',note:'Schematische Spur mit Einlaufkante und Schrittkürzel.',
  lobe:'Bogen',axis:'Linie',
  type:'Spurmuster',serpentine:'S-Muster',free:'Freie Folge',
  glide:'Gleiten',guide:'Auf jedem Halbkreis machst du einen Schritt oder gleitest auf derselben Kante. Gleiten zählt nicht als Schritt. An der Linie wechselst du mit Wende, Gegenwende oder Choctaw den Bogen.',
  start:'Startkante',length:'Schritte am Stück',side:'Wiederholung',same:'Gleiche Seite',alternate:'Seitenwechsel',
  off:'Aus',allowed:'Erlaubt',required:'Pflicht',hint:'Pflichtschritte kommen mindestens einmal vor. Alle Schritte dürfen sich wiederholen.',
  create:'Folge erzeugen',edit:'Einstellungen ändern',next:'Nächste Folge',swipe:'Wische nach links oder rechts für die nächste Folge.',
  first:'Start',again:'Wiederholung',empty:'Wähle mindestens einen Schritt aus.',none:'Keine passende Folge. Ändere die Länge, die Pflichtschritte oder die Seite.',
  error:'Die Verbindung zum Dienst ist fehlgeschlagen. Versuche es erneut.',
  key:'L/R = links/rechts · F/B = vorwärts/rückwärts · O/I = außen/innen',
  names:{ThreeTurn:'Dreier',Bracket:'Gegendreier',Rocker:'Wende',Counter:'Gegenwende',Loop:'Schlinge',Twizzle:'Twizzle',Mohawk:'Mohawk',Choctaw:'Choctaw'} satisfies Record<Step,string>
 },
 en:{
  help:'Help',close:'Close',settings:'Settings',end:'Finish',zoom:'Tracing only',both:'Tracing and steps',cancel:'Back to pattern',read:'Read from bottom to top. Use 1 and 2 to switch passes.',
  tracing:'Step tracing',download:'Download SVG',pass:'First pass',note:'Schematic tracing with entry edges and step codes.',
  lobe:'Lobe',axis:'Axis',
  type:'Pattern type',serpentine:'S pattern',free:'Free pattern',
  glide:'Glide',guide:'On each lobe, do one step or glide on the same edge. A glide does not count as a step. At the axis, use a Rocker, Counter or Choctaw.',
  start:'Starting edge',length:'Length',side:'Repeat on',same:'Same side',alternate:'Alternate sides',
  off:'Off',allowed:'Allowed',required:'Required',hint:'Each required step occurs at least once. Any step can occur more than once.',
  create:'Generate pattern',edit:'Change settings',next:'Next pattern',swipe:'Swipe left or right for the next pattern.',
  first:'Start',again:'Repeat',empty:'Select at least one step.',none:'No pattern fits. Change the length, required steps or side.',
  error:'Cannot reach the service. Try again.',
  key:'L/R = left/right · F/B = forward/backward · O/I = outside/inside',
  names:{ThreeTurn:'Three Turn',Bracket:'Bracket',Rocker:'Rocker',Counter:'Counter',Loop:'Loop',Twizzle:'Twizzle',Mohawk:'Mohawk',Choctaw:'Choctaw'} satisfies Record<Step,string>
 },
 ru:{
  help:'Справка',close:'Закрыть',settings:'Настройки',end:'Финиш',zoom:'Только рисунок',both:'Рисунок и шаги',cancel:'К связке',read:'Читайте снизу вверх. Нажмите 1 или 2 для выбора прохода.',
  tracing:'Рисунок следа',download:'Скачать SVG',pass:'Первый проход',note:'Схема следа с указанием входного ребра и обозначения шага.',
  lobe:'Дуга',axis:'Ось',
  type:'Рисунок',serpentine:'По змейке',free:'Свободный',
  glide:'Скольжение',guide:'На каждой дуге выполните один шаг или скользите на том же ребре. Скольжение не считается шагом. На оси выполните крюк, выкрюк или чоктау.',
  start:'Начальное ребро',length:'Число шагов',side:'Повтор',same:'Та же сторона',alternate:'Смена стороны',
  off:'Выкл.',allowed:'Можно',required:'Обязательно',hint:'Каждый обязательный шаг встречается хотя бы один раз. Шаги могут повторяться.',
  create:'Составить связку',edit:'Изменить настройки',next:'Следующая связка',swipe:'Смахните влево или вправо для следующей связки.',
  first:'Старт',again:'Повтор',empty:'Выберите хотя бы один шаг.',none:'Нет подходящей связки. Измените длину, обязательные шаги или сторону.',
  error:'Нет связи с сервером. Повторите попытку.',
  key:'L/R = левая/правая · F/B = вперёд/назад · O/I = наружу/внутрь',
  names:{ThreeTurn:'Тройка',Bracket:'Скобка',Rocker:'Крюк',Counter:'Выкрюк',Loop:'Петля',Twizzle:'Твизл',Mohawk:'Моухок',Choctaw:'Чоктау'} satisfies Record<Step,string>
 }
};
const t=computed(()=>copy[props.locale]);
const modes=ref(kinds.map(()=>'allowed'));
const allowed=computed(()=>kinds.filter((_,i)=>modes.value[i]!=='off'));
const start=ref('LFO'),length=ref(4),side=ref('alternate');
const layout=ref<'serpentine'|'free'>('serpentine');
const serpentine=computed(()=>layout.value==='serpentine');
const lengths=computed(()=>Array.from({length:16},(_,i)=>i+1).slice(serpentine.value?1:0));
watch(layout,()=>{if(!lengths.value.includes(length.value))length.value=4;});
const diagram=ref<InstanceType<typeof StepTracing>>();
const repeat=ref(false);
const pattern=ref<Pattern>(),busy=ref(false),problem=ref<'none'|'error'>();
const help=ref<HTMLDialogElement>();
function openHelp(event:MouseEvent){
 (event.currentTarget as HTMLButtonElement).focus({preventScroll:true});
 help.value?.showModal();
}
const stage=ref<HTMLElement>();
const size=ref({width:340,height:440});
const expanded=ref(false);
const previous=ref<{
 pattern:Pattern,layout:'serpentine'|'free',start:string,length:number,side:string,modes:string[]
}>();
function restore({pattern:saved,modes:selection}:Exercise){
 layout.value=saved.placements?'serpentine':'free';
 start.value=saved.states[0];
 length.value=saved.steps.length;
 side.value=saved.states[0]===saved.repeat[0]?'same':'alternate';
 modes.value=[...selection];
 pattern.value=saved;
 previous.value=problem.value=undefined;
 repeat.value=expanded.value=false;
}
function edit(){
 if(!pattern.value)return;
 previous.value={pattern:pattern.value,layout:layout.value,start:start.value,length:length.value,side:side.value,modes:[...modes.value]};
 pattern.value=undefined;
 problem.value=undefined;
}
function cancel(){
 const saved=previous.value;
 if(!saved)return;
 layout.value=saved.layout;
 start.value=saved.start;
 length.value=saved.length;
 side.value=saved.side;
 modes.value=saved.modes;
 pattern.value=saved.pattern;
 previous.value=undefined;
 problem.value=undefined;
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
const rows=computed(()=>{
 const p=pattern.value;
 if(!p)return [];
 return p.steps.flatMap((step,i)=>{
  const row={step,i,glide:false};
  return glideBefore(p,i)?[{...row,glide:true},row]:[row];
 });
});
const edges=computed(()=>repeat.value?pattern.value?.repeat:pattern.value?.states);
const fit=computed(()=>{
 const {width,height}=size.value;
 const count=rows.value.length+2;
 // Scale both dimensions by the same factor to keep the arcs circular.
 const maxUnit=props.compact?Math.min(92,Math.max(width*0.44,width-178)*58/152):58;
 const unit=Math.min(maxUnit,(height-4)/count);
 const tiny=unit<22;
 const rowCount=(pattern.value?.steps.length??0)+2;
 const split=tiny&&width>480&&height<rowCount*20;
 return {
  dense:unit<46,tiny,split,
  style:{'--track':unit*152/58+'px','--card':unit*count+'px','--column-rows':Math.ceil(rowCount/2)}
 };
});
async function generate(animation?:Animation){
 if(busy.value)return;
 busy.value=true;
 problem.value=undefined;
 try{
  await animation?.finished;
  const response=await fetch('/api/v1/step-patterns',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({start:start.value,length:length.value,alternate:side.value==='alternate',serpentine:serpentine.value,
    allowed:allowed.value,required:kinds.filter((_,i)=>modes.value[i]==='required')})
  });
  const result=await response.json();
  if(response.ok){
   repeat.value=false;
   previous.value=undefined;
   pattern.value=result;
   if(document.querySelector('#panel-steps[aria-current]'))window.scrollTo(0,0);
  }else problem.value=result.code==='noPattern'?'none':'error';
 }catch{problem.value='error';}
 finally{busy.value=false;}
}

const offset=ref(0);
let drag:{id:number,x:number,y:number}|undefined;
function begin(e:PointerEvent){
 if(!e.isPrimary||e.button!==0||busy.value)return;
 (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY};
}
function move(e:PointerEvent){
 if(drag?.id===e.pointerId)offset.value=e.clientX-drag.x;
}
function finish(e:PointerEvent){
 if(drag?.id!==e.pointerId)return;
 const distance=e.clientX-drag.x;
 if(e.type==='pointerup'&&Math.abs(distance)>Math.max(58,Math.abs(e.clientY-drag.y))){
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const card=(e.currentTarget as HTMLElement).querySelector('article')!;
   void generate(card.animate([{transform:card.style.transform},{transform:'translateX('+Math.sign(distance)*110+'%)'}],140));
  }else void generate();
 }
 drag=undefined;
 offset.value=0;
}
</script>

<template>
 <div v-if="!pattern" class="practice-title">
  <p v-if="compact&&(problem||!allowed.length)" role="alert">{{problem?t[problem]:t.empty}}</p>
  <h1 v-else>{{appText[locale].steps}}</h1>
  <button v-if="compact" class="tool" :aria-label="t.help" @click="openHelp">?</button>
 </div>
 <dialog v-if="compact" ref="help" :aria-label="t.help">
  <h2>{{appText[locale].steps}}</h2>
  <p>{{t.read}}</p>
  <p>{{t.key}}</p>
  <p v-if="serpentine">{{t.guide}}</p>
  <p>{{t.hint}}</p>
  <p>{{t.swipe}}</p>
  <slot/>
  <button class="main-action" @click="help?.close()"><ActionIcon name="close"/>{{t.close}}</button>
 </dialog>
 <div class="practice" :aria-busy="busy">
  <form v-if="!pattern" id="pattern-settings" @submit.prevent="generate()" @change="problem=undefined">
   <fieldset :disabled="busy">
    <div class="settings">
     <label>{{t.type}}<select v-model="layout"><option value="serpentine">{{t.serpentine}}</option><option value="free">{{t.free}}</option></select></label>
     <label>{{t.start}}<select v-model="start"><option v-for="s in ['LFO','LFI','LBO','LBI','RFO','RFI','RBO','RBI']" :key="s">{{s}}</option></select></label>
     <label>{{t.length}}<select v-model="length"><option v-for="n in lengths" :key="n" :value="n">{{n}}</option></select></label>
     <label>{{t.side}}<select v-model="side"><option value="same">{{t.same}}</option><option value="alternate">{{t.alternate}}</option></select></label>
    </div>
    <p v-if="!compact">{{t.key}}</p>
    <p v-if="serpentine&&!compact" class="guide">{{t.guide}}</p>
    <div class="choices">
     <label v-for="(kind,i) in kinds" :key="kind">{{t.names[kind]}}
      <select v-model="modes[i]" :class="modes[i]" :aria-label="t.names[kind]">
       <option value="off">{{t.off}}</option><option value="allowed">{{t.allowed}}</option><option value="required">{{t.required}}</option>
      </select>
     </label>
    </div>
    <p v-if="!compact">{{allowed.length?t.hint:t.empty}}</p>
   </fieldset>
  </form>
  <div v-else class="deck">
   <div class="trace-tools">
    <h2 v-if="!compact">{{t.tracing}}</h2>
    <div v-if="side==='alternate'" class="passes">
     <button :aria-label="t.pass" :aria-pressed="!repeat" @click="repeat=false">{{compact?'1 · '+pattern.states[0]:t.pass}}</button>
     <button :aria-label="t.again" :aria-pressed="repeat" @click="repeat=true">{{compact?'2 · '+pattern.repeat[0]:t.again}}</button>
    </div>
    <strong v-else-if="compact">{{t.first}} · {{pattern.states[0]}}</strong>
    <button v-if="compact" class="tool" :aria-label="expanded?t.both:t.zoom" @click="expanded=!expanded">
     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path :d="expanded?'M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6':'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6'"/>
     </svg>
    </button>
    <button v-if="compact" class="tool" :aria-label="t.help" @click="openHelp">?</button>
    <button :class="{tool:compact}" :aria-label="t.download" @click="diagram?.download()">
     <ActionIcon v-if="compact" name="download"/>
     <span v-else>{{t.download}}</span>
    </button>
   </div>
   <div ref="stage" class="stage">
   <div class="clip" aria-live="polite"
     @pointerdown="begin" @pointermove="move" @pointerup="finish" @pointercancel="finish" @lostpointercapture="finish">
    <article :class="{dense:fit.dense,tiny:fit.tiny,split:compact&&fit.split,expanded:compact&&expanded}"
     :style="[fit.style,{transform:'translateX('+offset+'px) rotate('+offset/35+'deg)'}]">
     <StepTracing ref="diagram" :pattern="pattern" :repeat="repeat" :title="t.tracing" :compact="compact&&!expanded"/>
     <div v-if="compact&&edges" class="mobile-table">
      <div class="boundary">{{t.first}} <b>{{edges[0]}}</b></div>
      <div v-for="{step,i,glide} in rows" :key="i+'-'+glide" class="row" :class="{glide}">
       <div class="step-name">
        <small v-if="!glide">{{i+1}}</small>{{glide?t.glide:t.names[step]}}
        <span class="edge-pair"><template v-if="!fit.dense||glide">{{edges[i]}}<template v-if="!glide"> → </template></template><template v-if="!glide">{{edges[i+1]}}</template></span>
        <strong v-if="pattern.placements&&!glide" class="placement">{{t[pattern.placements[i]]}}</strong>
       </div>
      </div>
      <div class="boundary">{{t.end}} <b>{{edges.at(-1)}}</b></div>
     </div>
     <div v-else class="passes-table">
     <div class="row heading"><span>{{t.first}}</span><b>{{side==='alternate'?'1 · ':''}}{{pattern.states[0]}}</b><b v-if="side==='alternate'">2 · {{pattern.repeat[0]}}</b></div>
     <template v-for="(step,i) in pattern.steps" :key="i">
     <div v-if="glideBefore(pattern,i)" class="row glide">
      <span>{{t.glide}}</span>
      <b>{{pattern.states[i]}}</b><b v-if="side==='alternate'">{{pattern.repeat[i]}}</b>
     </div>
     <div class="row">
      <span class="step-name"><small>{{i+1}}</small>{{t.names[step]}}
       <strong v-if="pattern.placements" class="placement">{{t[pattern.placements[i]]}}</strong>
      </span>
      <b>{{pattern.states[i+1]}}</b><b v-if="side==='alternate'">{{pattern.repeat[i+1]}}</b>
     </div>
     </template>
     <div class="row finish"><span>{{t.end}}</span><b>{{pattern.states.at(-1)}}</b><b v-if="side==='alternate'">{{pattern.repeat.at(-1)}}</b></div>
     </div>
    </article>
   </div>
   </div>
   <p v-if="!compact" class="swipe">{{t.swipe}}</p>
   <p v-if="!compact">{{t.note}} {{t.key}}</p>
  </div>
  <div class="actions">
   <template v-if="pattern">
    <button :disabled="busy" :aria-label="t.edit" @click="edit">{{compact?t.settings:t.edit}}</button>
    <button class="main-action" :disabled="busy" @click="generate()">{{t.next}}</button>
   </template>
   <template v-else>
    <button v-if="compact" type="button" class="short-help tool" :aria-label="t.help" @click="openHelp">?</button>
    <button v-if="previous" type="button" :disabled="busy" @click="cancel">{{t.cancel}}</button>
    <button form="pattern-settings" class="main-action" :disabled="busy||!allowed.length">{{t.create}}</button>
   </template>
   <TrainingNote v-if="active" :locale="locale" :program-id="programId" :program-name="programName"
    :can-save="canSave" :busy="busy" :exercise="pattern?{pattern,modes}:undefined" :close="t.close"
    @first-version="$emit('firstVersion')" @restore="restore"/>
  </div>
  <p v-if="problem&&(!compact||pattern)" role="alert">{{t[problem]}}</p>
 </div>
</template>

<style scoped>
.practice{max-width:760px}
fieldset{border:0;padding:0;margin:0;min-width:0}
.settings,.choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 24px}
.settings{grid-template-columns:1.2fr 1fr 1fr 1.35fr;gap:12px}
.settings label{align-content:end}
.guide{background:var(--ice);color:var(--ink);border-left:3px solid var(--accent);padding:10px 12px}
label{font-weight:600;display:grid;gap:6px;align-items:center}
select{font-weight:400;width:100%;min-width:0}
.choices label{grid-template-columns:1fr 54%;border-top:1px solid var(--line);padding-top:8px}
.required{color:var(--accent);background:var(--ice);font-weight:700}
.off,p,small{color:var(--muted)}
p{font-size:.92rem;margin:14px 0}
[role=alert]{color:#a32222;font-weight:600}
.trace-tools,.passes{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.trace-tools{margin-bottom:12px}
.trace-tools h2{margin:0 auto 0 0;font-size:1.12rem}
.passes{margin-right:12px}
.passes [aria-pressed=true]{background:var(--ink);color:white}
article{display:grid;grid-template-columns: minmax(280px,340px) minmax(0,1fr);align-items:center}
article svg{width:100%;height:auto;display:block;max-width:340px;margin:auto}
.passes-table{display:flex;flex-direction:column-reverse;justify-content:flex-start;align-self:stretch;border-left:1px solid var(--line)}
.passes-table .row{min-height:0;flex:1}
.clip{overflow:hidden;background:var(--ice);border-radius:12px;touch-action:pan-y pinch-zoom;user-select:none;cursor:grab}
article{background:white;border:1px solid var(--border);border-radius:12px;overflow:hidden}
.clip:active{cursor:grabbing}
.row{display:grid;grid-template-columns:minmax(0,1fr) 21% 30%;align-items:center;min-height:54px;font-size:1.15rem;border-top:1px solid var(--line)}
.row:not(:has(b+b)){grid-template-columns:1fr 32%}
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
@media(min-width:1100px){
 .practice:has(.deck) .main-action{order:-1}
 .practice:has(.deck){height:100%;display:flex;flex-direction:column}
 .deck{display:flex;flex-direction:column;min-height:0;flex:1}
 .stage{flex:1;min-height:0;display:grid;align-items:center}
 article{height:calc(var(--card) + 2px)}
 article svg,.passes-table{height:var(--card)}
 .dense .passes-table .row{font-size:.95rem;line-height:1.05}
 .dense .step-name{grid-template-columns:1.3rem 1fr auto;align-items:center}
 .dense .placement{grid-column:3}
 .tiny .glide{display:none}
}
@media(min-width:1100px) and (max-height:820px){
 .deck p{display:none}
 .actions{margin-top:12px}
 form p,[role=alert]{margin-block:6px;padding-block:6px}
 .choices{row-gap:3px}
 .choices label{padding-top:3px}
 .practice-title h1{margin-bottom:8px}
}
@media(max-width:1099px){
 .practice,.practice-title{width:100%;max-width:640px;margin-inline:auto}
 .practice-title,.trace-tools,.boundary{display:flex;align-items:center;justify-content:space-between}
 .practice-title h1{font-size:1.2rem;margin:0}
 .practice,.deck,.stage{display:flex;flex-direction:column;min-height:0;flex:1}
 .deck,.practice{gap:8px}
 .tool{position:relative;flex:none;width:44px;height:44px;padding:0;display:grid;place-items:center;font-size:1.2rem;border-color:var(--line)}
 .tool:is(:hover,:focus-visible)::after{content:attr(aria-label);position:absolute;right:0;bottom:100%;z-index:2;background:#122c3e;color:white;font-size:14px;padding:5px 8px;border-radius:4px;width:max-content;pointer-events:none}
 .practice-title .tool::after{top:100%;bottom:auto}
 .short-help::after{left:0;right:auto}
 .stage{order:-1}
 .trace-tools{margin:0;flex-wrap:nowrap;gap:6px}
 .trace-tools strong,.passes{flex:1;margin:0}
 .passes{flex-wrap:nowrap;gap:0}
 .passes button{flex:1;padding:5px;font-size:1rem;white-space:nowrap}
 .passes button:first-child{border-radius:8px 0 0 8px}
 .passes button:last-child{border-radius:0 8px 8px 0}
 .clip{background:white;flex:1;display:grid;grid-template-rows:minmax(0,1fr);align-items:center;min-height:0}
 article{grid-template-columns:var(--track) minmax(0,1fr);height:calc(var(--card) + 2px);border-color:var(--line)}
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
 .mobile-table{display:flex;flex-direction:column-reverse;height:var(--card)}
 article.expanded{display:block;height:100%}
 article.expanded svg{height:100%;width:100%}
 article.expanded :deep(.annotation){display:inline}
 article.expanded .mobile-table{display:none}
 .dense .boundary{line-height:1.15}
 .dense .step-name{display:flex;align-items:center;gap:6px;line-height:1.15;font-size:clamp(13px,8cqw,17px)}
 .dense .step-name small{width:1.3em;flex:none}
 .dense .edge-pair{margin-left:auto;font-size:14px}
 .dense .placement{display:none}
 .dense .glide .step-name{font-size:13px;font-weight:400}
 .tiny .glide{display:none}
 .tiny .step-name,.tiny .boundary,.tiny .edge-pair{font-size:13px}
 .split .mobile-table{flex-wrap:wrap}
 .split .mobile-table>*{flex:0 0 calc(100% / var(--column-rows) - .1px);width:50%}
 .actions{flex-wrap:nowrap}
 .actions button{flex:1;min-width:0;padding:6px 2px;font-size:clamp(14px,4vw,16px);line-height:1.15;min-height:48px;overflow-wrap:anywhere}
 .actions .main-action{flex:1.15}
 .actions .short-help{display:none;flex:none}
 form,fieldset{display:flex;flex-direction:column;min-height:0;flex:1}
 fieldset{gap:clamp(6px,2dvh,18px);justify-content:center}
 .settings,.choices{grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(4px,1.3dvh,12px) 10px}
 .choices{border-top:1px solid var(--line);padding-top:clamp(6px,2dvh,18px)}
 .settings label,.choices label{grid-template-columns:1fr;gap:3px;padding:0;border:0;font-size:.9rem;line-height:1.15;min-width:0}
 select{font-size:16px;min-height:44px;padding:5px 6px}
 .off{background:#f3f7f8;border-color:var(--line)}
 form p,[role=alert]{margin:0;font-size:14px;padding:5px}
 dialog{border:0;border-radius:16px;padding:20px;width:min(92vw,400px);color:var(--ink)}
 dialog::backdrop{background:#122c3e99}
 dialog button{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:16px}
 dialog :slotted(label){display:flex;align-items:center;justify-content:space-between}
}
@media(min-height:740px) and (max-width:1099px){
 .actions button,.tool,.passes button{min-height:52px}
 .tool{width:48px}
 .settings label,.choices label{font-size:1rem}
 .settings select,.choices select{min-height:50px}
}
@media(max-height:700px) and (max-width:1099px){
 fieldset,.practice,.deck{gap:5px}
 .settings,.choices{row-gap:4px}
 .choices{padding-top:5px}
 .settings label,.choices label{gap:1px;font-size:13px}
 .actions button{min-height:44px}
}
@media(min-width:560px) and (max-width:1099px){
 .settings,.choices{grid-template-columns:repeat(4,minmax(0,1fr))}
}
@media(max-height:380px) and (max-width:1099px){
 .practice-title :is(h1,button){display:none}
 .actions .short-help{display:block}
 .settings select,.choices select{font-size:14px;min-height:36px}
 .practice-title [role=alert]{padding:2px 6px;font-size:13px;line-height:1.1}
}
</style>
