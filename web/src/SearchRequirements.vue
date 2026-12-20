<script setup lang="ts">
import {computed} from 'vue';
import type {ProgramEntry} from './api';
import type {Locale} from './i18n';

const props=defineProps<{
 entries:ProgramEntry[];
 entryName:(entry:ProgramEntry)=>string;
 locale:Locale;
 summary?:string;
}>();
defineEmits<{change:[id:string,required:boolean]}>();
const labels=computed(()=>({
 en:{keep:'Keep for suggestions',release:'Allow replacement',undo:'Undo release',
  help:'Required elements can move. Each connection stays together in the same jump order.'},
 de:{keep:'Für Vorschläge behalten',release:'Zum Austausch freigeben',undo:'Freigabe rückgängig machen',
  help:'Markierte Elemente können den Platz wechseln. Jede Verbindung bleibt mit derselben Sprungfolge erhalten.'},
 ru:{keep:'Оставить в вариантах',release:'Разрешить замену',undo:'Отменить разрешение на замену',
  help:'Отмеченные элементы могут менять место. Каждый каскад и каждая комбинация сохраняют состав и порядок прыжков.'}
}[props.locale]));
</script>
<template>
 <section class="requirements" :aria-label="labels.keep">
  <h2>{{summary}}</h2>
  <p>{{labels.help}}</p>
  <ol>
   <li v-for="(entry,index) in entries" :key="entry.id">
    <strong>{{index+1}} · {{entryName(entry)}} · <code>{{entry.code}}</code></strong>
    <label>
     <input type="checkbox" :checked="entry.retained" :aria-label="labels.keep+' · '+(index+1)+' · '+entry.code"
      @change="$emit('change',entry.id,!entry.retained)">
     {{labels.keep}}
    </label>
    <button @click="$emit('change',entry.id,!entry.retained)"
     :aria-label="(entry.retained?labels.release:labels.undo)+' · '+(index+1)+' · '+entry.code">
     {{entry.retained?labels.release:labels.undo}}
    </button>
   </li>
  </ol>
 </section>
</template>
<style scoped>
.requirements{overflow-wrap:anywhere}
h2{font-size:1.05rem;margin:0}
p{margin:4px 0;color:var(--muted)}
ol{list-style:none;padding:0;margin:0 0 12px}
li{display:flex;align-items:center;flex-wrap:wrap;gap:0 10px;padding:8px 0;border-bottom:1px solid var(--line)}
strong{flex:1 1 190px;min-width:0}
label,button{font-size:14px;min-height:44px}
label{display:flex;align-items:center;gap:6px;cursor:pointer}
input{width:20px;height:20px;margin:0}
@media(max-width:600px){
 strong,button{flex-basis:100%}
}
</style>
