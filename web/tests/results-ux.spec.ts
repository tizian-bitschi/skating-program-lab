import {openPlanner} from './picker';
import {navigate} from './picker';
import {test,expect,searchScreens,checkSearchBounds} from './search-fixture';
import {openPicker,setEnabled} from './picker';

test('Bronze shortlist shows the different whole jumps before adoption',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 for(const code of ['CCSp1','CLSp1','ChSq1']){
  await openPicker(page);
  await page.getByTestId('element-query').fill(code);
  await page.getByTestId('add-'+code).click();
  await page.getByTestId('close-element-picker').click();
 }
 // With only Lutz off, Bronze has the eight layouts of bronzeLayouts.
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');await page.getByTestId('calculate').click();
 const cards=page.locator('.planning-search>.result-browser [data-result-id]');
 await expect(cards).toHaveCount(8,{timeout:20000});
 const rows=cards.locator('summary');
 await expect(rows).toHaveCount(8);
 await expect(cards.getByRole('checkbox')).toHaveCount(8);
 await expect(rows.filter({hasText:'1F+1Lo'})).toHaveCount(2);
 await expect(rows.filter({hasText:'CCSp1'})).toHaveCount(8);
 await cards.first().getByRole('checkbox').check();
 const proof=await page.getByTestId('search-maximum').textContent();
 await page.getByTestId('more-filters').locator('summary').click();
 await page.getByTestId('filter-spin').fill(' csp1 ');
 await expect(cards).toHaveCount(0);
 await page.getByTestId('filter-spin').fill(' ccsp1 ');
 await expect(cards).toHaveCount(8);
 await page.getByLabel('No jump combinations').check();
 await expect(cards).toHaveCount(0);
 await page.getByLabel('No jump combinations').uncheck();
 await page.getByTestId('filter-avoid').fill('Lz, 1A');
 await expect(cards).toHaveCount(8);
 await page.getByTestId('filter-avoid').fill('Lz, 1S');
 await expect(cards).toHaveCount(5);
 await expect(page.getByText('5 of 8 suggestions')).toBeVisible();
 await page.getByTestId('filter-avoid').fill('Lz, 1F');
 await expect(cards).toHaveCount(0);
 await page.getByTestId('filter-avoid').fill(' f ');
 await expect(cards).toHaveCount(0);
 await expect(page.getByText('No match. The filters check only the suggestions found. Change or reset the filters.')).toBeVisible();
 const reset=page.getByRole('button',{name:'Reset filters',exact:true});
 await expect(reset.locator('svg')).toHaveAttribute('aria-hidden','true');
 await reset.press('Enter');
 await expect(cards.first().getByRole('checkbox')).toBeChecked();
 await expect(page.getByTestId('search-maximum')).toHaveText(proof!);
 await expect(page.getByText('Suggestions found: 8')).toBeVisible();
 await expect(cards).toHaveCount(8);
 await page.getByTestId('sort').selectOption('nearest');
 await expect(rows.first()).toContainText('Connections: 1');
 await page.getByTestId('sort').selectOption('found');
 await cards.first().getByRole('checkbox').check();
 await expect(page.getByTestId('open-comparison')).toBeDisabled();
 await cards.last().getByRole('checkbox').check();
 await expect(page.getByRole('button',{name:'Deselect suggestion 1',exact:true})).toHaveCount(0);
 await page.getByTestId('result-filter').fill('1F');
 await page.getByRole('button',{name:'Deselect suggestion 1',exact:true}).click();
 await page.getByTestId('result-filter').clear();
 await expect(cards.first().getByRole('checkbox')).not.toBeChecked();
 await expect(cards.last().getByRole('checkbox')).toBeChecked();
 await cards.first().getByRole('checkbox').check();
 await page.setViewportSize({width:390,height:844});
 await navigate(page,'suggestions');
 await page.getByTestId('open-comparison').click();
 await expect(page.getByTestId('comparison-reference')).toHaveCount(0);
 await page.goBack();
 const include=page.getByRole('checkbox',{name:'Compare my program'});
 await expect(include).not.toBeChecked();
 await include.check();
 await expect(page.getByTestId('open-comparison')).toHaveText('Compare (3)');
 await page.getByTestId('open-comparison').click();
 const reference=page.getByTestId('comparison-reference');
 await expect(reference).toContainText('8.30 BV');
 await expect(reference).toContainText('+2.40');
 await reference.locator('summary').click();
 await expect(reference.locator('code')).toHaveText(['CCSp1','CLSp1','ChSq1']);
 const shared=page.getByTestId('comparison-shared');
 await expect(shared.locator('summary')).toHaveText('Common elements · 3');
 await expect(shared.locator('p')).toBeHidden();
 await shared.locator('summary').click();
 for(const code of ['CCSp1','CLSp1','ChSq1'])await expect(shared.locator('p')).toContainText(code);
 const strip=page.getByTestId('program-comparison').getByTestId('result-details').locator('summary');
 await expect(strip.locator('strong')).toHaveText(['Suggestion 1','Suggestion 8']);
 for(const summary of await strip.all())await expect(summary).toContainText(/1(F|Lo)/);
 await expect(strip.first()).not.toContainText('CCSp1');
 await expect(strip.first()).not.toContainText('ChSq1');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('filter includes jump parts across pages and preserves program numbers and selection',async({page})=>{
 let requestId='',revision=0;
 await page.route('**/api/v1/searches',route=>{
  ({requestId,revision}=route.request().postDataJSON());
  return route.fulfill({status:202,json:{id:'filter',accessToken:'fixture',requestId,revision}});
 });
 await page.route('**/api/v1/searches/filter',route=>route.fulfill({json:{}}));
 await page.route('**/api/v1/searches/filter/updates?*',route=>route.fulfill({json:{
  id:'filter',requestId,revision,status:'completed',phase:'terminal',confirmedCount:23,cursor:23,maximumBaseHundredths:100,
  results:Array.from({length:23},(_,index)=>({
   id:String(index),entries:[{elementKey:String(index),code:index===22?'1Lz+1Lo':'1T',requiredId:null}],
   assessment:{totalHundredths:100,elements:[{creditedHundredths:100,parts:[]}]}
  }))
 }}));
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 const calculate=page.getByTestId('calculate'),filter=page.getByTestId('result-filter');
 await navigate(page,'suggestions');await calculate.click();
 const cards=page.locator('.planning-search>.result-browser [data-result-id]');
 await cards.first().getByRole('checkbox').check();
 await filter.fill(' 1lO ');
 await expect(cards).toHaveCount(1);
 await expect(cards.locator('summary strong')).toHaveText('Suggestion 23');
 await cards.getByRole('checkbox').check();
 await page.getByTestId('open-comparison').click();
 await expect(page.locator('[data-testid=program-comparison] summary strong')).toHaveText(['Suggestion 1','Suggestion 23']);
 await page.getByTestId('close-comparison').click();
 await expect(filter).toHaveValue(' 1lO ');
 await page.getByTestId('search-settings').click();await calculate.click();
 await expect(filter).toHaveValue('');
 await expect(cards).toHaveCount(20);
});

test('restart clears an infeasible verdict while the next identity request is pending',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 for(let i=0;i<2;i++){
  await openPicker(page);
  await page.getByTestId('element-query').fill('SSp1');
  await page.getByTestId('add-SSp1').click();
  await page.getByTestId('close-element-picker').click();
 }
 const calculate=page.getByTestId('calculate'),status=page.locator('.planning-search>[role=status]').first();
 await navigate(page,'suggestions');await calculate.click();
 await expect(status).toContainText('No compliant program exists',{timeout:20000});
 await page.route('**/api/v1/searches/identity',()=>{});
 await navigate(page,'suggestions');await calculate.click();
 await expect(status).toContainText('Proving the maximum');
 await expect(status).not.toContainText('No compliant program exists');
});

test('stale suggestions show one warning and acknowledge an update before it returns',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 const calculate=page.getByTestId('calculate');
 await navigate(page,'suggestions');await calculate.click();
 await expect(page.locator('.planning-search')).toContainText('All highest-value variants found.',{timeout:20000});
 await setEnabled(page,'T',false);
 await navigate(page,'suggestions');
 await expect(page.getByTestId('search-stale')).toBeVisible();
 await expect(page.locator('.planning-search').getByText(/Outdated/)).toHaveCount(1);
 await expect(calculate).toHaveText('Calculate suggestions');
 await page.setViewportSize({width:1280,height:1080});
 await page.mouse.move(0,0);
 await page.screenshot({path:test.info().outputPath('stale.png')});
 await page.route('**/api/v1/searches/identity',()=>{});
 await navigate(page,'suggestions');await calculate.click();
 await expect(page.getByText('Proving the maximum…',{exact:true})).toBeVisible();
 await expect(page.getByTestId('adopt-result').first()).toBeDisabled();
});

test.describe('Suggestions found',()=>{
 test.use({hasTouch:true});
 test('localized totals and filter reset keep the selected program',async({page})=>{
  test.setTimeout(60000);
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  await setEnabled(page,'Lz',false);
  await navigate(page,'suggestions');
  let starts=0;
  page.on('request',r=>{if(r.url().endsWith('/api/v1/searches')&&r.method()==='POST')starts++;});
  await page.getByTestId('calculate').click();
  await expect(page.getByText('All highest-value variants found.')).toBeVisible({timeout:20000});
  const first=page.locator('.search-results').getByRole('checkbox').first();
  await first.check();
  const max=page.getByTestId('search-maximum');
  await expect(max).not.toContainText('+');
  for(const [locale,total,label] of [
   ['de','Gefundene Vorschläge','Filter zurücksetzen'],
   ['ru','Найденные варианты','Сбросить фильтры'],
   ['en','Suggestions found','Reset filters']
  ]){
   await page.getByLabel('Language').selectOption(locale);
   for(const [width,height] of [[320,568],[844,390],...searchScreens] as const){
    await page.setViewportSize({width,height});
    await page.getByTestId('result-filter').fill('absent');
    const reset=page.getByRole('button',{name:label,exact:true});
    const count=page.getByText(new RegExp('^'+total+': [1-9]'));
    await expect(count).toBeVisible();
    for(const element of [max,count,reset])await checkSearchBounds(element,width,height);
    expect((await reset.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    if(width===360||width===390)await reset.tap();
    else await reset.press('Enter');
    await expect(first).toBeChecked();
    await expect(count).toBeVisible();
   }
  }
  expect(starts).toBe(1);
  await page.locator('.search-results').getByRole('checkbox').nth(1).check();
  await page.getByTestId('open-comparison').click();
  await expect(page.getByTestId('comparison-reference')).toHaveCount(0);
 });
});

test('compact Bronze summaries keep both matching suggestion numbers',async({page},info)=>{
 test.setTimeout(60000);
 await page.setViewportSize({width:390,height:844});
 await openPlanner(page);
 const language=page.getByLabel('Language');
 await language.selectOption('de');
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 const cards=page.getByTestId('result-details'),filter=page.getByTestId('result-filter');
 await expect(cards).toHaveCount(8,{timeout:20000});
 const shot=async(name:string)=>{
  await page.screenshot({path:info.outputPath(name+'-phone.png')});
  // Keep the fixed navigation outside the list in the full-length capture.
  const height=await page.evaluate(()=>document.documentElement.scrollHeight);
  await page.setViewportSize({width:390,height});
  await page.screenshot({path:info.outputPath(name+'.png')});
  await page.setViewportSize({width:390,height:844});
 };
 await expect(page.locator('.confirmed')).toHaveText('Gefundene Vorschläge: 8');
 await expect(page.locator('.filters output')).toHaveCount(0);
 await shot('eight');
 const matching=cards.filter({hasText:'1F+1Lo'});
 const numbers=await matching.locator('summary strong').allInnerTexts();
 await filter.fill('1F+1Lo');
 await expect(cards).toHaveCount(2);
 await expect(cards.locator('summary strong')).toHaveText(numbers);
 const expected=['1S','1T'].map(jump=>['1F+1Lo','1F','1Lo',jump,'CCSp1','CLSp1','ChSq1'].sort().join(' '));
 const codes=await cards.locator('summary .codes').allInnerTexts();
 expect(codes.map(row=>row.split(' · ').sort().join(' ')).sort()).toEqual(expected.sort());
 await shot('filtered');
 const first=cards.first(),summary=first.locator('summary');
 await summary.press('Enter');
 await shot('expanded');
 expect.soft(await page.locator('.search-status').innerText()).not.toContain('Reihenfolge');
 expect.soft(await summary.innerText()).not.toContain('Sprungkombination');
 expect.soft(await page.locator('.filters output').innerText()).toBe('2 von 8 Vorschlägen');
 await summary.press('Enter');
 for(const [locale,action,count,type] of [
  ['de','Alle Elemente anzeigen','2 von 8 Vorschlägen','Sprungkombination'],
  ['en','Show all elements','2 of 8 suggestions','Jump combination'],
  ['ru','Показать все элементы','2 из 8 вариантов','Каскад прыжков']
 ]){
  await language.selectOption(locale);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,940]]){
   await page.setViewportSize({width,height});
   await expect(page.locator('.filters output')).toHaveText(count);
   await expect(page.getByTestId('search-maximum')).toHaveCount(1);
   for(const card of await cards.all()){
    const summary=card.locator('summary');
    await expect(summary.getByText(action)).toBeVisible();
    await expect(summary).not.toContainText(type);
    expect((await summary.locator('.codes').innerText()).split(' · ')).toHaveLength(7);
    expect((await checkSearchBounds(summary,width,height)).height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(summary).not.toHaveCSS('outline-style','none');
    const row=card.getByRole('listitem').filter({hasText:'1F+1Lo'});
    await expect(row.getByText(type,{exact:true})).toBeVisible();
    expect((await checkSearchBounds(row.getByRole('button'),width,height)).height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
   }
  }
 }
 await page.goBack();
 await expect(page.getByTestId('calculate')).toBeVisible();
 await page.goForward();
 await expect(filter).toHaveValue('1F+1Lo');
});

test('Bronze filter count stays provisional until all confirmed suggestions arrive',async({page},info)=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 let release!:()=>void;
 const held=new Promise<void>(resolve=>release=resolve);
 // Ask the real service for a small first page. Hold the next request.
 await page.route('**/api/v1/searches/*/updates?*',async route=>{
  const url=new URL(route.request().url());
  if(url.searchParams.get('after')!=='0'){
   await held;
   return route.continue();
  }
  url.searchParams.set('limit','2');
  await expect.poll(async()=>{
   const response=await route.fetch({url:url.href});
   return (await response.json()).status;
  },{timeout:15000}).toBe('completed');
  return route.continue({url:url.href});
 });
 await page.getByTestId('calculate').click();
 await expect(page.locator('.confirmed')).toHaveText('Suggestions found: 8',{timeout:20000});
 await expect(page.getByTestId('result-details')).toHaveCount(2);
 await page.getByTestId('result-filter').fill('CCSp1');
 const count=page.locator('.filters output');
 await page.screenshot({path:info.outputPath('pending-filter.png')});
 try{
  for(const [locale,label] of [['en','So far: 2 of 2 suggestions'],['de','Bisher: 2 von 2 Vorschlägen'],['ru','Пока: 2 из 2 вариантов']]){
   await page.getByLabel('Language').selectOption(locale);
   await expect(count).toHaveText(label);
  }
 }finally{release();}
 await page.getByLabel('Language').selectOption('en');
 await expect(count).toHaveText('8 of 8 suggestions');
 await expect(page.getByTestId('result-details')).toHaveCount(8);
});
