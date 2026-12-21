import {openPlanner} from './picker';
import {test, expect} from './search-fixture';
import {openAbility, openPicker, navigate, setEnabled} from './picker';

test('Silver solo preference yields a checked program when the maximum needs connections',async({page})=>{
 test.setTimeout(90000);
 await page.setViewportSize({width:390,height:844});
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('de');
 await page.getByLabel('Kategorie').selectOption({label:'Adult Silber'});
 await openAbility(page,'SSp');
 await page.locator('.batch-actions').getByText('Alle aus').click();
 await expect(page.getByTestId('fader-ChSp')).not.toBeChecked();
 for(const spin of ['SSp','USp']){
  const slider=page.getByTestId('fader-'+spin);
  await slider.press('ArrowUp');
  await slider.press('ArrowUp');
  await expect(slider).toHaveAttribute('aria-valuetext',/1$/);
 }
 await setEnabled(page,'A',false);
 await page.getByTestId('ability-solo').check();
 await page.getByTestId('discover-programs').click();
 const alternative=page.getByTestId('solo-alternative');
 await expect(alternative.getByTestId('solo-use')).toBeVisible({timeout:30000});
 await expect(alternative).toContainText('Für diese Variante ist kein Höchstwert nachgewiesen.');
 await expect(alternative.getByTestId('search-maximum')).toHaveCount(0);
 await expect(page.getByText('Keine passende Kür.')).toBeVisible();
 const codes=await alternative.locator('code').allTextContents();
 expect(codes).toContain('ChSq1');
 expect(codes).toContain('SSp1');
 expect(codes).toContain('USp1');
 expect(codes.every(code=>!code.includes('+')&&!code.includes('1A')&&code!=='ChSp1')).toBe(true);
 await page.getByLabel('Language').selectOption('en');
 await alternative.getByTestId('solo-use').click();
 await expect(page.getByTestId('assessment')).toContainText('Construction complies');
 await page.setViewportSize({width:390,height:1080});
 await page.mouse.move(0,0);
 await page.screenshot({path:test.info().outputPath('solo-used.png')});
 await page.setViewportSize({width:390,height:844});
 await page.getByTestId('undo-adoption').click();
 await navigate(page,'suggestions');
 await page.getByLabel('Language').selectOption('de');
 await alternative.getByTestId('solo-save').click();
 await navigate(page,'library');
 await expect(page.getByTestId('library-program')).toContainText('Solosprünge');
 await page.getByTestId('library-open').click();
 await expect(page.getByTestId('assessment')).toContainText('Regelkonform');
 await expect(page.getByTestId('program-entry').locator('code')).toHaveText(codes);
});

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
 await page.getByTestId('save-version').click();
 await navigate(page,'library');
 await page.locator('.toolbar input').fill('Second program');
 await page.getByTestId('library-new').click();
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
 await page.getByTestId('open-training').click();
 await expect(page.locator('.sheet')).toContainText('Compliant');
 await openPicker(page);
 await page.getByTestId('add-SSp1').click();
 await page.getByTestId('close-element-picker').click();
 await expect(page.getByTestId('assessment')).toContainText('Construction breaks');
 await page.getByTestId('open-training').click();
 await expect(page.locator('.sheet')).toContainText('Rule violation');
});
