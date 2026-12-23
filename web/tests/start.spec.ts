import {openPatternTools} from './pattern-tools';
import {checkTarget,checkText,tapUncovered,useWideText} from './control-bounds';
import {test,expect} from '@playwright/test';
import {startPlanner} from './picker';

test('practice starts without a planner or library and Back restores focus',async({page})=>{
 const requests:string[]=[];
 page.on('request',r=>{if(r.url().includes('/api/'))requests.push(new URL(r.url()).pathname);});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 const practice=page.getByRole('button',{name:/Step generator/});
 await expect(practice).toBeVisible();
 await practice.press('Enter');
 await expect(page.getByLabel('Category')).toHaveCount(0);
 await page.getByRole('button',{name:'Generate pattern'}).click();
 await expect(page.getByRole('article')).toContainText('RFO');
 await expect(page.getByRole('button',{name:/Training note|Save version/})).toHaveCount(0);
 await page.goBack();
 await expect(practice).toBeFocused();
 expect(requests).toEqual(['/api/v1/step-patterns/count','/api/v1/step-patterns']);
 expect(await page.evaluate(()=>Object.keys(localStorage).filter(key=>/workspace|library|note/.test(key)))).toEqual([]);
});

test('Back closes help before leaving practice',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await page.locator('#open-steps').click();
 const help=page.getByRole('button',{name:'Help'});
 await help.press('Enter');
 await expect(page.getByRole('dialog')).toBeVisible();
 await page.goBack();
 await expect(help).toBeFocused();
 await page.goBack();
 await expect(page.locator('#open-steps')).toBeFocused();
});

test.describe('tool selection',()=>{
 test.use({hasTouch:true});
 for(const [language,planner,steps] of [
  ['de','Kürplaner','Schrittegenerator'],
  ['en','Program planner','Step generator'],
  ['ru','Планировщик программы','Генератор шагов']
 ]){
  test(`touch and keyboard access in ${language}`,async({page},info)=>{
   await page.goto('/');
   await page.getByLabel('Language').selectOption(language);
   for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]]){
    await page.setViewportSize({width,height});
    await expect(page.getByText('Skating Program Lab',{exact:true})).toBeVisible();
    for(const name of [planner,steps]){
     const entry=page.getByRole('button',{name:new RegExp(name)});
     await checkTarget(entry);
     await checkText(entry);
    }
    if(language==='en'&&(width===390||width===1280))
     await page.screenshot({path:info.outputPath('tools-'+width+'.png')});
    await page.locator('#open-steps').tap();
    await checkTarget(page.getByTestId('practice-home'));
    await checkTarget(page.getByLabel('Language'));
    await expect(page.getByLabel('Language')).toHaveValue(language);
    await page.getByTestId('practice-home').tap();
    await expect(page.locator('#open-steps')).toBeFocused();
    await page.locator('#open-planner').press('Enter');
    await expect(page.getByTestId('home')).toBeFocused();
    await expect(page.getByTestId('library-new')).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await checkTarget(page.getByTestId('home'));
    await checkText(page.getByTestId('home'));
    await checkTarget(page.getByLabel('Language'));
    await expect(page.getByLabel('Language')).toHaveValue(language);
    await page.goBack();
    await expect(page.locator('#open-planner')).toBeFocused();
   }
  });
 }
});

test('the planner restores the old workspace language unless a language was selected',async({page})=>{
 await page.goto('/');
 await startPlanner(page);
 await expect(page.getByTestId('workspace-storage')).toHaveAttribute('data-state','saved');
 await page.evaluate(()=>{
  const key='skating-c2-workspace';
  const workspace=JSON.parse(localStorage.getItem(key)!);
  localStorage.setItem(key,JSON.stringify({...workspace,locale:'ru'}));
  localStorage.removeItem('skating-c2-language');
 });
 await page.getByTestId('my-programs').click();
 await page.getByTestId('home').click();
 await page.reload();
 await page.locator('#open-planner').click();
 await expect(page.getByLabel('Language')).toHaveValue('ru');
 await page.getByTestId('home').click();
 await page.getByLabel('Language').selectOption('de');
 await page.reload();
 await page.locator('#open-planner').click();
 await expect(page.getByTestId('library-new')).toHaveText('Neue Kür');
 await expect(page.getByLabel('Language')).toHaveValue('de');
});

test('desktop help shows its label on hover and keyboard focus in both views',async({page})=>{
 await page.setViewportSize({width:1280,height:940});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('de');
 await page.locator('#open-steps').click();
 const help=page.getByRole('button',{name:'Hilfe'});
 const label=()=>help.evaluate(button=>getComputedStyle(button,'::after').content);
 for(const view of ['settings','pattern']){
  if(view==='pattern'){
   await page.getByRole('button',{name:'Folge erzeugen'}).click();
   await expect(page.getByRole('article')).toBeVisible();
  }
  await help.hover();
  await expect.poll(label).toBe('"Hilfe"');
  await page.mouse.move(0,0);
  await help.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(help).toBeFocused();
  await expect.poll(label).toBe('"Hilfe"');
 }
});

test('both practice passes and tools fit a 320px phone with wide text',async({page})=>{
 await page.setViewportSize({width:320,height:780});
 await page.goto('/');
 await useWideText(page);
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await page.getByRole('button',{name:'Generate pattern'}).click();
 await expect(page.getByRole('article')).toBeVisible();
 await openPatternTools(page);
 for(const button of await page.locator('#pattern-tools button').all()){
  await checkTarget(button);
  await checkText(button);
 }
 await page.keyboard.press('Escape');
 for(const button of await page.locator('.pattern-bar button,.passes button').all()){
  await checkTarget(button);
  await checkText(button);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test.describe('short phone practice',()=>{
 test.use({hasTouch:true,viewport:{width:320,height:568}});
 for(const [locale,create,download] of [
  ['de','Folge erzeugen','SVG speichern'],
  ['en','Generate pattern','Download SVG'],
  ['ru','Составить связку','Скачать SVG']
 ]){
  test(`generate and download by touch at 320x568 in ${locale}`,async({page})=>{
   await page.goto('/');
   await useWideText(page);
   await page.getByLabel('Language').selectOption(locale);
   await page.locator('#open-steps').tap();
   await tapUncovered(page.getByRole('button',{name:create,exact:true}));
   await expect(page.getByRole('article')).toContainText('RFO');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
   await openPatternTools(page);
   const [file]=await Promise.all([
    page.waitForEvent('download'),
    tapUncovered(page.getByRole('button',{name:download,exact:true}))
   ]);
   expect(file.suggestedFilename()).toMatch(/\.svg$/);
   expect(await file.failure()).toBeNull();
  });
 }
});

test('the practice back arrow shows its local name on hover and keyboard focus',async({page},info)=>{
 await page.setViewportSize({width:320,height:568});
 await page.goto('/');
 await page.locator('#open-steps').click();
 const home=page.getByTestId('practice-home');
 for(const [language,name,option] of [['de','Startseite','Deutsch'],['en','Start page','English'],['ru','На главную','Русский']]){
  await page.getByLabel('Language').selectOption(language);
  const languageControl=page.getByLabel('Language');
  await expect(languageControl.locator('option:checked')).toHaveText(language.toUpperCase());
  await expect(languageControl.locator('option:checked')).toHaveAccessibleName(option);
  await checkTarget(languageControl);
  await expect(home).toHaveAccessibleName(name);
  const label=home.getByText(name,{exact:true});
  await home.hover();
  await expect(label).toBeVisible();
  await checkText(label);
  await page.mouse.move(0,0);
  await expect(label).toBeHidden();
  await home.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(home).toBeFocused();
  await expect(label).toBeVisible();
  await checkText(label);
  const box=(await label.boundingBox())!;
  expect(box.y+box.height).toBeLessThanOrEqual((await page.locator('#pattern-settings').boundingBox())!.y);
  if(language==='en')await page.screenshot({path:info.outputPath('practice-back.png')});
  await page.keyboard.press('Tab');
  await expect(label).toBeHidden();
 }
});
