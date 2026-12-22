import {renameProgram} from './picker';
import {openPlanner} from './picker';
import {test, expect, type Page} from '@playwright/test';
import {openPicker, navigate, editProgram, setEnabled} from './picker';
import {checkTarget,checkText} from './control-bounds';
import {readFile} from 'node:fs/promises';

async function add(page:Page,code:string){
 await openPicker(page);
 await page.getByTestId('add-'+code).click();
 await page.getByTestId('close-element-picker').click();
 await expect(page.getByRole('dialog')).toHaveCount(0);
}
test.beforeEach(async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
});
test('undo and redo restore order, deleted entries and limits independently',async({page})=>{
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
 await rows.first().getByRole('button',{name:'Remove · 1 · SSp1',exact:true}).click();
 await expect(codes).toHaveText(['1Lz']);
 await page.getByTestId('undo').click();
 await expect(codes).toHaveText(['SSp1','1Lz']);
 await setEnabled(page,'Lz',false);
 await expect(codes).toHaveText(['SSp1','1Lz']);await expect(rows.last()).toContainText('Conflicts with your limits');
 await page.keyboard.press('Control+z');
 await expect(page.getByTestId('fader-Lz')).not.toHaveValue('0');
 await expect(codes).toHaveText(['SSp1','1Lz']);
 await page.getByTestId('redo').click();
 await expect(page.getByTestId('fader-Lz')).toHaveValue('0');
 await expect(codes).toHaveText(['SSp1','1Lz']);await expect(rows.last()).toContainText('Conflicts with your limits');
 await expect(page.getByTestId('redo')).toBeDisabled();
});
test('a saved suggestion leaves the current draft unchanged and training exports the original order',async({page},info)=>{
 await page.setViewportSize({width:1440,height:940});
 await add(page,'1Lz');
 await add(page,'SSp1');
 await page.getByTestId('complete-program').click();
 await page.getByTestId('calculate').click();
 const first=page.getByTestId('result-details').first();
 await first.locator('summary').click({timeout:30000});
 const draft=()=>page.evaluate(()=>localStorage.getItem('skating-c2-workspace'));
 const original=await draft();
 const selected=page.locator('.result-browser').getByRole('checkbox').first();
 await selected.check();
 const copy=first.getByRole('button',{name:'Make a copy · Suggestion 1'});
 await copy.evaluate(button=>button.scrollIntoView({block:'center'}));
 const position=await page.evaluate(()=>scrollY);
 await copy.click();
 const dialog=page.getByRole('dialog',{name:'Make a copy'});
 await expect(dialog).toContainText('Suggestion 1');
 await dialog.getByRole('button',{name:'Cancel'}).click();
 await expect(copy).toBeFocused();
 await copy.click();
 await dialog.getByRole('textbox').fill('Final');
 await page.screenshot({path:info.outputPath('copy-suggestion.png')});
 await dialog.getByRole('textbox').press('Enter');
 await expect(copy).toBeFocused();
 await expect(selected).toBeChecked();
 expect(await page.evaluate(()=>scrollY)).toBe(position);
 expect(await draft()).toBe(original);
 await navigate(page,'library');
 const final=page.getByTestId('library-program').filter({hasText:'Final'});
 await expect(page.getByTestId('library-program')).toHaveCount(2);
 await expect(final).toContainText('No version yet');
 await expect(page.getByTestId('library-program').filter({hasText:'Final'})).toContainText('Credited BV: 10.20');
 await expect(page.getByTestId('library-program').filter({hasText:'Final'})).not.toContainText('Personal conflicts');
 await expect(page.getByTestId('library-program').filter({hasText:'Active'})).toContainText('1Lz · SSp1');
 await expect(page.getByText('Credited BV: 2.20',{exact:true})).toBeVisible();
 await page.mouse.move(0,0);
 await page.screenshot({animations:'disabled',path:info.outputPath('variant.png'),fullPage:true});
 await navigate(page,'training');
 await expect(page.locator('.sheet code')).toHaveText(['1Lz','SSp1']);
 await expect(page.locator('.sheet .total')).toContainText('2.20');
 const downloading=page.waitForEvent('download');
 await page.getByTestId('download-plan').click();
 const download=await downloading;
 const text=await readFile(await download.path(),'utf8');
 expect(text).toMatch(/1Lz[\s\S]*SSp1[\s\S]*2\.20/);
 const saved=()=>page.evaluate(()=>({...localStorage}));
 const before=await saved();
 await navigate(page,'library');
 await page.getByTestId('home').click();
 await page.locator('#open-steps').click();
 await page.getByRole('button',{name:'Generate pattern'}).click();
 const [svg]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download SVG'}).click()]);
 expect(svg.suggestedFilename()).toMatch(/\.svg$/);
 await page.getByTestId('practice-home').click();
 await page.locator('#open-planner').click();
 await navigate(page,'training');
 await expect(page.locator('.sheet code')).toHaveText(['1Lz','SSp1']);
 const [again]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download text'}).click()]);
 expect(again.suggestedFilename()).toMatch(/\.txt$/);
 expect(await readFile(await again.path(),'utf8')).toBe(text);
 expect(await saved()).toEqual({...before,'skating-steps':expect.any(String)});
 await navigate(page,'suggestions');
 await expect(first).toBeVisible();
 await navigate(page,'library');
 await final.getByTestId('library-open').click();
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await expect(page.getByTestId('assessment')).toContainText('Construction complies');
 await expect(page.getByTestId('undo')).toBeDisabled();
 await navigate(page,'suggestions');
 await expect(page.getByTestId('result-details')).toHaveCount(0);
});
test('phone Back closes the catalog and then returns to the previous tool',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await expect(page.getByTestId('panel-ability')).toBeVisible();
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

test.describe('training sheet',()=>{
 test.use({hasTouch:true});
 const labels={
  de:['Trainingsblatt','Schritte üben','Text herunterladen','Drucken / PDF'],
  en:['Training sheet','Practise steps','Download text','Print / PDF'],
  ru:['Лист тренировки','Тренировать шаги','Скачать текст','Печать / PDF']
 };
 for(const [locale,words] of Object.entries(labels)){
  for(const [width,height] of [[320,800],[360,800],[390,844],[1280,800]] as const){
   test(`training exports without a practice link ${locale} ${width}`,async({page})=>{
    await page.setViewportSize({width,height});
    const [sheet,practice,download,print]=words;
    const button=(name:string)=>page.getByRole('button',{name,exact:true});
    await add(page,'1Lz');
    const longSheet=locale==='de'&&width===360;
    if(longSheet)for(let i=0;i<11;i++)await add(page,'1T');
    const name='Winter'.repeat(16);
    await renameProgram(page,name);
    await page.getByTestId('program-menu').click();
    await page.getByTestId('save-version').click();
    await page.getByLabel('Language').selectOption(locale);
    await page.getByTestId('program-menu').tap();
    const open=page.getByTestId('open-training');
    await expect(open).toHaveAccessibleName(sheet);
    await open.tap();
    await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
    if(longSheet){
     await expect(page.getByRole('article').getByText('Toeloop',{exact:true})).toHaveCount(11);
     await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
    }
    for(const action of [button(print),button(download)]){
     await checkTarget(action);
     await checkText(action);
     if(width<1100){
      const box=(await action.boundingBox())!;
      expect(box.y+box.height).toBeLessThanOrEqual((await page.getByRole('navigation').boundingBox())!.y);
     }
    }
    await expect(button(practice)).toHaveCount(0);
    await page.goBack();
    await expect(page.getByTestId('program-menu')).toBeFocused();
   });
  }
 }
});
