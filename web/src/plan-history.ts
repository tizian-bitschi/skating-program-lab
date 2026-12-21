import { computed, shallowRef } from 'vue';
import { parseWorkspace, serializeWorkspace, type Workspace } from './workspace';

// One timeline for the open program. Language is a display preference.
export function usePlanHistory() {
  const past = shallowRef<string[]>([]);
  const future = shallowRef<string[]>([]);
  let current = '';

  function record(workspace: Workspace, action: 'edit'|'adoption' = 'edit') {
    const next = serializeWorkspace({...workspace, locale: 'en'});
    // An identical adoption must still undo independently of the previous edit.
    if (action === 'edit' && current === next) return false;
    if (current) past.value = [...past.value.slice(-99), current];
    current = next;
    future.value = [];
    return true;
  }
  function reset() {
    current = '';
    past.value = [];
    future.value = [];
  }
  function peek(redo:boolean){
    const value=(redo?future:past).value.at(-1);
    return value?parseWorkspace(value):undefined;
  }
  function move(redo: boolean) {
    const [from, to] = redo ? [future, past] : [past, future];
    const next = from.value.at(-1);
    if (!next) return;
    to.value = [...to.value, current];
    from.value = from.value.slice(0, -1);
    current = next;
    return parseWorkspace(next);
  }
  return {record, reset, move, peek, canUndo: computed(()=>past.value.length>0), canRedo: computed(()=>future.value.length>0)};
}
