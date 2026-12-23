import {expect,type Page} from '@playwright/test';

/** On a phone, the tracing, legend and download actions are in a menu. */
export async function openPatternTools(page:Page){
 const menu=page.getByTestId('pattern-tools');
 // After a change of size, either the menu or the desktop button appears.
 await expect(async()=>{
  const compact=await page.evaluate(()=>matchMedia('(max-width: 1099px)').matches);
  await expect(menu).toBeVisible({visible:compact,timeout:200});
 }).toPass();
 if(await menu.isVisible())await menu.click();
}
