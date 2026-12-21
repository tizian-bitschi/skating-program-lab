import {guidance} from './manual-text';
import {formName,type Locale} from './i18n';
import type {Assessment,Finding} from './api';

// The service uses one finding for several roles. Only expand reported
// omissions, never infer credit or a verdict from the selected abbreviations.
function isMissing(f:Finding){
 return !f.entryId && (f.translationKey?.startsWith('required_') || f.ruleId==='senior-eligibility');
}

function missingRoles(plan:Assessment,f:Finding,locale:Locale){
 const forms=plan.elements.flatMap(e=>e.parts.map(p=>p.form));
 const senior=plan.context.profile.startsWith('isu-senior-');
 const gold=plan.context.profile.endsWith('-gold');
 const labels={
  en:{choreo:'Add',combo:'Add a combination spin.',flying:'Add a flying spin.',step:'Add the required step sequence (StSq).'},
  de:{choreo:'Ergänze',combo:'Ergänze eine Kombinationspirouette.',flying:'Ergänze eine eingesprungene Pirouette.',step:'Ergänze die Schrittfolge (StSq).'},
  ru:{choreo:'Добавьте',combo:'Добавьте комбинированное вращение.',flying:'Добавьте прыжок во вращение.',step:'Добавьте дорожку шагов (StSq).'}
 }[locale];
 if(f.ruleId==='program-required-choreographic-spin')return labels.choreo+' ChSp1.';
 if(f.ruleId==='senior-eligibility'){
  return [!forms.includes('StSq') && labels.step,!forms.includes('ChSq') && labels.choreo+' ChSq1.'].filter(Boolean).join(' ');
 }
 if(f.ruleId==='spin-required-role' && (senior||gold||plan.context.profile.endsWith('-masters'))){
  const combination=senior?/^F?C?CoSp$/:gold?/^CCoSp$/:/^C?CoSp$/;
  const flying=senior?/^F[USCL]Sp$/:gold?/^FC?([USCL]|Co)Sp$/:/^F([USCL]|Co)Sp$/;
  return [!forms.some(form=>combination.test(form)) && labels.combo,
          !forms.some(form=>flying.test(form)) && labels.flying].filter(Boolean).join(' ');
 }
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
 const groups=new Map<string,{finding:Finding;entryIds:string[];text:string}>();
 if(!plan)return [];
 for(const finding of plan.categoryFindings){
  const {ruleId,entryId,componentIndex,translationKey}=finding;
  const missing=isMissing(finding)?missingRoles(plan,finding,locale):undefined;
  // ChSp1 also has its own program rule and source.
  if(missing==='')continue;
  const part=findingPart(plan,finding);
  let entryIds=entryId?[entryId]:[];
  let text=missing??message(translationKey);
  let subject:string|number|null|undefined=componentIndex;
  // Senior uses the same rule ID and translation for two different Rule 612 citations.
  const location=finding.source?.location;
  const sameKind=ruleId==='isu-sports-2026-all-singles-kind-repetition' ||
    (ruleId==='senior-repetition' && location?.endsWith('same-kind limit'));
  const exact=adultRepetition(ruleId) ||
    (ruleId==='senior-repetition' && location?.includes('compounds, Euler and repetitions'));
  // The service flags excess occurrences. Include earlier matching jumps, even inside connections.
  if(part && sameKind){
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
  groups.set(JSON.stringify([ruleId,translationKey,finding.source,subject,entryIds]),{finding,entryIds,text});
 }
 return [...groups.values()].sort((a,b)=>Number(isMissing(a.finding))-Number(isMissing(b.finding)));
}
