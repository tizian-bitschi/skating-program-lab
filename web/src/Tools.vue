<script setup lang="ts">
import {computed,nextTick,onUnmounted,ref,watch} from 'vue';
import Planner from './App.vue';
import StepGenerator from './StepGenerator.vue';
import ActionIcon from './ActionIcon.vue';
import {appText} from './app-text';
import LanguageControl from './LanguageControl.vue';
import {browserLocale,type Locale} from './i18n';

type Tool='planner'|'steps';
type PlannerState={planningPanel:string;comparison?:boolean;results?:boolean;versions?:string;[key:string]:unknown};
function currentTool():Tool|undefined{
 if(history.state?.planningPanel)return 'planner';
 if(history.state?.practice)return 'steps';
}
function savedLanguage():Locale|undefined{
 try{
  const saved=localStorage.getItem('skating-c2-language');
  if(saved==='de'||saved==='ru'||saved==='en')return saved;
 }catch{/* Storage is optional for practice. */}

}
const preference=ref(savedLanguage());
const locale=ref(preference.value??browserLocale());
const ui=computed(()=>appText[locale.value]);
const tool=ref(currentTool());
const plannerOpened=ref(tool.value==='planner');
const plannerLocale=ref(locale.value);
const phone=matchMedia('(max-width:1099px)');
const compact=ref(phone.matches);
const resize=()=>compact.value=phone.matches;
phone.addEventListener('change',resize);
document.documentElement.lang=locale.value;
watch(locale,value=>{
 preference.value=value;
 document.documentElement.lang=value;
 try{localStorage.setItem('skating-c2-language',value);}catch{/* Keep the session language. */}
});
let plannerState:PlannerState|undefined=history.state?.planningPanel?history.state:undefined;
// A return action goes back one entry. Restore the parent views below the view that was open.
function plannerEntries({comparison,results,versions,...state}:PlannerState):PlannerState[]{
 if(comparison)return [...plannerEntries({...state,results:true}),{...state,results:true,comparison,fromList:true}];
 if(results)return [...plannerEntries(state),{...state,results,fromConditions:true}];
 if(versions)return [state,{...state,versions}];
 return state.planningPanel==='sources'?[{...state,planningPanel:'suggestions'},state]:[state];
}
async function display(next?:Tool){
 const previous=tool.value;
 if(next===previous)return;
 if(next==='planner'){
  plannerOpened.value=true;
  plannerLocale.value=locale.value;
 }
 tool.value=next;
 await nextTick();
 window.scrollTo(0,0);
 document.querySelector<HTMLElement>(next?'.home':'#open-'+previous)?.focus();
}
function open(next:Tool){
 const entries=next==='steps'?[{practice:true}]:plannerEntries(plannerState??{planningPanel:'program'});
 for(const state of entries)history.pushState(state,'');
 void display(next);
}
function home(){
 if(tool.value==='planner')plannerState=history.state;
 history.pushState({},'');
 void display();
}
function back(){
 void display(currentTool());
}
window.addEventListener('popstate',back);
onUnmounted(()=>{
 phone.removeEventListener('change',resize);
 window.removeEventListener('popstate',back);
});
</script>

<template>
 <Planner v-if="plannerOpened" v-show="tool==='planner'" :visible="tool==='planner'" :narrow="compact" :prefer-workspace="!preference"
  v-model="plannerLocale" @update:model-value="locale=$event" @home="home"/>
 <div v-if="tool!=='planner'" :class="tool?'app-frame practice-frame':'start'" :data-panel="tool">
  <header class="tool-bar">
   <button v-if="tool" class="home" data-testid="practice-home" :aria-label="ui.home" @click="home"><ActionIcon name="back"/><span class="home-label">{{ui.home}}</span></button>
   <strong v-else>Skating Program Lab</strong>
   <div v-if="tool" id="practice-heading"></div>
   <LanguageControl v-model="locale" :compact="compact && tool==='steps'"/>
  </header>
  <main v-if="tool"><div class="workspace">
   <section id="area-steps" class="planning-panel" :aria-label="ui.steps">
    <StepGenerator :compact="compact" :locale="locale"/>
   </section>
  </div></main>
  <main v-else>
   <h1>{{ui.tools}}</h1>
   <button v-for="id in (['planner','steps'] as const)" :key="id" :id="'open-'+id" @click="open(id)">
    <ActionIcon :name="id==='planner'?'program':'steps'"/>
    <span><strong>{{ui[id]}}</strong>{{id==='planner'?ui.plan:ui.practise}}</span>
    <span aria-hidden="true">→</span>
   </button>
  </main>
 </div>
</template>

<style>
.start,.app-frame.practice-frame{background:white;color:#122c3e;min-height:100dvh;font:16px/1.4 "Segoe UI",system-ui,sans-serif;font-variant-numeric:tabular-nums}
.app-frame.practice-frame{grid-template-columns:1fr}
.tool-bar{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px clamp(12px,3vw,40px);background:#122c3e;color:white}
.tool-bar label{display:flex;gap:10px;align-items:center}
.tool-bar select,.navbar .home,.tool-bar .home{min-height:44px;background:#122c3e;color:white;border:1px solid #759197;padding:4px 8px;white-space:nowrap}
.navbar .home{margin-right:auto;min-width:44px}
.tool-bar .home{display:inline-flex;align-items:center;justify-content:center;gap:6px}
@media(max-width:600px){.navbar .home{padding:4px;font-size:14px;gap:2px}}
.start main{max-width:880px;padding:clamp(24px,6vw,72px) 16px}
.start h1{font-size:1.55rem;margin:0 0 16px}
.start main button{display:grid;grid-template-columns:44px 1fr auto;align-items:center;gap:12px;width:100%;text-align:left;background:white;border:0;border-top:1px solid #c0d4d1;border-radius:0;color:#122c3e;white-space:normal;font:inherit;padding:22px 4px;box-shadow:none}
.start main button:last-child{border-bottom:1px solid #c0d4d1}
.start main button:hover,.start main button:focus-visible{background:#e2f5ef}
.start main strong{display:block;color:#006956;font-size:1.15rem;margin-bottom:4px}
.start main svg{width:44px;height:44px;padding:10px;border-radius:50%;background:#e2f5ef;color:#006956}
.start main [aria-hidden=true]:last-child{font-size:24px;color:#006956}
@media(max-width:600px){
 .tool-bar label span{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
}

#practice-heading:empty{display:none}
@media(max-width:1099px){
 .tool-bar:has(#practice-heading:not(:empty)){padding:9px 6px;gap:0}
 #practice-heading:not(:empty){display:flex;align-items:center;justify-content:space-between;flex:1}
 .tool-bar:has(#practice-heading:not(:empty)) .home{position:relative;width:44px;font-size:20px;border:0}
 .tool-bar:has(#practice-heading:not(:empty)) .home:focus-visible{outline:none}
 .tool-bar:has(#practice-heading:not(:empty)) .home:focus-visible svg{outline:2px solid white;border-radius:4px}
 .tool-bar:has(#practice-heading:not(:empty)) .home-label{display:none}
 .tool-bar:has(#practice-heading:not(:empty)) .home:is(:hover,:focus-visible) .home-label{display:block;position:absolute;left:0;bottom:-8px;font-size:14px;line-height:18px;pointer-events:none}
 #practice-heading:not(:empty)+label span{display:none}
 #practice-heading:not(:empty)+label select{width:44px;padding:0 0 0 2px;border:0;font:inherit;font-weight:700;--language-divider:linear-gradient(#759197,#759197) left center/1px 22px no-repeat}
 #practice-heading:not(:empty)+label:focus-within{outline:2px solid white}
}
</style>
