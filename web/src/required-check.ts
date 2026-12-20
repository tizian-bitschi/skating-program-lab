import {computed,ref,watch} from 'vue';
import {fetchJson,type Context,type Limits,type ProgramEntry} from './api';
import {adultRepetition,jumpOccurrences,type Assessment} from './assessment-findings';

export interface Conflict {code:string;ids:string[]}

function repetitions(plan:Assessment){
 const conflicts=new Map<string,Conflict>();
 for(const finding of plan.categoryFindings){
  if(!adultRepetition(finding.ruleId))continue;
  const part=plan.elements.find(e=>e.entryId===finding.entryId)?.parts[finding.componentIndex??0];
  if(part?.code)conflicts.set(part.code,{code:part.code,ids:jumpOccurrences(plan,part.code)});
 }
 return [...conflicts.values()];
}

export function useRequiredCheck(props:{
 active:boolean;draft?:Assessment;entries:ProgramEntry[];context?:Context;limits:Limits;
 allowMixedDirections:boolean;excludedConnections:string[]
}){
 const plan=ref<Assessment>(),checking=ref(false),checkFailed=ref(false);
 const required=computed(()=>props.entries.filter(e=>e.retained).map(({id,elementKey})=>({id,elementKey})));
 const draft=computed(()=>required.value.length===props.entries.length?props.draft:undefined);
 const input=computed(()=>({
  entries:required.value,context:props.context,personalLimits:props.limits,
  allowMixedDirections:props.allowMixedDirections,excludedConnections:props.excludedConnections
 }));
 let revision=0,pending:Promise<void>|undefined;
 async function assess(){
  const own=++revision;
  plan.value=undefined;
  checking.value=checkFailed.value=false;
  if(!props.active||!props.context||!required.value.length)return;
  if(draft.value?.construction==='draft'){plan.value=draft.value;return;}
  checking.value=true;
  const requestId=crypto.randomUUID();
  try{
   const result=await fetchJson<Assessment>('/api/v1/program-assessments',{
    requestId,revision:own,...input.value,submission:'draft'
   });
   if(own!==revision)return;
   if(result.requestId!==requestId||result.revision!==own||result.construction==='input_unavailable')checkFailed.value=true;
   else plan.value=result;
  }catch{if(own===revision)checkFailed.value=true;}
  finally{if(own===revision)checking.value=false;}
 }
 function check(){pending=assess();}
 watch([()=>props.active,()=>JSON.stringify(input.value),draft],check,{immediate:true});
 async function ready(){
  await pending;
  return !checking.value;
 }
 return {checking,checkFailed,plan,check,ready,
  conflicts:computed(()=>plan.value?repetitions(plan.value):[])};
}
