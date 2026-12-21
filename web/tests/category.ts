import {expect,type Page} from '@playwright/test';

export async function selectCategory(page:Page,category:string){
 await page.getByTestId('category').click();
 const dialog=page.getByRole('dialog');
 const choice=!category.includes(' ')?dialog.getByTestId('select-'+category):
  dialog.getByRole('button',{name:new RegExp('^(Select|Auswählen|Выбрать) · '+category+'$')});
 await choice.click();
 await expect(dialog).toHaveCount(0);
}
