import {computed,ref,watch} from 'vue';
import {assessProgram,type Context,type Limits,type ProgramEntry,type Assessment} from './api';
import {adultRepetition,findingPart,jumpOccurrences} from './assessment-findings';

export interface Conflict {code:string;ids:string[];excessIds:string[]}

function repetitions(plan:Assessment){
 const conflicts=new Map<string,Conflict>();
 for(const finding of plan.categoryFindings){
  if(!adultRepetition(finding.ruleId))continue;
  const part=findingPart(plan,finding);
  if(!part?.code||!finding.entryId)continue;
  const conflict=conflicts.get(part.code);
  if(conflict)conflict.excessIds.push(finding.entryId);
  else conflicts.set(part.code,{code:part.code,ids:jumpOccurrences(plan,'code',part.code),excessIds:[finding.entryId]});
 }
 return [...conflicts.values()];
}

export function useRequiredCheck(props:{
 active:boolean;assessment?:Assessment;entries:ProgramEntry[];context?:Context;limits:Limits;
 allowMixedDirections:boolean;excludedConnections:string[]
}){
 const plan=ref<Assessment>(),checking=ref(false),checkFailed=ref(false);
 const required=computed(()=>props.entries.filter(e=>e.retained).map(({id,elementKey})=>({id,elementKey})));
 const fullPlan=computed(()=>required.value.length===props.entries.length?props.assessment:undefined);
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
  if(fullPlan.value){plan.value=fullPlan.value;return;}
  checking.value=true;
  try{
   const result=await assessProgram({...input.value,context:props.context,submission:'draft'},own);
   if(own!==revision)return;
   if(result.construction==='input_unavailable')checkFailed.value=true;
   else plan.value=result;
  }catch{if(own===revision)checkFailed.value=true;}
  finally{if(own===revision)checking.value=false;}
 }
 function check(){pending=assess();}
 watch([()=>props.active,()=>JSON.stringify(input.value),fullPlan],check,{immediate:true});
 async function ready(){
  await pending;
  return !checking.value;
 }
 return {required,checking,checkFailed,plan,check,ready,
  conflicts:computed(()=>plan.value?repetitions(plan.value):[])};
}
