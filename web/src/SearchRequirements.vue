<script setup lang="ts">
import {computed} from 'vue';
import type {Conflict} from './required-check';
import type {ProgramEntry} from './api';
import {keepForSuggestions,type Locale} from './i18n';

const props=defineProps<{
 entries:ProgramEntry[];
 conflicts:Conflict[];
 entryName:(entry:ProgramEntry)=>string;
 locale:Locale;
 summary?:string;
}>();
defineEmits<{change:[id:string,required:boolean]}>();
const labels=computed(()=>({
 en:{rows:'Repeated too often in rows',excess:'Excess repetition',
  help:'The jump order stays the same in required combinations and sequences. Whole elements can change position.'},
 de:{rows:'Zu oft in den Zeilen',excess:'Zu oft wiederholt',
  help:'In markierten Kombis und Sequenzen bleibt die Sprungreihenfolge gleich. Ganze Elemente können den Platz wechseln.'},
 ru:{rows:'Слишком много повторов в строках',excess:'Лишний повтор',
  help:'В отмеченных каскадах и комбинациях порядок прыжков не меняется. Целые элементы могут менять место.'}
}[props.locale]));
function positions(conflict:Conflict){
 return props.entries.flatMap((entry,i)=>conflict.ids.includes(entry.id)?[i+1]:[]).join(', ');
}
</script>
<template>
 <section class="requirements" :aria-label="keepForSuggestions[locale]">
  <h2>{{summary}}</h2>
  <p>{{labels.help}}</p>
  <p v-for="conflict in conflicts" :key="conflict.code" role="alert">
   <strong>{{conflict.code}} · {{conflict.ids.length}}× · {{ labels.rows }} {{positions(conflict)}}.</strong>
  </p>
  <ol>
   <li v-for="(entry,index) in entries" :key="entry.id">
    <label>
     <input type="checkbox" :checked="entry.retained" :aria-label="keepForSuggestions[locale]+' · '+(index+1)+' · '+entry.code"
      @change="$emit('change',entry.id,!entry.retained)">
     <span>{{index+1}} · {{entryName(entry)}} · <code>{{entry.code}}</code>
      <strong v-if="conflicts.some(c=>c.excessIds.includes(entry.id))">{{labels.excess}}</strong>
     </span>
    </label>
   </li>
  </ol>
 </section>
</template>
<style scoped>
.requirements{overflow-wrap:anywhere}
[role=alert]{color:inherit;background:#fff2dc;padding:8px}
h2{font-size:1.05rem;margin:0}
p{margin:4px 0;color:var(--muted)}
ol{list-style:none;padding:0;margin:0 0 12px}
li{border-bottom:1px solid var(--line)}
label{display:flex;align-items:center;gap:12px;padding:8px;min-height:48px;cursor:pointer}
label:hover,label:focus-within{background:#e2f5ef}
input{flex:none;width:20px;height:20px;margin:0;accent-color:var(--accent)}
span strong{display:block;color:#894100}
</style>
