<script setup lang="ts">
import {computed,ref} from 'vue';
import type {Locale} from './i18n';
import {appText} from './app-text';

const props=defineProps<{locale:Locale}>();
const kinds=['ThreeTurn','Bracket','Rocker','Counter','Loop','Twizzle','Mohawk','Choctaw'] as const;
type Step=typeof kinds[number];
const copy={
 de:{
  start:'Startkante',length:'Schritte am Stück',side:'Wiederholung',same:'Gleiche Seite',alternate:'Seitenwechsel',
  off:'Aus',allowed:'Erlaubt',required:'Pflicht',hint:'Pflichtschritte kommen mindestens einmal vor. Alle Schritte dürfen sich wiederholen.',
  create:'Folge erzeugen',edit:'Einstellungen ändern',next:'Nächste Folge',swipe:'Wische nach links oder rechts für die nächste Folge.',
  first:'Start',again:'Wiederholung',empty:'Wähle mindestens einen Schritt aus.',none:'Keine passende Folge. Ändere die Länge, die Pflichtschritte oder die Seite.',
  error:'Die Verbindung zum Dienst ist fehlgeschlagen. Versuche es erneut.',
  key:'L/R = links/rechts · F/B = vorwärts/rückwärts · O/I = außen/innen',
  names:{ThreeTurn:'Dreier',Bracket:'Gegendreier',Rocker:'Wende',Counter:'Gegenwende',Loop:'Schlinge',Twizzle:'Twizzle',Mohawk:'Mohawk',Choctaw:'Choctaw'} satisfies Record<Step,string>
 },
 en:{
  start:'Starting edge',length:'Length',side:'Repeat on',same:'Same side',alternate:'Alternate sides',
  off:'Off',allowed:'Allowed',required:'Required',hint:'Each required step occurs at least once. Any step can occur more than once.',
  create:'Generate pattern',edit:'Change settings',next:'Next pattern',swipe:'Swipe left or right for the next pattern.',
  first:'Start',again:'Repeat',empty:'Select at least one step.',none:'No pattern fits. Change the length, required steps or side.',
  error:'Cannot reach the service. Try again.',
  key:'L/R = left/right · F/B = forward/backward · O/I = outside/inside',
  names:{ThreeTurn:'Three Turn',Bracket:'Bracket',Rocker:'Rocker',Counter:'Counter',Loop:'Loop',Twizzle:'Twizzle',Mohawk:'Mohawk',Choctaw:'Choctaw'} satisfies Record<Step,string>
 },
 ru:{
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
type Pattern={steps:Step[],states:string[],repeat:string[]};
const pattern=ref<Pattern>(),busy=ref(false),problem=ref<'none'|'error'>();
async function generate(animation?:Animation){
 if(busy.value)return;
 busy.value=true;
 problem.value=undefined;
 try{
  await animation?.finished;
  const response=await fetch('/api/v1/step-patterns',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({start:start.value,length:length.value,alternate:side.value==='alternate',
    allowed:allowed.value,required:kinds.filter((_,i)=>modes.value[i]==='required')})
  });
  const result=await response.json();
  if(response.ok){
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
     <label>{{t.start}}<select v-model="start"><option v-for="s in ['LFO','LFI','LBO','LBI','RFO','RFI','RBO','RBI']" :key="s">{{s}}</option></select></label>
     <label>{{t.length}}<select v-model="length"><option v-for="n in 16" :key="n" :value="n">{{n}}</option></select></label>
     <label>{{t.side}}<select v-model="side"><option value="same">{{t.same}}</option><option value="alternate">{{t.alternate}}</option></select></label>
    </div>
    <p>{{t.key}}</p>
    <div class="choices">
     <label v-for="(kind,i) in kinds" :key="kind">{{t.names[kind]}}
      <select v-model="modes[i]" :class="modes[i]">
       <option value="off">{{t.off}}</option><option value="allowed">{{t.allowed}}</option><option value="required">{{t.required}}</option>
      </select>
     </label>
    </div>
    <p>{{allowed.length?t.hint:t.empty}}</p>
    <button class="main-action" :disabled="!allowed.length">{{t.create}}</button>
   </fieldset>
  </form>
  <div v-else class="deck">
   <div class="clip" aria-live="polite">
    <article :style="{transform:'translateX('+offset+'px) rotate('+offset/35+'deg)'}"
     @pointerdown="begin" @pointermove="move" @pointerup="finish" @pointercancel="finish" @lostpointercapture="finish">
     <div class="row heading"><span>{{t.first}}</span><b>{{pattern.states[0]}}</b><b v-if="side==='alternate'">{{t.again}}<br>{{pattern.repeat[0]}}</b></div>
     <div v-for="(step,i) in pattern.steps" :key="i" class="row">
      <span><small>{{i+1}}</small>{{t.names[step]}}</span>
      <b>{{pattern.states[i+1]}}</b><b v-if="side==='alternate'">{{pattern.repeat[i+1]}}</b>
     </div>
    </article>
   </div>
   <p>{{t.swipe}}</p>
   <div class="actions">
    <button class="main-action" :disabled="busy" @click="generate()">{{t.next}}</button>
    <button :disabled="busy" @click="pattern=undefined;problem=undefined">{{t.edit}}</button>
   </div>
   <p>{{t.key}}</p>
  </div>
  <p v-if="problem" role="alert">{{t[problem]}}</p>
 </div>
</template>

<style scoped>
.practice{max-width:760px}
fieldset{border:0;padding:0;margin:0;min-width:0}
.settings,.choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 24px}
.settings{grid-template-columns:1fr 1fr 1.4fr}
label{font-weight:600;display:grid;gap:6px;align-items:center}
select{font-weight:400;width:100%;min-width:0}
.choices label{grid-template-columns:1fr 54%;border-top:1px solid var(--line);padding-top:8px}
.required{color:var(--accent);background:var(--ice);font-weight:700}
.off,p,small{color:var(--muted)}
p{font-size:.92rem;margin:14px 0}
[role=alert]{color:#a32222;font-weight:600}
.deck{max-width:540px}
.clip{overflow:hidden;background:var(--ice);border-radius:12px}
article{touch-action:pan-y pinch-zoom;user-select:none;cursor:grab;background:white;border:1px solid var(--border);border-radius:12px;overflow:hidden}
article:active{cursor:grabbing}
.row{display:grid;grid-template-columns:minmax(0,1fr) 21% 30%;align-items:center;min-height:54px;font-size:1.15rem;border-top:1px solid var(--line)}
.row:not(:has(b+b)){grid-template-columns:1fr 32%}
.row span{padding-left:12px;font-weight:600}
small{display:inline-block;width:2em;font-size:.8rem}
.row b{text-align:center;letter-spacing:.04em}
.row b+b{color:var(--accent)}
.heading{background:var(--ink);color:white;padding-block:10px;border:0;align-items:end}
.heading b+b{color:#8df3d7}
.row:last-child{background:var(--ice)}
.actions{display:flex;gap:8px;flex-wrap:wrap}
@media(max-width:680px){
 .choices{grid-template-columns:1fr;gap:5px}
 .choices label{padding-top:5px}
 .settings{grid-template-columns:1fr 1.4fr;gap:8px}
 .settings label:last-child{grid-column:1/-1}
 .row{font-size:1rem}
 .heading b+b{font-size:.83rem;letter-spacing:0}
 .actions button,form button{width:100%}
}
</style>
