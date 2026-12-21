<script lang="ts">
export const pageSize=20;
</script>
<script setup lang="ts" generic="T extends {id:string}">
import ActionIcon from './ActionIcon.vue';
import {computed,nextTick,ref,watch} from 'vue';
import type {Locale} from './i18n';
const props=defineProps<{results:T[];locale:Locale}>();
const page=ref(0);
const labels=computed(()=>({en:{previous:'Previous programs',next:'Next programs',page:'Programs',number:'Page',confirmed:'confirmed'},de:{previous:'Vorherige Vorschläge',next:'Weitere Vorschläge',page:'Vorschläge',number:'Seite',confirmed:'bestätigt'},ru:{previous:'Предыдущие программы',next:'Следующие программы',page:'Программы',number:'Страница',confirmed:'подтверждено'}}[props.locale]));
const visible=computed(()=>props.results.slice(page.value*pageSize,(page.value+1)*pageSize));
watch(()=>props.results[0]?.id,()=>{page.value=0;});
const pageCount=computed(()=>Math.max(1,Math.ceil(props.results.length/pageSize)));
watch(pageCount,count=>{page.value=Math.min(page.value,count-1);});
const previous=ref<HTMLButtonElement>(),next=ref<HTMLButtonElement>();
async function move(delta:number){
 page.value+=delta;
 await nextTick();
 if(page.value===0)next.value?.focus();
 else if(page.value===pageCount.value-1)previous.value?.focus();
}
function jump(event:Event){const input=event.target as HTMLInputElement;if(input.validity.valid)page.value=Math.max(0,Math.min(pageCount.value-1,Number(input.value)-1));}
</script>
<template>
<div class="result-browser">
 <nav v-if="results.length>pageSize" class="result-pages" :aria-label="labels.page"><button ref="previous" :aria-label="labels.previous" class="result-icon" :disabled="page===0" @click="move(-1)"><ActionIcon name="previous"/></button><label><input :aria-label="labels.number" type="number" min="1" :max="pageCount" :value="page+1" @change="jump"></label><span>{{page*pageSize+1}}–{{Math.min((page+1)*pageSize,results.length)}} / {{results.length}} {{labels.confirmed}}</span><button ref="next" :aria-label="labels.next" class="result-icon" :disabled="(page+1)*pageSize>=results.length" @click="move(1)"><ActionIcon name="next"/></button></nav>

 <ol class="search-results" :start="page*pageSize+1"><li v-for="(result,index) in visible" :key="result.id" :data-result-id="result.id"><slot :result="result" :index="page*pageSize+index" /></li></ol>
</div>
</template>
