// Diagram notation and example tracings are linked in docs/guide/steps.md.
export const kinds=['ThreeTurn','Bracket','Rocker','Counter','Loop','Twizzle','Mohawk','Choctaw'] as const;
export type Step=typeof kinds[number];
export type Pattern={steps:Step[],states:string[],repeat:string[],placements?:('lobe'|'axis')[]};

const codes:Record<Step,string>={
 ThreeTurn:'3',Bracket:'Br',Rocker:'Rk',Counter:'Ctr',Loop:'Loop',Twizzle:'Tw',Mohawk:'Mo',Choctaw:'Cho'
};

// Local coordinates follow the blade from top to bottom. Positive x points
// toward the centre of the entry curve. A foot change has two separate marks.
const inward='M0 -14 Q0 -3 9 0 Q0 3 0 14';
const outward='M0 -14 Q0 -3 -9 0 Q0 3 0 14';
const marks:Record<Step,string>={
 ThreeTurn:inward,Bracket:outward,Rocker:inward,Counter:outward,
 Loop:'M0 -14 C0 1 15 11 15 0 C15 -11 0 -1 0 14',
 Twizzle:'M0 -14 Q0 -8 6 -7 Q-5 -3 0 0 Q6 4 -5 7 Q0 8 0 14',
 Mohawk:'M0 -14 Q0 -3 4 2 M4 -2 Q0 3 0 14',
 Choctaw:'M0 -14 Q0 -4 5 2 M-5 -2 Q0 4 0 14'
};

const axis=170;
const pitch=58;
const startY=27;
// Left forward outside bows to the left when the drawing is read downwards.
// Changing foot, direction or edge reverses this orientation.
function bow(edge:string){
 return ['LFO','LBI','RFI','RBO'].includes(edge)?-1:1;
}

export function tracing(pattern:Pattern,repeat:boolean){
 const edges=repeat?pattern.repeat:pattern.states;
 const end=edges.length;
 const crossings=[0];
 for(let i=1;i<end;i++){
  const crosses=pattern.placements?pattern.placements[i-1]==='axis':bow(edges[i-1])!==bow(edges[i]);
  if(crosses)crossings.push(i);
 }
 crossings.push(end);

 // A free pattern can place several turns on the same lobe. Stretch one
 // half-wave between crossings so those turns stay on the same side.
 function point(i:number){
  const next=crossings.findIndex(n=>n>i);
  const a=crossings[next-1],b=crossings[next];
  const phase=Math.PI*(i-a)/(b-a);
  const side=bow(edges[a]);
  const x=axis+side*50*Math.sin(phase);
  const slope=side*50*Math.PI*Math.cos(phase)/((b-a)*pitch);
  const angle=Math.atan(slope);
  const dx=Math.sin(angle),dy=Math.cos(angle);
  const y=startY+i*pitch;
  return {x,y,angle,along:(distance:number)=>[x+distance*dx,y+distance*dy].join(' ')};
 }
 const first=point(0);
 let curve='M'+first.along(0);
 let control=first.along(20);
 const labels=pattern.steps.map((step,index)=>{
  const p=point(index+1);
  const side=bow(edges[index]);
  curve+=' C'+control+' '+p.along(-30)+' '+p.along(-14)+' M'+p.along(14);
  control=p.along(30);
  return {x:p.x,y:p.y,side,code:edges[index]+' '+codes[step],mark:marks[step],
   transform:`translate(${p.x} ${p.y}) rotate(${-p.angle*180/Math.PI}) scale(${-side} 1)`};
 });
 const lastY=startY+pitch*end;
 const lastAxis=crossings.at(-2)===end-1;
 const lastX=lastAxis?axis+bow(edges[end-1])*48:axis;
 curve+=' C'+control+' '+lastX+' '+(lastY-20)+' '+lastX+' '+lastY;
 return {curve,labels,lastX,lastY,height:lastY+29,entry:edges[0],exit:edges[end-1]};
}
