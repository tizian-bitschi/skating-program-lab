import {renameProgram} from './picker';
import {selectCategory} from './category';
import {checkText,tapUncovered} from './control-bounds';
import {readFile} from 'node:fs/promises';
import {expect,test,type Page} from '@playwright/test';
import {add,editProgram,openPlanner,openPicker} from './picker';
import {libraryKey,parseLibrary} from '../src/library';

async function openSheet(page:Page){
 await page.getByTestId('program-menu').press('Enter');
 await page.getByTestId('open-training').press('Enter');
 await expect(page.getByRole('heading',{name:'Training sheet'})).toBeFocused();
}

test('Winter exports the edited Bronze draft in skating order',async({page},info)=>{
 await openPlanner(page);
 for(const code of ['1Lz','SSpB','ChSq1'])await add(page,code);
 const assessment=page.getByTestId('assessment');
 await expect(assessment).toContainText('5.40');
 await renameProgram(page,'Winter');
 const menu=page.getByTestId('program-menu');
 await menu.click();
 await page.getByTestId('save-version').click();
 await expect(menu).toBeFocused();
 await editProgram(page,1);
 await page.getByTestId('program-entry').nth(1).getByLabel('Level').selectOption({label:'SSp1'});
 await expect(assessment).toContainText('5.70');
 const versions=async()=>parseLibrary(await page.evaluate(key=>localStorage.getItem(key)!,libraryKey)).programs[0].versions;
 const saved=await versions();
 expect(saved).toHaveLength(1);
 expect(saved[0].workspace.entries.map(e=>e.code)).toEqual(['1Lz','SSpB','ChSq1']);
 const sheet=page.getByRole('article');
 const lutz=['1Lz','Lutz','0.60'];
 const spin=['SSp1','Sit spin · Level 1','1.60'];
 const choreo=['ChSq1','Choreographic sequence','3.50'];
 async function verify(rows:string[][]){
  await expect(sheet).toContainText('Winter');
  await expect(sheet).toContainText('Adult Bronze · 2026/27');
  await expect(sheet).toContainText('Compliant');
  await expect(sheet).toContainText('Base value 5.70');
  await expect(sheet.getByRole('listitem')).toHaveCount(3);
  for(const [i,row] of rows.entries()){
   await expect(sheet.getByRole('listitem').nth(i).locator(':scope > *')).toHaveText([String(i+1),...row]);
  }
 }
 for(const [i,rows] of [[lutz,spin,choreo],[spin,lutz,choreo]].entries()){
  if(i){
   await page.setViewportSize({width:320,height:568});
   await editProgram(page,1);
   await page.getByRole('button',{name:'Move up'}).click();
   await menu.focus();
   await page.evaluate(()=>scrollTo(0,100));
  }
  const position=await page.evaluate(()=>scrollY);
  if(i)expect(position).toBeGreaterThan(0);
  await openSheet(page);
  await verify(rows);
  if(!i){
   await page.screenshot({path:info.outputPath('training.png')});
   await page.setViewportSize({width:390,height:844});
   await page.screenshot({path:info.outputPath('phone-training.png')});
   await page.setViewportSize({width:1280,height:800});
  }
  await page.getByRole('button',{name:'Print / PDF'}).press('Enter');
  await expect(page.locator('.app-toast')).toContainText('Print requested');
  await page.emulateMedia({media:'print'});
  await expect(page.getByRole('button')).toHaveCount(0);
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await verify(rows);
  if(!i)await page.screenshot({path:info.outputPath('print.png')});
  await page.emulateMedia({media:'screen'});
  const file=page.waitForEvent('download');
  await page.getByTestId('download-plan').press('Enter');
  expect(await readFile(await (await file).path(),'utf8')).toEqual([
   'Winter','Adult Bronze · 2026/27','Compliant','',
   ...rows.map((row,index)=>[String(index+1)+'.',...row].join('  ')),'','Base value 5.70'
  ].join('\n'));
  if(i)await page.getByRole('button',{name:'Back to program',exact:true}).press('Enter');
  else await page.goBack();
  await expect(menu).toBeFocused();
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(position);
  await expect(page.getByTestId('program-entry').locator('code')).toHaveText(rows.map(row=>row[0]));
  expect(await versions()).toEqual(saved);
 }
});

test.describe('training on touch screens',()=>{
 test.use({hasTouch:true});
 test('an incomplete Gold sequence stays readable and read-only in each language',async({page})=>{
  await openPlanner(page);
  await selectCategory(page,'Adult Gold');
  await openPicker(page);
  const code='1Lz+1A+1A+SEQ';
  await page.getByTestId('element-query').fill(code);
  await page.getByRole('button',{name:'Add connection '+code}).click();
  await page.getByTestId('close-element-picker').click();
  await openSheet(page);
  const sheet=page.getByRole('article');
  await expect(sheet).toContainText('Incomplete');
  await expect(sheet).toContainText('2.80');
  await page.keyboard.press('Control+z');
  await expect(sheet.locator('code')).toHaveText(code);
  await expect(page.getByLabel('Category')).toBeHidden();
  for(const [locale,title,back] of [['de','Trainingsblatt','Zur Kür'],['ru','Лист тренировки','К программе'],['en','Training sheet','Back to program']]){
   await page.getByLabel('Language').selectOption(locale);
   for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>scrollTo(0,0));
    await checkText(page.getByRole('heading',{name:title}));
    const row=sheet.getByRole('listitem');
    await row.evaluate(el=>el.scrollIntoView({block:'center'}));
    await checkText(row);
    expect(await row.locator('code').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(20);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.evaluate(()=>scrollTo(0,0));
    await tapUncovered(page.getByRole('button',{name:back,exact:true}));
    await page.getByTestId('program-menu').tap();
    await page.getByTestId('open-training').tap();
    await expect(page.getByRole('heading',{name:title})).toBeFocused();
   }
  }
 });
});
