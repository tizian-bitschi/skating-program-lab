import {libraryKey,parseLibrary} from './library';
import {kinds,type Pattern} from './step-tracing';

export type Exercise={pattern:Pattern,modes:string[]};

function decode(raw:string):Exercise{
 const {pattern,modes}:Exercise=JSON.parse(raw);
 const {steps,states,repeat,placements}=pattern;
 if(!Array.isArray(steps)||!steps.length||steps.length>16||!steps.every(s=>kinds.includes(s))||
    !Array.isArray(modes)||modes.length!==kinds.length||
    !modes.every(mode=>['off','allowed','required'].includes(mode))||
    ![states,repeat].every(path=>Array.isArray(path)&&path.length===steps.length+1&&
     path.every(s=>typeof s==='string'&&/^[LR][FB][OI]$/.test(s)))||
    states.at(-1)!==repeat[0]||repeat.at(-1)!==states[0]||
    (placements!==undefined&&(!Array.isArray(placements)||placements.length!==steps.length||
     !placements.every(position=>position==='lobe'||position==='axis'))))throw Error('pattern');
 return {pattern,modes};
}

const key=(id:string)=>'skating-c2-note-v1:'+id;

export function readNote(id:string|null){
 let raw:string|null=null;
 try{
  if(id)raw=localStorage.getItem(key(id));
  return {raw,exercise:raw===null?undefined:decode(raw)};
 }catch{return {raw,error:raw===null?'failed' as const:'damaged' as const};}
}

export function writeNote(id:string,expected:string|null,exercise?:Exercise){
 const owner=parseLibrary(localStorage.getItem(libraryKey)!).activeId;
 if(id!==owner||localStorage.getItem(key(id))!==expected)throw Error('conflict');
 if(exercise)localStorage.setItem(key(id),JSON.stringify(exercise));
 else localStorage.removeItem(key(id));
}
