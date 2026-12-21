import type {Locator,Page} from '@playwright/test';

export async function selectStepCondition(scope:Page|Locator,name:string,condition:'Off'|'Allowed'|'Required'){
 const row=scope.getByRole('group',{name,exact:true});
 await row.getByRole('button',{name:condition,exact:true}).click();
}
