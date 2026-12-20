<script setup lang="ts">
import {computed,ref,watch} from 'vue';
import type {Locale} from './i18n';
import {appText} from './app-text';
import StepTracing from './StepTracing.vue';
import {glideBefore,kinds,type Step,type Pattern} from './step-tracing';

const props=defineProps<{locale:Locale}>();
const copy={
 de:{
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
   const card=e.currentTarget as HTMLElement;
   void generate(card.animate([{transform:card.style.transform},{transform:'translateX('+Math.sign(distance)*110+'%)'}],140));
  }else void generate();
 }
 drag=undefined;
 offset.value=0;
}
</script>

<template>
 <h1>{{appText[locale].steps}}</h1>
 <div class="practice" :aria-busy="busy">
  <form v-if="!pattern" @submit.prevent="generate()" @change="problem=undefined">
   <fieldset :disabled="busy">
    <div class="settings">
     <label>{{t.type}}<select v-model="layout"><option value="serpentine">{{t.serpentine}}</option><option value="free">{{t.free}}</option></select></label>
     <label>{{t.start}}<select v-model="start"><option v-for="s in ['LFO','LFI','LBO','LBI','RFO','RFI','RBO','RBI']" :key="s">{{s}}</option></select></label>
     <label>{{t.length}}<select v-model="length"><option v-for="n in lengths" :key="n" :value="n">{{n}}</option></select></label>
     <label>{{t.side}}<select v-model="side"><option value="same">{{t.same}}</option><option value="alternate">{{t.alternate}}</option></select></label>
    </div>
    <p>{{t.key}}</p>
    <p v-if="serpentine" class="guide">{{t.guide}}</p>
    <div class="choices">
     <label v-for="(kind,i) in kinds" :key="kind">{{t.names[kind]}}
      <select v-model="modes[i]" :class="modes[i]" :aria-label="t.names[kind]">
       <option value="off">{{t.off}}</option><option value="allowed">{{t.allowed}}</option><option value="required">{{t.required}}</option>
      </select>
     </label>
    </div>
    <p>{{allowed.length?t.hint:t.empty}}</p>
    <button class="main-action" :disabled="!allowed.length">{{t.create}}</button>
   </fieldset>
  </form>
  <div v-else class="deck">
   <div class="trace-tools">
    <h2>{{t.tracing}}</h2>
    <div v-if="side==='alternate'" class="passes">
     <button :aria-pressed="!repeat" @click="repeat=false">{{t.pass}}</button>
     <button :aria-pressed="repeat" @click="repeat=true">{{t.again}}</button>
    </div>
    <button @click="diagram?.download()">{{t.download}}</button>
   </div>
   <div class="clip" aria-live="polite">
    <article :style="{transform:'translateX('+offset+'px) rotate('+offset/35+'deg)'}"
     @pointerdown="begin" @pointermove="move" @pointerup="finish" @pointercancel="finish" @lostpointercapture="finish">
     <StepTracing ref="diagram" :pattern="pattern" :repeat="repeat" :title="t.tracing"/>
     <div class="passes-table">
     <div class="row heading"><span>{{t.first}}</span><b>{{pattern.states[0]}}</b><b v-if="side==='alternate'">{{t.again}}<br>{{pattern.repeat[0]}}</b></div>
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
     </div>
    </article>
   </div>
   <p>{{t.swipe}}</p>
   <div class="actions">
    <button class="main-action" :disabled="busy" @click="generate()">{{t.next}}</button>
    <button :disabled="busy" @click="pattern=undefined;problem=undefined">{{t.edit}}</button>
   </div>
   <p>{{t.note}} {{t.key}}</p>
  </div>
  <p v-if="problem" role="alert">{{t[problem]}}</p>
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
.passes-table{align-self:stretch;border-left:1px solid var(--line)}
.passes-table .row{min-height:58px}
.clip{overflow:hidden;background:var(--ice);border-radius:12px}
article{touch-action:pan-y pinch-zoom;user-select:none;cursor:grab;background:white;border:1px solid var(--border);border-radius:12px;overflow:hidden}
article:active{cursor:grabbing}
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
@media(max-width:820px){
 .deck{max-width:540px}
 article{display:block}
 .passes{order:1;width:100%;margin:0}
 .passes button{flex:1;padding-inline:5px}
 .passes-table{border-left:0}
 .settings{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 .settings select{padding-inline:6px}
}
@media(max-width:680px){
 .choices{grid-template-columns:1fr;gap:5px}
 .choices label{padding-top:5px}
 .row{font-size:1rem}
 .heading b+b{font-size:.83rem;letter-spacing:0}
 .actions button,form button{width:100%}
}
@media(max-width:380px){
 .settings{font-size:.9rem}
 .settings label:last-child{grid-column:1/-1}
 .settings label:nth-child(3){grid-column:1/-1;grid-template-columns:1fr 45%;align-items:center}
}
</style>
