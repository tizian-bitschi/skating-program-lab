import {selectCategory} from './category';
import type {Page} from '@playwright/test';
import {expect} from '@playwright/test';
/** Select the category in the New program dialog. */
export async function chooseNewCategory(page:Page,category='bronze'){
 const choice=page.getByTestId('new-category');
 await choice.selectOption((await choice.locator(`option[value*="${category}"]`).getAttribute('value'))!);
}
/** Create a program from the list. The name stays automatic if none is given. */
export async function newProgram(page:Page,name?:string,category='bronze'){
 await navigate(page,'library');
 await page.getByTestId('library-new').click();
 const dialog=page.getByRole('dialog');
 await chooseNewCategory(page,category);
 if(name)await dialog.getByRole('textbox').fill(name);
 await dialog.locator('button.primary').click();
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
}
/** Enter the planner from the start page. Open the last program or create an Adult Bronze program. */
export async function startPlanner(page:Page){
 await page.locator('#open-planner').click();
 const active=page.locator('.library .open[aria-current=true]');
 const create=page.getByTestId('library-new');
 await expect(active.or(create).or(page.getByRole('alert')).first()).toBeVisible();
 await expect(page.locator('.workspace[aria-busy=true]')).toHaveCount(0);
 if(await active.count())await active.click();
 else if(await create.isVisible()&&await create.isEnabled())await newProgram(page);
}
export async function openPlanner(page:Page,url='/'){
 await page.goto(url);
 if(await page.locator('#open-planner').count())await startPlanner(page);
}
export async function navigate(page:Page,panel:string){
 if(panel!=='library'&&await page.locator('#area-library').isVisible())await page.locator('.library .open[aria-current=true]').click();
 const area=page.locator('#area-'+panel);
 if(await area.isVisible())return;
 if(panel==='library')await page.getByTestId('my-programs').click();
 else if(panel==='exclusions'){
  await navigate(page,'ability');
  await page.getByTestId('ability-exclusions').click();
 }else if(panel==='training'){
  await navigate(page,'program');
  await page.getByTestId('program-menu').click();
  await page.getByTestId('open-training').click();
 }else{
  const target=page.getByTestId('panel-'+panel);
  await target.click();
  await expect(target).toHaveAttribute('aria-current','page');
 }
 await expect(area).toBeVisible();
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
/** Open an English planner with 1Lz, SSp1 and ChSq1. Adult Bronze gives 5.70 BV. */
export async function enterWinter(page:Page){
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 for(const code of ['1Lz','SSp1','ChSq1'])await add(page,code);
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
 if(await slider.getAttribute('role')==='switch'||await slider.getAttribute('type')==='radio'){expect(maximum).toBe(1);await slider.check();return;}
 const rotation=['Single','Double','Triple','Quadruple','Quintuple'];
 const jump=['T','S','Lo','F','Lz','A'].includes(id);
 const wanted=`Maximum: ${jump?rotation[maximum-1]:maximum===0?'Basic':maximum}`;
 await slider.press('Home');
 for(let step=0;step<6&&await slider.getAttribute('aria-valuetext')!==wanted;step++)await slider.press('ArrowUp');
 await expect(slider).toHaveAttribute('aria-valuetext',wanted);
}
export async function configureSilver(page:Page){
 await selectCategory(page,'Adult Silver');
 for(const kind of ['T','S','Lo','F','Lz','A'])await setMaximum(page,kind,1);
 for(const form of ['USp','SSp','CSp','LSp','CoSp','CUSp','CSSp','CCSp','CLSp','CCoSp','FUSp','FSSp','FCSp','FLSp','FCoSp','FCUSp','FCSSp','FCCSp','FCLSp','FCCoSp']){
  if(['USp','SSp','CSp','CCoSp'].includes(form))await setMaximum(page,form,['SSp','CCoSp'].includes(form)?1:0);
  else await setEnabled(page,form,false);
 }
 await setEnabled(page,'W',false);await setEnabled(page,'ChSp',false);
}

export async function openAbility(page:Page,id?:string){
 await navigate(page,'ability');
 if(id){
  const group=id.endsWith('Sp')&&id!=='ChSp'?'spin':['StSq','ChSp','ChSq'].includes(id)?'other':'jump';
  const button=page.getByTestId('ability-'+group);
  if(await button.getAttribute('aria-pressed')!=='true')await button.click();
 }
}

export function entryAction(page:Page,action:'specify-elements'|'complete-program'){
 return page.getByTestId(action==='specify-elements'?'panel-program':action);
}

export async function renameProgram(page:Page,name:string){
 await page.getByTestId('program-menu').click();
 await page.getByRole('button',{name:'Rename',exact:true}).click();
 const field=page.getByRole('dialog').getByRole('textbox');
 await field.fill(name);
 await field.press('Enter');
 await expect(field).toBeHidden();
}

export async function saveVersion(page:Page,name?:string){
 await navigate(page,'program');
 if(name)await renameProgram(page,name);
 await page.getByTestId('program-menu').click();
 await page.getByTestId('save-version').click();
 await navigate(page,'library');
}
/** Calculate and use the first suggestion. */
export async function adoptFirst(page:Page){
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 await page.getByTestId('adopt-result').first().click({timeout:20000});
 await expect(page.getByTestId('program-entry').first()).toBeVisible();
}
