import {kinds,type Pattern} from './step-tracing';

export const edges=['LFO','LFI','LBO','LBI','RFO','RFI','RBO','RBI'];
export interface Practice {
 layout:'serpentine'|'free';start:string;length:number;side:string;modes:string[];changeFoot:string;pattern?:Pattern;
}
const practiceKey='skating-steps';

function listOf(value:unknown,allowed:readonly string[],length:number){
 return Array.isArray(value)&&value.length===length&&value.every(item=>allowed.includes(item));
}
function isPattern(p:Pattern){
 const count=p.steps?.length;
 return count>0&&listOf(p.steps,kinds,count)&&listOf(p.states,edges,count+1)&&listOf(p.repeat,edges,count+1)
  &&(p.placements==null||listOf(p.placements,['lobe','axis'],count));
}
function isPractice(p:Practice){
 return ['serpentine','free'].includes(p.layout)&&edges.includes(p.start)&&['same','alternate'].includes(p.side)
  &&Number.isInteger(p.length)&&p.length>=(p.layout==='serpentine'?2:1)&&p.length<=16
  &&listOf(p.modes,['off','allowed','required'],kinds.length)&&['off','allowed','required'].includes(p.changeFoot)&&(p.pattern===undefined||isPattern(p.pattern));
}
/** Return the last settings and pattern. Ignore data that the generator cannot show. */
export function loadPractice():Practice|undefined{
 try{
  const saved=JSON.parse(localStorage.getItem(practiceKey)??'null');
  if(!saved)return undefined;
  // Earlier releases did not have a change of foot.
  saved.changeFoot??='allowed';
  if(!isPractice(saved))return undefined;
  // Earlier releases also changed the direction for the repeat. Keep only the settings.
  if(saved.side==='alternate'&&saved.pattern&&saved.pattern.repeat[0].slice(1)!==saved.pattern.states[0].slice(1))delete saved.pattern;
  return saved;
 }catch{return undefined;}
}
export function savePractice(practice:Practice){
 try{localStorage.setItem(practiceKey,JSON.stringify(practice));}catch{/* Storage is optional for practice. */}
}
