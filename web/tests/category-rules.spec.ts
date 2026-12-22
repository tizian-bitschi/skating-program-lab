import {test,expect} from '@playwright/test';
import {openPlanner,add,setEnabled,navigate} from './picker';
import {openRules,selectCategory} from './category';

test('the category rules open from the program menu and keep the category',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 const header=page.getByRole('button',{name:'Category',exact:true});
 await expect(header).toContainText('Adult Bronze');
 await header.press('Enter');
 const dialog=page.getByRole('dialog');
 await expect(dialog.getByRole('heading')).toHaveText(['Category','Adult','Senior']);
 // The list contains only the six categories and the close button.
 await expect(dialog.getByRole('button')).toHaveCount(7);
 await page.keyboard.press('Escape');
 await expect(header).toBeFocused();
 await openRules(page);
 await expect(dialog.getByRole('heading').first()).toHaveText('Adult Bronze · 2026/27');
 await page.goBack();
 await expect(dialog).toHaveCount(0);
 await expect(page.getByTestId('program-menu')).toBeFocused();
 await expect(header).toContainText('Adult Bronze');
});

// Adult announcement (16 July 2026), pp. 8–11 and Sports Rules (12 June 2026), Rule 612.
test('six rule summaries distinguish required roles and category exceptions',async({page},info)=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await page.setViewportSize({width:390,height:844});
 await page.getByTestId('category').click();
 const dialog=page.getByRole('dialog');
 await dialog.screenshot({path:info.outputPath('categories.png')});
 await page.keyboard.press('Escape');
 const senior=['Required: Axel','80%','separate flying spin','level 4','Required: StSq and ChSq1','solo quintuples'];
 for(const [name,...facts] of [
  ['Adult Bronze','4 jump elements','Change of foot optional','Not allowed: flying entry','level 1','Not allowed: jump sequences','Optional: ChSq1'],
  ['Adult Silver','4 jump elements','Required: one nonflying','Optional: second spin','level 2','Optional: ChSq1'],
  ['Adult Gold','2T, 2S, 2Lo','Required: nonflying combination with change of foot','level 3','Optional: StSq through level 2'],
  ['Adult Masters','Required: Axel','flying spin without change of foot','Optional: StSq through level 4'],
  ['Senior Women',...senior],['Senior Men',...senior]
 ]){
  await selectCategory(page,name!);
  await openRules(page);
  await expect(dialog.getByRole('heading').first()).toHaveText(name+' · 2026/27');
  for(const fact of [...facts,'Euler','Maximum: 3 per jump kind','different abbreviations'])await expect(dialog).toContainText(fact);
  if(name==='Adult Silver')await dialog.screenshot({path:info.outputPath('silver-rules.png')});
  await dialog.getByRole('button',{name:'Close'}).click();
 }
});

test.use({hasTouch:true});
test('reading during a Bronze search preserves the eight optima until Silver is selected',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 // #208 case 7: all eight optima contain at least one solo Flip.
 await add(page,'1F');
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 const starts:string[]=[],stops:string[]=[];
 page.on('request',r=>{
  if(r.method()==='POST'&&r.url().endsWith('/api/v1/searches'))starts.push(r.url());
  if(r.method()==='DELETE')stops.push(r.url());
 });
 const created=page.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/api/v1/searches'));
 await page.getByTestId('calculate').click();
 const header=page.getByTestId('category');
 await navigate(page,'program');
 await openRules(page);
 const {id}=await (await created).json();
 const dialog=page.getByRole('dialog');
 await expect(dialog).toContainText('Change of foot optional');
 const cards=page.locator('.planning-search>.result-browser [data-result-id]');
 await expect(cards).toHaveCount(8,{timeout:20000});
 const ids=()=>cards.evaluateAll(rows=>rows.map(row=>row.getAttribute('data-result-id')));
 const original=await ids();
 await page.goBack();
 await expect(page.getByTestId('program-menu')).toBeFocused();
 await expect(header).toContainText('Adult Bronze');
 expect(await ids()).toEqual(original);
 expect(stops).toEqual([]);
 await navigate(page,'suggestions');
 await expect(page.getByTestId('search-maximum')).toContainText('10.70');
 await expect(page.getByTestId('adopt-result').first()).toBeEnabled();
 for(const card of [cards.first(),cards.nth(1)])await card.getByRole('checkbox').check();
 const compare=page.getByTestId('open-comparison');
 await expect(compare).toBeEnabled();
 await navigate(page,'program');
 await header.click();
 await dialog.getByRole('button',{name:'Select · Adult Silver'}).click();
 await dialog.getByTestId('convert-category').click();
 await expect(header).toBeFocused();
 await expect(header).toContainText('Adult Silver');
 await expect.poll(()=>stops).toEqual([starts[0]+'/'+id]);
 await navigate(page,'suggestions');
 await expect(page.getByTestId('search-stale')).toBeVisible();
 await expect(page.getByTestId('adopt-result').first()).toBeDisabled();
 await expect(compare).toBeDisabled();
 await expect(cards.first().getByRole('checkbox')).toBeDisabled();
 await cards.first().locator('summary').click();
 await expect(cards.first().getByTestId('save-result-variant')).toBeDisabled();
 const exclusion=cards.first().getByTestId('exclude-result').first();
 await expect(exclusion).toBeDisabled();
 await exclusion.press('Enter');
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('skating-c2-workspace')!).excludedConnections)).toEqual([]);
 await navigate(page,'program');
 await expect(page.getByTestId('program-entry').locator('code')).toHaveText(['1F']);
 await expect(page.getByTestId('assessment')).toContainText('Incomplete');
 await expect(page.getByTestId('assessment')).toContainText('Credited BV 0.50');
 await navigate(page,'ability');
 await expect(page.getByTestId('fader-Lz')).toHaveValue('0');
 expect(starts).toHaveLength(1);
});

test('rule actions fit and return on touch screens in all languages',async({page})=>{
 await openPlanner(page);
 for(const [locale,foot] of [['de','Fußwechsel erlaubt'],['en','Change of foot optional'],['ru','Смена ноги разрешена']] as const){
  await page.getByLabel('Language').selectOption(locale);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,920]]){
   await page.setViewportSize({width,height});
   await page.getByTestId('category').tap();
   const dialog=page.getByRole('dialog');
   await expect(dialog.getByRole('button')).toHaveCount(7);
   expect(await dialog.getByRole('button').evaluateAll(nodes=>nodes.every(el=>el.clientWidth>=el.scrollWidth&&el.getBoundingClientRect().height>=44))).toBe(true);
   await dialog.getByRole('button').first().tap();
   await expect(dialog).toHaveCount(0);
   await openRules(page);
   await expect(dialog).toContainText(foot);
   expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
   await dialog.getByRole('button').first().tap();
   await expect(dialog).toHaveCount(0);
  }
 }
});

test('only an explicit Waltz downgrade meets the Axel requirement in Masters and Senior',async({page})=>{
 await openPlanner(page);
 for(const [locale,exception,...names] of [
  ['en','W(1A<<) meets this requirement. W alone has no supported classification.','Adult Masters','Senior Women','Senior Men'],
  ['de','W(1A<<) erfüllt diese Pflicht. W allein kann der Planer nicht einordnen.','Adult Masters','Senior Frauen','Senior Männer'],
  ['ru','W(1A<<) выполняет это требование. Планировщик не распознаёт отдельный W.','Adult Мастерс','Сеньоры, женщины','Сеньоры, мужчины']
 ]){
  await page.getByLabel('Language').selectOption(locale);
  for(const name of names){
   await selectCategory(page,name!);
   const dialog=await openRules(page);
   await expect(dialog).toContainText(exception!);
   await dialog.getByRole('button').first().click();
   await expect(dialog).toHaveCount(0);
  }
 }
});
