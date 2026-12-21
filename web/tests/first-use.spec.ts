import {openPlanner} from './picker';
import {test, expect} from './search-fixture';
import {navigate, openPicker} from './picker';

test('the picker preserves list position and distinguishes spin levels in all languages',async({page})=>{
 await page.setViewportSize({width:375,height:810});
 await openPlanner(page);
 for(const [locale,level,base] of [['de','Level 1','Level B'],['en','Level 1','Basic level'],['ru','Уровень 1','Базовый уровень']]){
  await page.getByLabel('Language').selectOption(locale);
  await page.getByTestId('open-element-picker').click();
  const list=page.getByTestId('repertoire');
  await expect(list.locator('li').filter({has:page.getByTestId('add-SSp1')})).toContainText(level);
  await expect(list.locator('li').filter({has:page.getByTestId('add-SSpB')})).toContainText(base);
  const target=page.getByTestId('add-SSp1');
  await target.evaluate(e=>e.scrollIntoView({block:'center'}));
  const top=await list.evaluate(e=>e.scrollTop);
  expect(top).toBeGreaterThan(0);
  await target.click();
  await expect.poll(()=>list.evaluate(e=>e.scrollTop)).toBe(top);
  await page.getByTestId('close-element-picker').click();
 }
 await expect(page.getByTestId('program-entry').locator('code')).toHaveText(['SSp1','SSp1','SSp1']);
});

test('connection type and selected program survive language changes',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await page.getByLabel('Category').selectOption({label:'Adult Gold'});
 for(const [code,de,en,ru] of [
  ['1Lz+1Lo','Sprungkombination','Jump combination','Каскад прыжков'],
  ['1Lz+1A+SEQ','Sprungsequenz','Jump sequence','Комбинация прыжков']
 ]){
  for(const [locale,label] of [['de',de],['en',en],['ru',ru]]){
   await page.getByLabel('Language').selectOption(locale);
   await openPicker(page);
   await page.getByTestId('element-query').fill(code);
   const item=page.locator('.connection-builder div').filter({has:page.locator('.jump-kind'),hasText:code});
   await expect(item.locator('.jump-kind')).toHaveText(label);
   if(locale==='ru')await item.locator('button').click();
   await page.keyboard.press('Escape');
  }
 }
 const rows=page.getByTestId('program-entry');
 await expect(rows.locator('code')).toHaveText(['1Lz+1Lo','1Lz+1A+SEQ']);
 for(const locale of ['de','en','ru']){
  await page.getByLabel('Language').selectOption(locale);
  await expect(rows.locator('code')).toHaveText(['1Lz+1Lo','1Lz+1A+SEQ']);
  await expect(page.getByTestId('assessment')).toContainText(locale==='en'?'2.80':'2,80');
 }
});

test('a coach can keep two named drafts and see the current category before saving a version',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await openPicker(page);
 await page.getByTestId('add-1Lz').click();
 await page.getByTestId('close-element-picker').click();
 await page.locator('.work-title input').fill('Mia');
 await page.getByTestId('program-menu').click();
 await page.getByTestId('save-version').click();
 await navigate(page,'library');
 await page.getByTestId('library-new').click();
 await page.getByRole('dialog',{name:'New program'}).getByRole('textbox').fill('Second program');
 await page.getByRole('dialog',{name:'New program'}).getByRole('textbox').press('Enter');
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await page.getByLabel('Category').selectOption({label:'Adult Silver'});
 await page.locator('.work-title input').fill('Lea');
 await openPicker(page);
 await page.getByTestId('add-1A').click();
 await page.getByTestId('close-element-picker').click();
 await navigate(page,'library');
 const programs=page.getByTestId('library-program');
 const active=programs.filter({hasText:'Lea'});
 await expect(active).toContainText('Adult Silver');
 await expect(active).toContainText('1A');
 await expect(programs.filter({hasText:'Mia'})).toContainText('1Lz');
 await active.getByTestId('library-open').click();
 await expect(page.getByTestId('program-entry')).toContainText('1A');
});

test('the training sheet follows the live check after an edit',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 for(const code of ['1Lz','SSp1','ChSq1']){
  await openPicker(page);
  await page.getByTestId('add-'+code).click();
  await page.getByTestId('close-element-picker').click();
 }
 await expect(page.getByTestId('assessment')).toContainText('Construction complies');
 await page.getByTestId('program-menu').click();
 await page.getByTestId('open-training').click();
 await expect(page.locator('.sheet')).toContainText('Compliant');
 await openPicker(page);
 await page.getByTestId('add-SSp1').click();
 await page.getByTestId('close-element-picker').click();
 await expect(page.getByTestId('assessment')).toContainText('Construction breaks');
 await page.getByTestId('program-menu').click();
 await page.getByTestId('open-training').click();
 await expect(page.locator('.sheet')).toContainText('Rule violation');
});
