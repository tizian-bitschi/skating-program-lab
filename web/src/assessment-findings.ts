import {editorText,excessJump,guidance} from './manual-text';
import {formName,type Locale} from './i18n';
import type {Assessment,Finding,Part,Source} from './api';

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

export function jumpOccurrences(plan:Assessment,field:'code'|'form',value:string){
 return plan.elements.flatMap(e=>repetitionParts(plan,e).filter(p=>p[field]===value).map(()=>e.entryId));
}

const repetitionLimits={
 jump_exact:{field:'code',maximum:2},
 jump_kind:{field:'form',maximum:3}
} as const;

function repetition(plan:Assessment,key:keyof typeof repetitionLimits,part:Part,locale:Locale){
 const {field,maximum}=repetitionLimits[key];
 const entryIds=jumpOccurrences(plan,field,part[field]);
 const n=entryIds.length;
 const extra=n-maximum;
 const name=formName(locale,part.form);
 const label=field==='code'?part.code:name;
 const subject=name+' ('+(field==='code'?part.code:{en:'all jump classes',de:'alle Drehzahlen',ru:'любое число оборотов'}[locale])+')';
 return {
  entryIds,
  text:{
   en:`${subject}: ${n} jumps, maximum ${maximum}. Replace ${extra}.`,
   de:`${subject} kommt ${n}-mal vor, erlaubt sind ${maximum}. Ersetze ${extra}.`,
   ru:`${subject}: прыжков ${n}, максимум ${maximum}. Замените ${extra}.`
  }[locale],
  reason:excessJump[locale]+{en:': maximum ',de:': maximal ',ru:': максимум '}[locale]+maximum+' × '+label
 };
}

function findingText(plan:Assessment,key:string|undefined,locale:Locale){
 const texts:Record<string,string>=guidance[locale];
 const silver=key==='required_spin' && plan.context.profile.endsWith('-silver');
 return texts[silver?'required_spin_silver':key??'']??editorText[locale].violation;
}

export interface FindingGroup {
 finding:Finding;
 sources:Source[];
 entryIds:string[];
 text:string;
 // Short cause for the affected row.
 reason:string;
 excess:Finding[];
}

function addSources(group:FindingGroup,sources:Source[]){
 for(const source of sources){
  if(!group.sources.some(s=>s.document===source.document && s.version===source.version && s.location===source.location))group.sources.push(source);
 }
}

// If every jump of a kind has the same code, the limit for the code also covers the kind.
function mergeCoveredKinds(plan:Assessment,groups:FindingGroup[]){
 return groups.filter(group=>{
  const part=group.finding.translationKey==='jump_kind'&&findingPart(plan,group.finding);
  if(!part||jumpOccurrences(plan,'code',part.code).length!==jumpOccurrences(plan,'form',part.form).length)return true;
  const exact=groups.find(g=>g.finding.translationKey==='jump_exact'&&findingPart(plan,g.finding)?.code===part.code);
  if(exact)addSources(exact,group.sources);
  return !exact;
 });
}

export function groupFindings(plan:Assessment|undefined,locale:Locale):FindingGroup[]{
 const groups=new Map<string,FindingGroup>();
 if(!plan)return [];
 for(const finding of plan.categoryFindings){
  const {ruleId,entryId,translationKey}=finding;
  const part=findingPart(plan,finding);
  let entryIds=entryId?[entryId]:[];
  let text=findingText(plan,translationKey,locale);
  let reason=text;
  // A finding for the whole program names its rule only in the source.
  let subject=entryId||isMissing(finding)?undefined:ruleId;
  const repeated=translationKey==='jump_exact'||translationKey==='jump_kind';
  const advanced=translationKey==='jump_advanced';
  // The service flags excess occurrences. Include earlier matching jumps, even inside connections.
  if(part && repeated){
   ({entryIds,text,reason}=repetition(plan,translationKey,part,locale));
  }else if(part && advanced){
   subject=part.code;
   reason=text={
    en:'Only two different triples, quads or quints can repeat. Only one of these can be a quad or quint.',
    de:'Du darfst nur zwei verschiedene Drei-, Vier- oder Fünffachsprünge wiederholen. Darunter darf nur ein Vier- oder Fünffachsprung sein.',
    ru:'Можно повторить только два разных тройных, четверных или пятерных прыжка. Из них только один может быть четверным или пятерным.'
   }[locale];
  }else if(part && ruleId==='spin-distinct-abbreviation'){
   subject=part.form;
   entryIds=plan.elements.filter(e=>e.parts.some(p=>p.form===part.form)).map(e=>e.entryId);
   reason=text={
    de:'Diese Pirouettenart wiederholt sich. Entferne eine Pirouette oder wähle eine andere Art.',
    en:'This spin type repeats. Remove a spin or choose a different spin type.',
    ru:'Этот вид вращения повторяется. Удалите одно вращение или выберите другой вид.'
   }[locale];
  }
  // Findings with the same text need the same correction. Show them once.
  const key=JSON.stringify([text,subject]);
  const group=groups.get(key)??{finding,sources:[],entryIds:[],text,reason,excess:[]};
  group.entryIds=[...new Set([...group.entryIds,...entryIds])];
  if(finding.source)addSources(group,[finding.source]);
  if(part && (repeated||advanced))group.excess.push(finding);
  groups.set(key,group);
 }
 return mergeCoveredKinds(plan,[...groups.values()])
  .sort((a,b)=>Number(isMissing(a.finding))-Number(isMissing(b.finding)));
}
