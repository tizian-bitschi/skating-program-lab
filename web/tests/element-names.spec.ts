import {expect,test} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {add,navigate,openPicker,openPlanner,renameProgram} from './picker';
import {selectCategory} from './category';
import {checkTarget,checkText} from './control-bounds';

for(const [locale,lutz,spin,choreo,total] of [
 ['de','Lutz','Sitzpirouette · Level 1','Choreografische Sequenz','Basiswert 5,70'],
 ['en','Lutz','Sit spin · Level 1','Choreographic sequence','Base value 5.70'],
 ['ru','Лутц','Волчок · уровень 1','Хореографическая последовательность','Базовая стоимость 5,70']
] as const){
 test(`Bronze element names from catalog to print and download in ${locale}`,async({page},info)=>{
  await page.setViewportSize({width:390,height:844});
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  await renameProgram(page,'Winter');
  await page.getByLabel('Language').selectOption(locale);
  const codes=['1Lz','SSp1','ChSq1'];
  const names=[lutz,spin,choreo];
  const values=locale==='en'?['0.60','1.60','3.50']:['0,60','1,60','3,50'];
  await openPicker(page);
  const choice=page.getByTestId('add-1Lz');
  const sizes=[[320,568],[844,390],[1280,800],[390,844]];
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   await choice.evaluate(el=>el.scrollIntoView({block:'center'}));
   await checkTarget(choice);
  }
  const catalog=page.getByRole('dialog').getByRole('listitem').filter({has:choice});
  await expect(catalog.getByText(lutz,{exact:true})).toBeVisible();
  await expect(catalog).toContainText(values[0]);
  await choice.click();
  await page.getByTestId('close-element-picker').click();
  for(const code of codes.slice(1))await add(page,code);
  await expect(page.getByTestId('assessment').locator('strong')).toHaveText(total.slice(-4));
  const rows=page.locator('.entry-line');
  await expect(rows.locator('code')).toHaveText(codes);
  await expect(rows.locator('strong')).toHaveText(values);
  await expect(rows.first().locator('code + span')).toHaveText(lutz);
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   for(const row of await rows.all()){
    await row.evaluate(el=>el.scrollIntoView({block:'center'}));
    await checkText(row);
    await checkTarget(row);
   }
   const edges=await rows.locator('strong').evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().right));
   expect(Math.max(...edges)-Math.min(...edges)).toBeLessThan(1);
  }
  await page.evaluate(()=>scrollTo(0,0));
  await page.screenshot({path:info.outputPath('editor.png')});
  await navigate(page,'training');
  const sheet=page.locator('.sheet');
  await expect(sheet.locator('.total strong')).toHaveText(total.slice(-4));
  await page.screenshot({path:info.outputPath('sheet.png')});
  const [file]=await Promise.all([page.waitForEvent('download'),page.getByTestId('download-plan').press('Enter')]);
  await file.saveAs(info.outputPath('Winter.txt'));
  const text=await readFile(await file.path(),'utf8');
  expect.soft(text.split('\n').slice(4)).toEqual([...codes.map((code,i)=>[i+1+'.',code,names[i],values[i]].join('  ')),'',total]);
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   for(const row of await sheet.locator('li').all()){
    await row.scrollIntoViewIfNeeded();
    await checkText(row);
   }
  }
  await page.emulateMedia({media:'print'});
  await expect(sheet.locator('li code')).toHaveText(codes);
  await expect(sheet.locator('li strong')).toHaveText(values);
  expect.soft(await sheet.locator('li code + span').allTextContents()).toEqual(names);
  await page.emulateMedia({media:'screen'});
  await page.goBack();
  await expect(page.getByTestId('program-menu')).toBeFocused();
  await expect(rows.first()).toBeVisible();
  await navigate(page,'suggestions');
  const requirements=page.locator('.requirements li');
  await expect(requirements).toHaveCount(3);
  await page.screenshot({path:info.outputPath('conditions.png'),fullPage:true});
  await expect(requirements).toHaveText(codes.map((code,i)=>[i+1,names[i],code].join(' · ')));
 });
}

test('Bronze suggestion and comparison show each required name and credit',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('de');
 for(const code of ['1Lz','SSp1','ChSq1'])await add(page,code);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 const first=page.getByTestId('result-details').first();
 await first.locator('summary').click();
 expect.soft(await page.getByTestId('search-maximum').innerText()).toContain('Basiswert 5,70');
 const expected=[
  ['1Lz','Lutz','0,60'],
  ['SSp1','Sitzpirouette · Level 1','1,60'],
  ['ChSq1','Choreografische Sequenz','3,50']
 ];
 for(const [code,name,value] of expected){
  const item=first.getByRole('listitem').filter({has:page.getByText(code,{exact:true})});
  await expect(item.locator('strong')).toHaveText(value);
  expect.soft(await item.locator('.suggestion-element-heading span').innerText()).toBe(name);
 }
 await first.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('suggestion.png')});
 await page.locator('.result-browser [data-result-id]').first().getByRole('checkbox').check();
 await page.getByRole('checkbox',{name:'Meine Kür vergleichen'}).check();
 await page.getByTestId('open-comparison').click();
 const comparison=page.getByTestId('program-comparison');
 await expect(comparison.locator('.change').first()).toBeVisible();
 await page.screenshot({path:info.outputPath('comparison.png')});
 await expect(comparison.locator('.change').filter({hasText:/ BV/})).toHaveCount(0);
 const reference=page.getByTestId('comparison-reference');
 await reference.locator('summary').click();
 await reference.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('current.png')});
 expect.soft(await reference.locator('summary').innerText()).toContain('Basiswert 5,70');
 await expect(reference.locator('.suggestion-element-heading span')).toHaveText(expected.map(row=>row[1]));
 await expect(reference.locator('.suggestion-element-heading strong')).toHaveText(expected.map(row=>row[2]));
});

test('Gold distinguishes rotation classes in codes and spells out Euler',async({page})=>{
 await openPlanner(page);
 await selectCategory(page,'Adult Gold');
 await page.getByLabel('Language').selectOption('de');
 for(const code of ['1T','2T'])await add(page,code);
 await openPicker(page);
 const dialog=page.getByRole('dialog');
 await dialog.getByText('Kombis & Sequenzen').click();
 const next=(code:string)=>dialog.getByRole('button',{name:'Nächster Teil: '+code,exact:true});
 await expect(next('1T')).toHaveText('1T · Toeloop');
 await expect(next('2T')).toHaveText('2T · Toeloop');
 await expect(next('1Lz')).toHaveText('1Lz · Lutz');
 await next('1Lz').click();
 await expect(next('Eu')).toHaveText('Eu · Euler');
 await next('Eu').click();
 await next('1F').click();
 await dialog.getByRole('button',{name:'Hinzufügen 1Lz+Eu+1F',exact:true}).click();
 await page.goBack();
 await expect(page.locator('.entry-line code')).toHaveText(['1T','2T','1Lz+Eu+1F']);
 await expect(page.locator('.entry-line code + span')).toHaveText(['Toeloop','Toeloop','Lutz + Euler + Flip']);
});
