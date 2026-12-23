// Diagram notation and example tracings are linked in docs/guide/steps.md.
export const kinds=['ThreeTurn','Bracket','Rocker','Counter','Loop','Twizzle','Mohawk','Choctaw'] as const;
export type Step=typeof kinds[number];
export type Pattern={steps:Step[],states:string[],repeat:string[],placements?:('lobe'|'axis')[],code?:string,count?:number,number?:number};
/** A step or the change of foot at the end of a mirrored pass. */
export type Mark=Step|'ChangeFoot';
export type DrawnPattern=Omit<Pattern,'steps'>&{steps:Mark[]};

/** Add the change of foot if the pass does not end on the first edge of the next pass. */
export function withChangeFoot(pattern:Pattern):DrawnPattern{
 const {steps,states,repeat,placements}=pattern;
 const last=states[states.length-1];
 if(last===repeat[0])return pattern;
 return {...pattern,steps:[...steps,'ChangeFoot'],states:[...states,repeat[0]],repeat:[...repeat,states[0]],
  placements:placements&&[...placements,bow(last)===bow(repeat[0])?'lobe':'axis']};
}

export function glideBefore(pattern:DrawnPattern,index:number){
 return pattern.placements?.[index]==='axis' && pattern.placements[index-1]!=='lobe';
}

export const tracingWidth=340;
export const compactWidth=152;
export const axis=tracingWidth/2;
export const pitch=58;
export const startY=27;

function bow(edge:string){
 return ['LFO','LBI','RFI','RBO'].includes(edge)?-1:1;
}

// Draw the small turn in its local frame. Both ends and their tangents
// coincide with the surrounding circle. Positive x points towards its centre.
const halfMark=14;
function circleJoin(radius:number){
 const chord=Math.sqrt(radius*radius-halfMark*halfMark);
 return {inset:radius-chord,tangent:halfMark*radius/(radius+chord)};
}

function turnMark(step:Mark,radius:number,edge:string){
 const {inset,tangent}=circleJoin(radius);
 const start=`M${inset} -14`,end=`${inset} 14`;
 const enter=`0 -${tangent}`,leave=`0 ${tangent}`;
 switch(step){
  case 'ThreeTurn':
  case 'Bracket':{
   const cusp=step==='ThreeTurn'?9:-9;
   return `${start} C${enter} 0 -3 ${cusp} 0 C0 3 ${leave} ${end}`;
  }
  case 'Loop':return `${start} C${enter} 15 11 15 0 C15 -11 ${leave} ${end}`;
  case 'Twizzle':return `${start} Q${enter} 6 -7 Q-5 -3 0 0 Q6 4 -5 7 Q${leave} ${end}`;
  case 'Mohawk':return `${start} Q${enter} 4 2 M4 -2 Q${leave} ${end}`;
  case 'ChangeFoot':{
   // From an inside edge, the other foot is nearer to the centre.
   const side=edge.endsWith('I')?7:-7;
   return `${start} Q${enter} 0 5 M${side} -6 C${side} 3 ${leave} ${end}`;
  }
  default:throw new Error('Expected a turn on a lobe');
 }
}

// Travel left to right in this frame. The first lobe is above the crossing.
// Each end follows the tangent of its own arc, even for unequal free lobes.
function axisMark(step:Mark,entryRadius:number,exitRadius:number,edge:string){
 const entry=circleJoin(entryRadius),exit=circleJoin(exitRadius);
 const start=`M${-halfMark} ${-entry.inset} C${-entry.tangent} 0`;
 const end=`${exit.tangent} 0 ${halfMark} ${exit.inset}`;
 switch(step){
  case 'Rocker':
  case 'Counter':{
   const tip=step==='Rocker'?-9:9;
   return `${start} -4 0 0 ${tip} C4 0 ${end}`;
  }
  case 'Choctaw':
   // The entry foot keeps its curve to the end. The new foot starts inside the entry lobe.
   return `${start} 7 -1 17 -9 M-5 -17 C-4 -6 ${end}`;
  case 'ChangeFoot':{
   const side=edge.endsWith('I')?-6:6;
   return `${start} 0 0 5 0 M-6 ${side} C0 ${side} ${end}`;
  }
  default:throw new Error('Expected a turn on the axis');
 }
}

// A long free lobe needs a flatter central arc to keep the labels clear.
// Fit it tangent to two smaller circles centred on the axis at the ends.
// The distance between their centres equals the difference of the radii.
function lobe(height:number){
 const half=height/2;
 if(half<=pitch)return {radius:half,cap:0,joinX:0,joinY:0};
 const cap=pitch/2;
 const rise=half-cap;
 const distance=(rise*rise+cap*cap)/(2*cap);
 return {radius:distance+cap,cap,joinX:cap*(distance-cap)/distance,joinY:cap*(1-rise/distance)};
}

export function tracing(pattern:DrawnPattern,repeat:boolean){
 const edges=repeat?pattern.repeat:pattern.states;
 const crossings=[0];
 const heights=[startY];
 for(let i=1;i<edges.length;i++){
  heights.push(heights[i-1]+pitch*(glideBefore(pattern,i-1)?2:1));
  const crosses=pattern.placements?pattern.placements[i-1]==='axis':bow(edges[i-1])!==bow(edges[i]);
  if(crosses)crossings.push(i);
 }
 const lastAxis=crossings.at(-1)===pattern.steps.length;
 // After a final crossing show the exit to the crown of the next lobe.
 crossings.push(edges.length+(lastAxis?1:0));
 const lastY=heights[edges.length-1]+pitch;
 heights.push(lastY,lastY+pitch);
 const labels=[];
 let curve=`M${axis} ${startY}`;
 for(let j=1;j<crossings.length;j++){
  const from=crossings[j-1],to=crossings[j];
  const side=bow(edges[from]);
  const top=heights[from],bottom=heights[to];
  const {radius,cap,joinX,joinY}=lobe(bottom-top);
  const arc=(r:number,x:number,y:number)=>` A${r} ${r} 0 0 ${side<0?0:1} ${x} ${y}`;
  if(cap)curve+=arc(cap,axis+side*joinX,top+joinY);
  for(let i=from+1;i<to && i<edges.length;i++){
   const y=heights[i];
   const angle=Math.asin((y-(top+bottom)/2)/radius);
   const cx=axis+side*(Math.min(pitch,radius)-radius);
   const x=cx+side*radius*Math.cos(angle);
   const gap=Math.asin(halfMark/radius);
   const onCircle=(a:number)=>[cx+side*radius*Math.cos(a),(top+bottom)/2+radius*Math.sin(a)] as const;
   curve+=arc(radius,...onCircle(angle-gap))+' M'+onCircle(angle+gap).join(' ');
   const step=pattern.steps[i-1];
   labels.push({x,y,side,edge:edges[i-1],step,mark:turnMark(step,radius,edges[i-1]),
    transform:`translate(${x} ${y}) rotate(${side*angle*180/Math.PI}) scale(${-side} 1)`});
  }
  if(to>edges.length){
   curve+=arc(radius,axis+side*radius,top+radius);
   break;
  }
  if(cap)curve+=arc(radius,axis+side*joinX,bottom-joinY);
  if(to<edges.length){
   const next=lobe(heights[crossings[j+1]]-bottom);
   const entryRadius=cap||radius,exitRadius=next.cap||next.radius;
   const step=pattern.steps[to-1];
   curve+=arc(entryRadius,axis+side*halfMark,bottom-circleJoin(entryRadius).inset);
   curve+=` M${axis-side*halfMark} ${bottom+circleJoin(exitRadius).inset}`;
   labels.push({x:axis,y:bottom,side,edge:edges[to-1],step,
    mark:axisMark(step,entryRadius,exitRadius,edges[to-1]),transform:`translate(${axis} ${bottom}) scale(${-side} 1)`});
  }else curve+=arc(cap||radius,axis,bottom);
 }
 const exit=edges[edges.length-1];
 const lastX=lastAxis?axis+bow(exit)*pitch:axis;
 return {curve,labels,lastX,lastY,exitAngle:lastAxis?0:bow(exit)*90,height:lastY+29,entry:edges[0],exit};
}
