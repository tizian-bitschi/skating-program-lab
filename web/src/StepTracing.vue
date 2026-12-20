<script setup lang="ts">
import {computed,ref} from 'vue';
import {tracing,type Pattern} from './step-tracing';

const props=defineProps<{pattern:Pattern,repeat:boolean,title:string}>();
const drawing=computed(()=>tracing(props.pattern,props.repeat));
const svg=ref<SVGSVGElement>();

function download(){
 if(!svg.value)return;
 const xml=new XMLSerializer().serializeToString(svg.value);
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
  width="340" :height="drawing.height" :viewBox="'0 0 340 '+drawing.height"
  font-family="Arial, sans-serif" font-size="16" font-weight="600" fill="#122c3e">
  <title>{{title}}</title>
  <desc>{{[...drawing.labels.map(label=>label.code),drawing.exit].join(' → ')}}</desc>
  <rect width="100%" height="100%" fill="#fff"/>
  <path v-if="pattern.placements" :d="'M170 27 V'+(drawing.lastY-58)" stroke="#97adb5" stroke-dasharray="4 5"/>
  <g stroke="#006956" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round">
   <path :d="drawing.curve"/>
   <path v-for="(label,i) in drawing.labels" :key="i" :d="label.mark" :transform="label.transform"/>
  </g>
  <circle cx="170" cy="27" r="4" fill="#006956"/>
  <text x="170" y="17" text-anchor="middle">{{drawing.entry}}</text>
  <g v-for="(label,i) in drawing.labels" :key="i" :transform="'translate(0 '+label.y+')'">
   <line v-if="Math.abs(label.x-170)<40" :x1="label.side<0?109:231" :x2="label.x+label.side*15" stroke="#79919d" stroke-dasharray="2 3"/>
   <circle :cx="label.side<0?17:323" r="11" fill="#d8f4eb"/>
   <text :x="label.side<0?17:323" y="4.5" text-anchor="middle" fill="#005a4c" font-size="13">{{i+1}}</text>
   <text class="code" :x="label.side<0?33:307" :text-anchor="label.side<0?'start':'end'" y="5">{{label.code}}</text>
  </g>
  <g :transform="'translate('+drawing.lastX+' '+drawing.lastY+')'">
   <path d="M-5 -6 L0 3 L5 -6" fill="#006956"/>
   <text y="20" text-anchor="middle">{{drawing.exit}}</text>
  </g>
 </svg>
</template>
