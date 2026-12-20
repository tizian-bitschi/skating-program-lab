import {computed,shallowReactive,watch} from 'vue';
import {fetchJson} from './api';
import type {Assessment} from './assessment-findings';
import type {Workspace} from './workspace';

export interface LibraryCheck {
 plan?:Assessment;
 pending:boolean;
 once?:boolean;
}

export function assessmentInput(w:Workspace){
 const {context,personalLimits,excludedConnections,allowMixedDirections}=w;
 const entries=w.entries.map(({id,elementKey})=>({id,elementKey}));
 return {context,personalLimits,entries,submission:w.complete?'complete':'draft',excludedConnections,allowMixedDirections};
}

export async function assessSaved(input:ReturnType<typeof assessmentInput>){
 const requestId=crypto.randomUUID();
 const result=await fetchJson<Assessment>('/api/v1/program-assessments',{requestId,revision:0,...input});
 if(result.requestId!==requestId||result.revision!==0)throw Error('assessment_mismatch');
 return result;
}

export function useLibraryChecks(saved:()=>Map<string,Workspace>){
 // Key by service input so copies share a check and a late response can only serve its own input.
 const checks=shallowReactive(new Map<string,LibraryCheck>());
 const jobs=computed(()=>new Map([...saved()].map(([id,w])=>{
  const input=assessmentInput(w);
  return [id,{input,key:JSON.stringify(input)}];
 })));
 let running=0;
 function pump(){
  for(const {input,key} of jobs.value.values()){
   if(running>=2)return;
   if(checks.has(key))continue;
   checks.set(key,{pending:true});
   running++;
   assessSaved(input).then(plan=>checks.set(key,{plan,pending:false}))
    .catch(()=>checks.set(key,{pending:false}))
    .finally(()=>{running--;pump();});
  }
 }
 watch(jobs,()=>{
  for(const [key,check] of checks)if(!check.plan&&!check.pending)checks.delete(key);
  pump();
 },{immediate:true});
 return (id:string)=>checks.get(jobs.value.get(id)?.key??'')??{pending:true};
}
