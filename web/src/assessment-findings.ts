import {formName,type Locale} from './i18n';
import type {Source} from './api';

export interface Part {code:string;form:string;level:number|null}
interface Finding {
 translationKey?:string;setting?:string|string[];maximum?:number;entryId?:string;
 componentIndex?:number|null;ruleId?:string;source?:Source
}
export interface Assessment {
 requestId:string;revision:number;construction:'draft'|'compliant'|'noncompliant'|'input_unavailable';
 totalHundredths:number|null;
 elements:{entryId:string;creditedHundredths:number|null;outcome:string;parts:Part[]}[];
 categoryFindings:Finding[];personalConflicts:Finding[]
}

export function groupFindings(plan:Assessment|undefined,locale:Locale,message:(key?:string)=>string){
 const groups=new Map<string,{finding:Finding;entryIds:string[];text:string}>();
 if(!plan)return [];
 for(const finding of plan.categoryFindings){
  const {ruleId,entryId,componentIndex,translationKey}=finding;
  const part=plan.elements.find(e=>e.entryId===entryId)?.parts[componentIndex??0];
  let entryIds=entryId?[entryId]:[];
  let text=message(translationKey);
  let subject:string|number|null|undefined=componentIndex;
  // The service flags excess occurrences. Include earlier matching jumps, even inside connections.
  if(part && (ruleId==='isu-adult-2026-27-bronze-jump-repetition'||ruleId==='isu-adult-2026-27-jump-repetition')){
   subject=part.code;
   const occurrences=plan.elements.flatMap(e=>e.parts.filter(p=>p.code===part.code).map(()=>e.entryId));
   entryIds=[...new Set(occurrences)];
   const name=formName(locale,part.form)+' ('+part.code+')';
   const n=occurrences.length;
   text={
    en:name+' occurs '+n+' times. Replace a repeated jump.',
    de:name+' kommt '+n+'-mal vor. Tausche einen dieser Sprünge aus.',
    ru:name+' встречается '+n+(n===3||n===4?' раза. ':' раз. ')+'Замените повторяющийся прыжок.'
   }[locale];
  }else if(part && ruleId==='spin-distinct-abbreviation'){
   subject=part.form;
   entryIds=plan.elements.filter(e=>e.parts.some(p=>p.form===part.form)).map(e=>e.entryId);
   text={
    de:'Diese Pirouettenart wiederholt sich. Entferne eine Pirouette oder wähle eine andere Art.',
    en:'This spin type repeats. Remove a spin or choose a different spin type.',
    ru:'Этот вид вращения повторяется. Удалите одно вращение или выберите другой вид.'
   }[locale];
  }
  groups.set(JSON.stringify([ruleId,translationKey,subject,entryIds]),{finding,entryIds,text});
 }
 return [...groups.values()];
}
