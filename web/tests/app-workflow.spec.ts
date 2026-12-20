import {test, expect, type Page} from '@playwright/test';
import {openPicker, navigate, editProgram, setEnabled} from './picker';
import {checkTarget,checkText} from './control-bounds';
import {readFile} from 'node:fs/promises';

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
 await rows.first().getByRole('button',{name:'Remove · 1 · SSp1',exact:true}).click();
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
test('a saved suggestion leaves the current draft unchanged and training exports the original order',async({page},info)=>{
 await page.setViewportSize({width:1440,height:940});
 await add(page,'1Lz');
 await add(page,'SSp1');
 await page.getByTestId('complete-program').click();
 const first=page.getByTestId('result-details').first();
 await first.locator('summary').click({timeout:30000});
 const draft=()=>page.evaluate(()=>localStorage.getItem('skating-c2-workspace'));
 const original=await draft();
 await first.getByRole('button',{name:'Make a copy · Suggestion 1'}).click();
 expect(await draft()).toBe(original);
 await navigate(page,'library');
 await expect(page.getByTestId('library-program')).toHaveCount(1);
 await expect(page.getByTestId('library-program')).toContainText('Personal conflicts: 0');
 await expect(page.getByText('Credited BV: 2.20',{exact:true})).toBeVisible();
 await page.screenshot({path:info.outputPath('variant.png'),fullPage:true});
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
 await page.getByRole('button',{name:'Practise steps'}).click();
 await page.getByRole('button',{name:'Generate pattern'}).click();
 const [svg]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download SVG'}).click()]);
 expect(svg.suggestedFilename()).toMatch(/\.svg$/);
 await navigate(page,'training');
 await expect(page.locator('.sheet code')).toHaveText(['1Lz','SSp1']);
 const [again]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download text'}).click()]);
 expect(again.suggestedFilename()).toMatch(/\.txt$/);
 expect(await readFile(await again.path(),'utf8')).toBe(text);
 expect(await saved()).toEqual(before);
 await navigate(page,'suggestions');
 await expect(first).toBeVisible();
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

test.describe('training sheet',()=>{
 test.use({hasTouch:true});
 const labels={
  de:['Trainingsblatt','Schritte üben','Folge erzeugen','Hilfe','Schließen','SVG speichern','Text herunterladen','Drucken / PDF'],
  en:['Training sheet','Practise steps','Generate pattern','Help','Close','Download SVG','Download text','Print / PDF'],
  ru:['Лист тренировки','Тренировать шаги','Составить связку','Справка','Закрыть','Скачать SVG','Скачать текст','Печать / PDF']
 };
 for(const [locale,words] of Object.entries(labels)){
  for(const [width,height] of [[320,800],[360,800],[390,844],[1280,800]] as const){
   test(`return from step practice ${locale} ${width}`,async({page})=>{
    await page.setViewportSize({width,height});
    const [sheet,practice,generate,help,close,svg,download,print]=words;
    const button=(name:string)=>page.getByRole('button',{name,exact:true});
    await add(page,'1Lz');
    const longSheet=locale==='de'&&width===360;
    if(longSheet)for(let i=0;i<11;i++)await add(page,'1T');
    await page.getByLabel('Language').selectOption(locale);
    const open=page.getByTestId('open-training');
    await expect(open).toHaveAccessibleName(sheet);
    await open.tap();
    const more=page.getByTestId('panel-more');
    if(width<1100)await more.tap();
    await expect(page.getByTestId('panel-training')).toHaveAccessibleName(sheet);
    if(width<1100)await page.keyboard.press('Escape');
    if(longSheet){
     await expect(page.getByRole('article').getByText('Toeloop 1',{exact:true})).toHaveCount(11);
     await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
    }
    for(const action of [button(print),button(download),button(practice)]){
     await checkTarget(action);
     await checkText(action);
     if(width<1100){
      const box=(await action.boundingBox())!;
      expect(box.y+box.height).toBeLessThanOrEqual((await page.getByRole('navigation').boundingBox())!.y);
     }
    }
    if(width!==390)await button(practice).focus();
    const offset=await page.evaluate(()=>scrollY);
    if(longSheet)expect(offset).toBeGreaterThan(0);
    if(width===390)await button(practice).tap();
    else await page.keyboard.press('Enter');
    await button(generate).tap();
    await expect(button(svg)).toBeVisible();
    if(width<1100){
     await checkTarget(button(help));
     await checkTarget(button(svg));
     await button(help).press('Enter');
     await checkTarget(button(close));
     await checkText(button(close));
     await button(close).press('Enter');
     await expect(button(help)).toBeFocused();
    }
    await page.goBack();
    await expect(button(practice)).toBeFocused();
    await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(offset);
   });
  }
 }
});
