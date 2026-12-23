<script setup lang="ts">
import {computed,ref} from 'vue';
import {axis,compactWidth,startY,tracing,tracingWidth,type Mark,type DrawnPattern} from './step-tracing';

const props=defineProps<{pattern:DrawnPattern,repeat:boolean,title:string,compact:boolean,codes:Record<Mark,string>,names:Record<Mark,string>}>();
const drawing=computed(()=>tracing(props.pattern,props.repeat));
const svg=ref<SVGSVGElement>();
const fullView=computed(()=>'0 0 '+tracingWidth+' '+drawing.value.height);
const view=computed(()=>props.compact?(axis-compactWidth/2)+' 0 '+compactWidth+' '+drawing.value.height:fullView.value);

function download(){
 if(!svg.value)return;
 const full=svg.value.cloneNode(true) as SVGSVGElement;
 full.setAttribute('viewBox',fullView.value);
 const xml=new XMLSerializer().serializeToString(full);
 const url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml;charset=utf-8'}));
 const link=document.createElement('a');
 link.href=url;
 link.download='steps-'+drawing.value.entry+'-'+drawing.value.exit+'.svg';
 link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
defineExpose({download});
</script>

<template>
 <svg ref="svg" xmlns="http://www.w3.org/2000/svg" role="img" :aria-label="title"
  :width="tracingWidth" :height="drawing.height" :viewBox="view"
  font-family="Arial, sans-serif" font-size="16" font-weight="600" fill="#122c3e">
  <title>{{title}}</title>
  <desc>{{[...drawing.labels.map(label=>label.edge+' '+names[label.step]),drawing.exit].join(' → ')}}</desc>
  <rect width="100%" height="100%" fill="#fff"/>
  <path v-if="pattern.placements" :d="'M'+axis+' '+startY+' V'+drawing.lastY" stroke="#97adb5" stroke-dasharray="4 5"/>
  <g :transform="'rotate(180 '+axis+' '+drawing.height/2+')'">
  <g stroke="#006956" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round">
   <path class="blade" :d="drawing.curve"/>
   <path v-for="(label,i) in drawing.labels" :key="i" class="step-mark" :d="label.mark" :transform="label.transform"/>
  </g>
  <circle :cx="axis" :cy="startY" r="4" fill="#006956"/>
  <path class="start-arrow" :d="'M'+(axis-7)+' '+(startY+8)+' l7 10 7 -10'" fill="#006956"/>
  <g :transform="'translate('+drawing.lastX+' '+drawing.lastY+')'">
   <path d="M-5 -6 L0 3 L5 -6" :transform="'rotate('+drawing.exitAngle+')'" fill="#006956"/>
  </g>
  </g>
  <g class="annotation">
   <text :x="axis" :y="drawing.height-7" text-anchor="middle">{{drawing.entry}}</text>
   <g v-for="(label,i) in drawing.labels" :key="i" :transform="'translate(0 '+(drawing.height-label.y)+')'">
    <template v-if="label.step!=='ChangeFoot'">
     <circle :cx="label.side<0?323:17" r="11" fill="#d8f4eb"/>
     <text :x="label.side<0?323:17" y="4.5" text-anchor="middle" fill="#005a4c" font-size="13">{{i+1}}</text>
    </template>
    <text class="code" font-size="15" :x="label.side<0?307:33" :text-anchor="label.side<0?'end':'start'" y="5">{{label.edge}} {{codes[label.step]}}</text>
   </g>
   <text :x="tracingWidth-drawing.lastX" y="19" text-anchor="middle">{{drawing.exit}}</text>
  </g>
 </svg>
</template>
