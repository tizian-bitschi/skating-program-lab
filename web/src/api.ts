export interface Context { profile:string; ruleEdition:string; scoringTable:string }
export interface Source { document:string; version:string; location:string; url?:string }
export interface Profile { context:Context; label:string; translationKey:string; sources:Source[] }
export interface Limit { enabled:boolean; maximum?:number }
export interface Limits { jumps:Record<string,Limit>;spins:Record<string,Limit>;steps?:Limit;unlevelledElements:Record<string,boolean> }
export interface Form { id:string;family:'jump'|'spin'|'step'|'unlevelled';available:boolean;eligibleLevels:number[];permittedLevels:number[] }
export interface Element {key:string;code:string;form:string;family:string;level:number|null;baseHundredths:number;source:Source}
export interface Repertoire {requestId:string;revision:number;context:Context;forms:Form[];elements:Element[]}
export const emptyLimits=():Limits=>({jumps:{},spins:{},unlevelledElements:{}});
export async function fetchJson<T>(path:string,body?:unknown):Promise<T>{
 const response=await fetch(path,body===undefined?undefined:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!response.ok)throw new Error((await response.json().catch(()=>({code:'connection_failure'}))).code);
 return response.json();
}

export interface ProgramEntry {id:string;elementKey:string;code:string;retained:boolean}

export interface Part {code:string;form:string;level:number|null}
export interface Finding {
 translationKey?:string;setting?:string|string[];maximum?:number;entryId?:string;
 componentIndex?:number|null;ruleId?:string;source?:Source
}
export interface CreditReduction {reason:'second_solo';tableHundredths:number;percentage:number}
export interface Assessment {
 requestId:string;revision:number;context:Context;construction:'draft'|'compliant'|'noncompliant'|'input_unavailable';
 totalHundredths:number|null;
 elements:{entryId:string;creditedHundredths:number|null;outcome:string;parts:Part[];creditReduction?:CreditReduction}[];
 categoryFindings:Finding[];personalConflicts:Finding[]
}

export interface AssessmentInput {
 context:Context;
 personalLimits:Limits;
 entries:Pick<ProgramEntry,'id'|'elementKey'>[];
 submission:'draft'|'complete';
 excludedConnections:string[];
 allowMixedDirections:boolean;
}

export function isAssessmentInputError(error:unknown){
 return error instanceof Error && ['assessment_input_unavailable','invalid_element_key','context_unavailable'].includes(error.message);
}

export async function assessProgram(input:AssessmentInput,revision:number){
 const requestId=crypto.randomUUID();
 const result=await fetchJson<Assessment>('/api/v1/program-assessments',{...input,requestId,revision});
 if(result.requestId!==requestId||result.revision!==revision)throw Error('assessment_mismatch');
 return result;
}
