import {expect,type Page} from '@playwright/test';

/** Change the category of the open program. A program with elements asks before the change. */
export async function selectCategory(page:Page,category:string|{id:string}){
 const control=page.getByTestId('category').or(page.locator('#area-sources button[aria-haspopup=dialog]')).locator('visible=true');
 let area='';
 if(!await control.count()){
  area=await page.locator('.planner-frame').getAttribute('data-panel')??'';
  await page.getByTestId('panel-program').click();
 }
 await control.click();
 const dialog=page.getByRole('dialog');
 const choice=typeof category==='object'?dialog.getByTestId('select-'+category.id):
  dialog.getByRole('button',{name:new RegExp('^(Select|Auswählen|Выбрать) · '+category+'$')});
 await choice.click();
 const convert=dialog.getByTestId('convert-category');
 await expect.poll(async()=>await dialog.count()===0||await convert.isVisible()).toBe(true);
 if(await convert.isVisible())await convert.click();
 await expect(dialog).toHaveCount(0);
 if(area)await page.getByTestId('panel-'+area).click();
}

/** Open the rules of the category of the open program from the program menu. */
export async function openRules(page:Page){
 if(!await page.locator('#area-program').isVisible())await page.getByTestId('panel-program').click();
 await page.getByTestId('program-menu').click();
 await page.getByTestId('menu-rules').click();
 const dialog=page.getByRole('dialog');
 await expect(dialog).toContainText('2026/27');
 return dialog;
}
