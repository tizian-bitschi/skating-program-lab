import {guidance} from './manual-text';
import {formName,type Locale} from './i18n';
import type {Assessment,Finding,Source} from './api';

function isMissing(f:Finding){
 return !f.entryId && !!f.translationKey?.startsWith('required_');
}

export function constructionStatus(plan:Assessment){
 if(plan.construction==='draft')return 'input_unavailable';
 if(plan.construction!=='noncompliant')return plan.construction;
 return plan.categoryFindings.length && plan.categoryFindings.every(isMissing)
  ? 'incomplete' : 'noncompliant';
}

export function conflictText(f:Assessment['personalConflicts'][number],locale:Locale){
 if(f.setting==='rotationPreference')return {
  en:'Mixed rotation directions are off.',
  de:'Verschiedene Drehrichtungen sind ausgeschaltet.',
  ru:'Разные направления вращения отключены.'
 }[locale];
 const settings=Array.isArray(f.setting)?f.setting:[f.setting];
 const names=settings.map(id=>id && formName(locale,id)).join(', ');
 return [guidance[locale][f.translationKey as keyof typeof guidance.en],names,f.maximum].filter(v=>v!=null && v!=='').join(' · ');
}

export function adultRepetition(ruleId?:string){
 return ruleId==='isu-adult-2026-27-bronze-jump-repetition' || ruleId==='isu-adult-2026-27-jump-repetition';
}
// The assessment keeps the original code. Only a called Waltz counts as 1A.
function repetitionParts(plan:Assessment,element:Assessment['elements'][number]){
 // Bronze W is a standalone movement. The service reports zero BV for both treatments.
 if(plan.context.profile==='isu-adult-2026-27-bronze' && element.parts[0]?.code==='W')return [];
 return element.parts.map(part=>part.form==='W'?{...part,code:'1A',form:'A'}:part);
}

export function findingPart(plan:Assessment,finding:Finding){
 const element=plan.elements.find(e=>e.entryId===finding.entryId);
 return element && repetitionParts(plan,element)[finding.componentIndex??0];
}

export function jumpOccurrences(plan:Assessment,code:string){
 return plan.elements.flatMap(e=>repetitionParts(plan,e).filter(p=>p.code===code).map(()=>e.entryId));
}

export function groupFindings(plan:Assessment|undefined,locale:Locale,message:(key?:string)=>string){
 const groups=new Map<string,{finding:Finding;sources:Source[];entryIds:string[];text:string;excess:Finding[]}>();
 if(!plan)return [];
 for(const finding of plan.categoryFindings){
  const {ruleId,entryId,componentIndex,translationKey}=finding;
  const part=findingPart(plan,finding);
  let entryIds=entryId?[entryId]:[];
  let text=message(translationKey);
  let subject:string|number|null|undefined=componentIndex;
  const sameKind=translationKey==='jump_kind';
  const advanced=translationKey==='jump_advanced';
  const exact=translationKey==='jump_exact';
  // The service flags excess occurrences. Include earlier matching jumps, even inside connections.
  if(part && advanced){
   subject=part.code;
   text={
    en:'Only two different triples, quads or quints can repeat. Only one of these can be a quad or quint.',
    de:'Du darfst nur zwei verschiedene Drei-, Vier- oder Fünffachsprünge wiederholen. Darunter darf nur ein Vier- oder Fünffachsprung sein.',
    ru:'Можно повторить только два разных тройных, четверных или пятерных прыжка. Из них только один может быть четверным или пятерным.'
   }[locale];
  }else if(part && sameKind){
   subject=part.form;
   entryIds=plan.elements.filter(e=>repetitionParts(plan,e).some(p=>p.form===part.form)).map(e=>e.entryId);
   const name=formName(locale,part.form);
   text={
    en:'Replace one jump of this kind ('+name+'). All rotation counts contribute to this limit.',
    de:'Tausche einen dieser Sprünge aus ('+name+'). Alle Drehzahlen zählen zusammen.',
    ru:'Замените один прыжок этого вида ('+name+'). Учитываются все прыжки независимо от числа оборотов.'
   }[locale];
  }else if(part && exact){
   subject=part.code;
   const occurrences=jumpOccurrences(plan,part.code);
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
  // Both family eligibility and the program policy can require the same ChSp1.
  const key=isMissing(finding) && translationKey==='required_choreographic_spin'
   ? translationKey : JSON.stringify([ruleId,translationKey,finding.source,subject,entryIds]);
  const {excess=[],sources=[]}=groups.get(key)??{};
  const source=finding.source;
  if(source && !sources.some(s=>s.document===source.document && s.version===source.version && s.location===source.location))sources.push(source);
  if(part && (advanced||exact||sameKind))excess.push(finding);
  groups.set(key,{finding,sources,entryIds,text,excess});
 }
 return [...groups.values()].sort((a,b)=>Number(isMissing(a.finding))-Number(isMissing(b.finding)));
}
