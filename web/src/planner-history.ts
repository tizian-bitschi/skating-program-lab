export interface PlannerState {
 planningPanel:string;comparison?:boolean;results?:boolean;versions?:string;
 fromConditions?:boolean;fromList?:boolean;[key:string]:unknown;
}
// Results and the comparison note that their parent view is the previous history entry.
export const resultsEntry=(state:object={}):PlannerState=>({...state,planningPanel:'suggestions',results:true,fromConditions:true});
export const comparisonEntry=(state:object={}):PlannerState=>({...state,planningPanel:'suggestions',results:true,comparison:true,fromList:true});

// A return action goes back one entry. List the parent views below the view that was open.
export function plannerEntries({comparison,results,versions,...state}:PlannerState):PlannerState[]{
 if(comparison)return [...plannerEntries({...state,results:true}),comparisonEntry(state)];
 if(results)return [...plannerEntries(state),resultsEntry(state)];
 if(versions)return [state,{...state,versions}];
 return state.planningPanel==='sources'?[{...state,planningPanel:'suggestions'},state]:[state];
}
