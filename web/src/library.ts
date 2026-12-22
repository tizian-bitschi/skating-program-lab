import {parseWorkspace,serializeWorkspace,type Workspace} from './workspace';

export const libraryKey='skating-c2-library';
export interface Revision {at:number;workspace:Workspace}
export interface SavedProgram {
 id:string;
 name:string;
 favorite:boolean;
 deletedAt:number|null;
 versions:Revision[];
 /** The current state when it differs from the last version. The open program keeps it in the workspace. */
 draft?:Revision;
}
export interface Library {version:1;activeId:string|null;inheritedFrom?:string;programs:SavedProgram[]}
export const emptyLibrary=():Library=>({version:1,activeId:null,programs:[]});
export const latest=(program:SavedProgram):Revision|undefined=>program.versions[program.versions.length-1];
/** The state that opens from the list. The parser requires a draft or a version. */
export const current=(program:SavedProgram)=>(program.draft??latest(program))!;

function exact(value:unknown,keys:string[]){
 return !!value&&typeof value==='object'&&!Array.isArray(value)&&
  Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key));
}
function timestamp(value:number){
 return Number.isSafeInteger(value)&&value>=0&&value<=8640000000000000;
}
export function snapshot(workspace:Workspace):Workspace{
 return parseWorkspace(serializeWorkspace(workspace));
}
export function parseLibrary(raw:string):Library{
 const data:Library=JSON.parse(raw);
 const keys=['version','activeId','programs'];
 if(data?.inheritedFrom!==undefined)keys.push('inheritedFrom');
 if(!exact(data,keys)||data.version!==1||!Array.isArray(data.programs))throw Error('library');
 const ids=new Set<string>();
 for(const p of data.programs){
  const fields=['id','name','favorite','deletedAt','versions'];
  if(p?.draft!==undefined)fields.push('draft');
  if(!exact(p,fields)||
     typeof p.id!=='string'||!p.id.trim()||ids.has(p.id)||typeof p.name!=='string'||!p.name.trim()||
     typeof p.favorite!=='boolean'||(p.deletedAt!==null&&!timestamp(p.deletedAt))||
     !Array.isArray(p.versions)||!p.versions.length&&!p.draft)throw Error('program');
  ids.add(p.id);
  for(const revision of p.draft?[...p.versions,p.draft]:p.versions){
   if(!exact(revision,['at','workspace'])||!timestamp(revision.at))throw Error('revision');
   const w=parseWorkspace(JSON.stringify(revision.workspace));
   if(typeof w.locale!=='string'||w.entries.some(e=>!['true','false'].some(flag=>e.elementKey.endsWith(`:${e.code}:${flag}`))))throw Error('entry');
  }
 }
 if(data.inheritedFrom!==undefined&&(data.activeId!==null||!ids.has(data.inheritedFrom)))throw Error('inheritedFrom');
 if(data.activeId!==null&&!data.programs.some(p=>p.id===data.activeId&&p.deletedAt===null))throw Error('active');
 return data;
}

export function createProgram(data:Library,workspace:Workspace,name:string):SavedProgram{
 const used=new Set(data.programs.map(p=>p.name));
 let title=name.trim();
 for(let n=2;used.has(title);n++)title=`${name.trim()} ${n}`;
 const program={id:crypto.randomUUID(),name:title,favorite:false,deletedAt:null,
  versions:[],draft:{at:Date.now(),workspace:snapshot(workspace)}};
 data.programs.push(program);
 return program;
}

export function differs(a:Workspace,b:Workspace){
 // The display language is a browser preference, not a change to the skating plan.
 return serializeWorkspace({...a,locale:b.locale})!==serializeWorkspace(b);
}
/** Keep the state of a program before another program opens. This does not create a version. */
export function keepDraft(program:SavedProgram,workspace:Workspace){
 const version=latest(program);
 if(version&&!differs(workspace,version.workspace))delete program.draft;
 else if(!program.draft||differs(workspace,program.draft.workspace))program.draft={at:Date.now(),workspace:snapshot(workspace)};
}
/** Only an explicit save creates a version. */
export function saveVersion(program:SavedProgram,workspace:Workspace){
 const version=latest(program);
 if(!version||differs(workspace,version.workspace))program.versions.push({at:Date.now(),workspace:snapshot(workspace)});
 delete program.draft;
}
