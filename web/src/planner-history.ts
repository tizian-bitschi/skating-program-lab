export interface PlannerState {
 planningPanel:string;comparison?:boolean;results?:boolean;versions?:string;
 fromConditions?:boolean;fromList?:boolean;[key:string]:unknown;
}
// Results and the comparison note that their parent view is the previous history entry.
export const resultsEntry=(state:object={}):PlannerState=>({...state,planningPanel:'suggestions',results:true,fromConditions:true});
export const comparisonEntry=(state:object={}):PlannerState=>({...state,planningPanel:'suggestions',results:true,comparison:true,fromList:true});
