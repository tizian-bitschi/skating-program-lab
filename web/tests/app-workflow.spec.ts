import {test, expect, type Page} from '@playwright/test';
import {openPicker, navigate, editProgram, setEnabled} from './picker';

async function add(page:Page,code:string){
 await openPicker(page);
 await page.getByTestId('add-'+code).click();
 await expect(page.getByRole('dialog')).toHaveCount(0);
}
test.beforeEach(async({page})=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
});
test('undo and redo restore order, removed entries, and the previous limit as one edit',async({page})=>{
 const rows=page.getByTestId('program-entry');
 const codes=rows.locator('code');
 await add(page,'1Lz');
 await add(page,'SSp1');
 await editProgram(page);
 await rows.first().getByRole('button',{name:'Move down'}).click();
 await expect(codes).toHaveText(['SSp1','1Lz']);
 await page.keyboard.press('Control+z');
 await expect(codes).toHaveText(['1Lz','SSp1']);
 await page.keyboard.press('Control+y');
 await expect(codes).toHaveText(['SSp1','1Lz']);
 await editProgram(page);
 await rows.first().getByRole('button',{name:'Remove',exact:true}).click();
 await expect(codes).toHaveText(['1Lz']);
 await page.getByTestId('undo').click();
 await expect(codes).toHaveText(['SSp1','1Lz']);
 await setEnabled(page,'Lz',false);
 await expect(codes).toHaveText(['SSp1']);
 await page.getByTestId('undo').click();
 await expect(page.getByTestId('fader-Lz')).not.toHaveValue('0');
 await expect(codes).toHaveText(['SSp1','1Lz']);
 await page.getByTestId('redo').click();
 await expect(page.getByTestId('fader-Lz')).toHaveValue('0');
 await expect(codes).toHaveText(['SSp1']);
 await expect(page.getByTestId('redo')).toBeDisabled();
});
test('a saved suggestion leaves the current draft unchanged and training exports the original order',async({page})=>{
 await add(page,'1Lz');
 await add(page,'SSp1');
 await page.getByTestId('complete-program').click();
 const first=page.getByTestId('result-details').first();
 await first.locator('summary').click({timeout:30000});
 await first.getByTestId('save-result-variant').click();
 await navigate(page,'library');
 await expect(page.getByTestId('library-program')).toHaveCount(1);
 await navigate(page,'training');
 await expect(page.locator('.sheet code')).toHaveText(['1Lz','SSp1']);
 await expect(page.locator('.sheet .total')).toContainText('2.20');
 const downloading=page.waitForEvent('download');
 await page.getByTestId('download-plan').click();
 const download=await downloading;
 const text=await (await import('node:fs/promises')).readFile(await download.path(),'utf8');
 expect(text).toMatch(/1Lz[\s\S]*SSp1[\s\S]*2\.20/);
 await navigate(page,'library');
 await page.getByTestId('library-open').click();
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await expect(page.getByTestId('assessment')).toContainText('Construction complies');
 await expect(page.getByTestId('undo')).toBeDisabled();
 await navigate(page,'suggestions');
 await expect(page.getByTestId('result-details')).toHaveCount(0);
});
test('phone Back closes the catalog and then returns to the previous tool',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await expect(page.getByTestId('panel-more')).toBeVisible();
 await navigate(page,'ability');
 await navigate(page,'program');
 await page.getByTestId('open-element-picker').click();
 await page.goBack();
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await expect(page.locator('#area-program')).toBeVisible();
 await page.goBack();
 await expect(page.locator('#area-ability')).toBeVisible();
 await page.goForward();
 await expect(page.locator('#area-program')).toBeVisible();
});
