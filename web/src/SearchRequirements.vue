<script setup lang="ts">
import {computed} from 'vue';
import type {Conflict} from './required-check';
import type {ProgramEntry} from './api';
import {keepForSuggestions,type Locale} from './i18n';

const props=defineProps<{
 entries:ProgramEntry[];
 conflicts:Conflict[];
 releasedIds:ReadonlySet<string>;
 entryName:(entry:ProgramEntry)=>string;
 locale:Locale;
 summary?:string;
}>();
defineEmits<{change:[id:string,required:boolean]}>();
const labels=computed(()=>({
 en:{rows:'Repeated too often in rows',whole:'Allow replacement of the whole connection',third:'Allow replacement of the third toe loop',conflict:'Allow replacement of one of these entries. This keeps your draft intact.',release:'Allow replacement',undo:'Undo release',
  help:'Required elements can move. Each connection stays together in the same jump order.'},
 de:{rows:'Zu oft in den Zeilen',whole:'Ganze Verbindung zum Austausch freigeben',third:'Dritten Toeloop zum Austausch freigeben',conflict:'Gib einen dieser Einträge zum Austausch frei. Dein Entwurf bleibt erhalten.',release:'Zum Austausch freigeben',undo:'Freigabe rückgängig machen',
  help:'Markierte Elemente können den Platz wechseln. Jede Verbindung bleibt mit derselben Sprungfolge erhalten.'},
 ru:{rows:'Слишком много повторов в строках',whole:'Разрешить замену всего каскада или комбинации',third:'Разрешить замену третьего тулупа',conflict:'Разрешите замену одного из этих элементов. Черновик сохранится.',release:'Разрешить замену',undo:'Отменить разрешение на замену',
  help:'Отмеченные элементы могут менять место. Каждый каскад и каждая комбинация сохраняют состав и порядок прыжков.'}
}[props.locale]));
function action(entry:ProgramEntry){
 if(!entry.retained)return labels.value.undo;
 if(entry.code==='1T' && props.conflicts.some(c=>c.code==='1T' && c.ids[2]===entry.id))return labels.value.third;
 if(entry.code.includes('+') && props.conflicts.some(c=>c.ids.includes(entry.id)))return labels.value.whole;
 return labels.value.release;
}
function positions(conflict:Conflict){
 return props.entries.flatMap((entry,i)=>conflict.ids.includes(entry.id)?[i+1]:[]).join(', ');
}
</script>
<template>
 <section class="requirements" :aria-label="keepForSuggestions[locale]">
  <h2>{{summary}}</h2>
  <p v-if="!conflicts.length">{{labels.help}}</p>
  <p v-for="conflict in conflicts" :key="conflict.code" role="alert">
   <strong>{{conflict.code}} · {{conflict.ids.length}}× · {{ labels.rows }} {{positions(conflict)}}.</strong> {{labels.conflict}}
  </p>
  <ol>
   <li v-for="(entry,index) in entries" :key="entry.id">
    <strong>{{index+1}} · {{entryName(entry)}} · <code>{{entry.code}}</code></strong>
    <label>
     <input type="checkbox" :checked="entry.retained" :aria-label="keepForSuggestions[locale]+' · '+(index+1)+' · '+entry.code"
      @change="$emit('change',entry.id,!entry.retained)">
     {{keepForSuggestions[locale]}}
    </label>
    <button v-if="entry.retained || releasedIds.has(entry.id)" @click="$emit('change',entry.id,!entry.retained)"
     :aria-label="action(entry)+' · '+(index+1)+' · '+entry.code">
     {{action(entry)}}
    </button>
   </li>
  </ol>
  <p v-if="conflicts.length">{{labels.help}}</p>
 </section>
</template>
<style scoped>
.requirements{overflow-wrap:anywhere}
[role=alert]{color:inherit;background:#fff2dc;padding:8px}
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
