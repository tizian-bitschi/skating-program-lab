<script setup lang="ts">
import {computed} from 'vue';
import type {Conflict} from './required-check';
import type {ProgramEntry} from './api';
import {excessJump} from './manual-text';
import {keepForSuggestions,type Locale} from './i18n';

const props=defineProps<{
 entries:ProgramEntry[];
 conflicts:Conflict[];
 entryName:(entry:ProgramEntry)=>string;
 locale:Locale;
 summary?:string;
}>();
defineEmits<{change:[id:string,required:boolean]}>();
const help=computed(()=>({
 en:'The jump order stays the same in required combinations and sequences. Whole elements can change position.',
 de:'In markierten Kombis und Sequenzen bleibt die Sprungreihenfolge gleich. Ganze Elemente können den Platz wechseln.',
 ru:'В отмеченных каскадах и комбинациях порядок прыжков не меняется. Целые элементы могут менять место.'
}[props.locale]));
</script>
<template>
 <section class="requirements" :aria-label="keepForSuggestions[locale]">
  <h2>{{summary}}</h2>
  <p>{{help}}</p>
  <ol>
   <li v-for="(entry,index) in entries" :key="entry.id">
    <label>
     <input type="checkbox" :checked="entry.retained" :aria-label="keepForSuggestions[locale]+' · '+(index+1)+' · '+entry.code"
      @change="$emit('change',entry.id,!entry.retained)">
     <span>{{index+1}} · {{entryName(entry)}} · <code>{{entry.code}}</code>
      <strong v-for="conflict in conflicts.filter(c=>c.excessIds.includes(entry.id))" :key="conflict.code">{{excessJump[locale]}} · {{index+1}} · {{conflict.code}}</strong>
     </span>
    </label>
   </li>
  </ol>
 </section>
</template>
<style scoped>
.requirements{overflow-wrap:anywhere}
h2{font-size:1.05rem;margin:0}
p{margin:4px 0;color:var(--muted)}
ol{list-style:none;padding:0;margin:0 0 12px}
li{border-bottom:1px solid var(--line)}
label{display:flex;align-items:center;gap:12px;padding:8px;min-height:48px;cursor:pointer}
label:hover,label:focus-within{background:#e2f5ef}
input{flex:none;width:20px;height:20px;margin:0;accent-color:var(--accent)}
span strong{display:block;color:#894100}
</style>
