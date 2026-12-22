import {computed,shallowReactive,watch} from 'vue';
import {assessProgram,isAssessmentInputError,type AssessmentInput,type Assessment} from './api';
import {constructionStatus} from './assessment-findings';
import type {Workspace} from './workspace';

export interface LibraryCheck {
 plan?:Assessment;
 pending:boolean;
 failed?:boolean;
}

export type CheckState='checking'|'failed'|'empty'|ReturnType<typeof constructionStatus>;
export function checkState(check?:LibraryCheck):CheckState{
 if(check?.pending)return 'checking';
 if(check?.failed)return 'failed';
 if(!check?.plan)return 'input_unavailable';
 const {elements,construction}=check.plan;
 return elements.length||construction==='input_unavailable'?constructionStatus(check.plan):'empty';
}

export function assessmentInput(w:Workspace):AssessmentInput{
 const {context,personalLimits,excludedConnections,allowMixedDirections}=w;
 const entries=w.entries.map(({id,elementKey})=>({id,elementKey}));
 return {context,personalLimits,entries,submission:'complete',excludedConnections,allowMixedDirections};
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
   assessProgram(input,0).then(plan=>checks.set(key,{plan,pending:false}))
    .catch(error=>checks.set(key,{pending:false,failed:!isAssessmentInputError(error)}))
    .finally(()=>{running--;pump();});
  }
 }
 watch(jobs,()=>{
  for(const [key,check] of checks)if(!check.plan&&!check.pending)checks.delete(key);
  pump();
 },{immediate:true});
 return (id:string)=>checks.get(jobs.value.get(id)?.key??'')??{pending:true};
}
