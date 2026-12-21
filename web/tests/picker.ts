import type {Page} from '@playwright/test';
import {expect} from '@playwright/test';
export async function openPlanner(page:Page,url='/'){
 await page.goto(url);
 if(await page.locator('#open-planner').count())await page.locator('#open-planner').click();
}
export async function navigate(page:Page,panel:string){
 const target=page.getByTestId('panel-'+panel);
 await target.waitFor({state:'attached'});
 if(await target.getAttribute('aria-current')==='page')return;
 if(!await target.isVisible())await page.getByTestId('panel-more').click();
 await target.click();
 await expect(target).toHaveAttribute('aria-current','page');
}
export async function openPicker(page:Page){
 await navigate(page,'program');
 if(!await page.locator('.element-picker').evaluate((dialog:HTMLDialogElement)=>dialog.open))await page.getByTestId('open-element-picker').click();
}
export async function add(page:Page,code:string){
 await openPicker(page);
 await page.getByTestId('element-query').fill(code);
 await page.getByTestId('add-'+code).click();
 await page.getByTestId('close-element-picker').click();
}
export async function editProgram(page:Page,index=0){
 await navigate(page,'program');
 const toggle=page.getByTestId('program-entry').nth(index).locator('.entry-line');
 if(await toggle.getAttribute('aria-expanded')!=='true')await toggle.click();
}
export async function setEnabled(page:Page,id:string,enabled:boolean){
 await openAbility(page,id);
 const slider=page.getByTestId(`fader-${id}`);await expect(slider).toBeEnabled();
 await slider.press(enabled?'End':'Home');
 if(enabled)await expect(slider).not.toHaveValue('0');else await expect(slider).toHaveValue('0');
}
export async function setMaximum(page:Page,id:string,maximum:number){
 await openAbility(page,id);
 const slider=page.getByTestId(`fader-${id}`);await expect(slider).toBeEnabled();
 const rotation=['Single','Double','Triple','Quadruple','Quintuple'];
 const jump=['T','S','Lo','F','Lz','A'].includes(id);
 const wanted=`Maximum: ${jump?rotation[maximum-1]:maximum===0?'Basic':maximum}`;
 await slider.press('Home');
 for(let step=0;step<6&&await slider.getAttribute('aria-valuetext')!==wanted;step++)await slider.press('ArrowUp');
 await expect(slider).toHaveAttribute('aria-valuetext',wanted);
}
export async function configureSilver(page:Page){
 await page.getByLabel('Category').selectOption({label:'Adult Silver'});
 for(const kind of ['T','S','Lo','F','Lz','A'])await setMaximum(page,kind,1);
 for(const form of ['USp','SSp','CSp','LSp','CoSp','CUSp','CSSp','CCSp','CLSp','CCoSp','FUSp','FSSp','FCSp','FLSp','FCoSp','FCUSp','FCSSp','FCCSp','FCLSp','FCCoSp']){
  if(['USp','SSp','CSp','CCoSp'].includes(form))await setMaximum(page,form,['SSp','CCoSp'].includes(form)?1:0);
  else await setEnabled(page,form,false);
 }
 await setEnabled(page,'W',false);await setEnabled(page,'ChSp',false);
}

export async function openAbility(page:Page,id?:string){
 await navigate(page,'ability');
 const settings=page.locator('details.ability-settings');
 if(await settings.getAttribute('open')===null)await page.getByTestId('ability-summary').click();
 if(id){
  const group=id.endsWith('Sp')?'spin':['StSq','ChSp','ChSq'].includes(id)?'other':'jump';
  const button=page.getByTestId('ability-'+group);
  if(await button.getAttribute('aria-pressed')!=='true')await button.click();
 }
}

export function entryAction(page:Page,action:'specify-elements'|'complete-program'|'discover-programs'){
 return page.getByTestId(action==='specify-elements'?'panel-program':action);
}
