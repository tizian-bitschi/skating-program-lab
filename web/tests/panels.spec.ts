import {openPlanner} from './picker';
import { entryAction, navigate } from './picker';
import {test,expect} from '@playwright/test';
import {editProgram,openPicker,configureSilver,setEnabled} from './picker';

test('phone panel changes preserve an in-flight real search and editor query',async({page})=>{
 await page.setViewportSize({width:390,height:844});await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 let release=()=>{},seen=()=>{},creates=0,deletes=0;
 const held=new Promise<void>(resolve=>release=resolve),captured=new Promise<void>(resolve=>seen=resolve);
 await page.route('**/api/v1/searches',async route=>{creates++;const response=await route.fetch();seen();await held;await route.fulfill({response});});
 page.on('request',request=>{if(request.method()==='DELETE'&&request.url().includes('/api/v1/searches/'))deletes++;});
 await navigate(page,'ability');await navigate(page,'suggestions');await page.getByTestId('calculate').click();await captured;
 for(const panel of ['program','ability','exclusions','library','suggestions'])await navigate(page,panel);
 await expect(page.getByTestId('calculate')).toBeDisabled();expect(creates).toBe(1);expect(deletes).toBe(0);
 release();await expect(page.locator('.planning-search>.result-browser summary').first()).toBeVisible({timeout:30000});
 await navigate(page,'program');await openPicker(page);await page.getByTestId('element-query').fill('Lutz');await page.keyboard.press('Escape');
 await navigate(page,'ability');await navigate(page,'program');await openPicker(page);await expect(page.getByTestId('element-query')).toHaveValue('Lutz');
 expect(creates).toBe(1);expect(deletes).toBe(0);
});

// #208 examples 7 and 9: two of the eight Bronze suggestions contain 1F+1Lo.
test('navigation keeps the Bronze code filter and its two matches',async({page})=>{
 await openPlanner(page);
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 let starts=0;
 page.on('request',request=>{
  if(request.method()==='POST'&&request.url().endsWith('/api/v1/searches'))starts++;
 });
 await page.getByTestId('calculate').click();
 const cards=page.locator('.search-results [data-result-id]');
 await expect(cards).toHaveCount(8,{timeout:20000});
 const filter=page.getByTestId('result-filter');
 await filter.fill('1F+1Lo');
 await expect(cards).toHaveCount(2);
 for(const area of ['library','program','ability','suggestions'])await navigate(page,area);
 await expect(filter).toHaveValue('1F+1Lo');
 await expect(cards).toHaveCount(2);
 await expect(cards.filter({hasText:'1F+1Lo'})).toHaveCount(2);
 expect(starts).toBe(1);
});

for(const width of [1280,390,320]){
 test(`both planning paths preserve required occurrences and search ownership at ${width}px`,async({page},info)=>{
  test.setTimeout(90000);
  await page.setViewportSize({width,height:width===1280?800:844});
  await openPlanner(page);await page.getByLabel('Language').selectOption('en');
  await configureSilver(page);
  let creates=0,deletes=0;const bodies:Record<string,unknown>[]=[];
  page.on('request',request=>{const path=new URL(request.url()).pathname;if(path==='/api/v1/searches'&&request.method()==='POST'){creates++;bodies.push(request.postDataJSON());}if(path.startsWith('/api/v1/searches/')&&request.method()==='DELETE')deletes++;});
  await expect(page.getByTestId('ability-spin')).toBeVisible();
  await page.screenshot({path:info.outputPath('ability.png'),fullPage:true});
  await navigate(page,'ability');await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:info.outputPath('ability-viewport.png')});
  await navigate(page,'suggestions');await page.getByTestId('calculate').click();
  await expect(page.locator('.planning-search>.result-browser summary').first()).toBeVisible({timeout:30000});
  expect(bodies[0]!.requiredElements).toEqual([]);
  const resultBrowser=page.locator('.planning-search>.result-browser');
  await resultBrowser.getByRole('checkbox').first().check();
  await resultBrowser.getByRole('button',{name:'Next programs'}).click();
  // A short second page can fit in the viewport until a suggestion is open.
  const reading=resultBrowser.locator('[data-result-id]').first();
  await reading.locator('summary').click();
  await reading.evaluate(row=>row.scrollIntoView({block:'start'}));
  const readingY=await page.evaluate(()=>scrollY),beforeDeletes=deletes;
  await navigate(page,'ability');
  await navigate(page,'exclusions');
  await navigate(page,'program');
  await navigate(page,'suggestions');
  expect(creates).toBe(1);expect(deletes).toBe(beforeDeletes);
  await expect(page.getByTestId('open-comparison')).toBeDisabled();
  await expect(page.getByRole('button',{name:'Deselect suggestion 1'})).toBeVisible();
  await expect(resultBrowser.getByRole('spinbutton',{name:'Page'})).toHaveValue('2');
  expect(readingY).toBeGreaterThan(0);
  await expect.poll(async()=>Math.abs(await page.evaluate(()=>scrollY)-readingY)).toBeLessThan(3);
  await page.screenshot({path:info.outputPath('suggestions.png'),fullPage:true});
  await page.screenshot({path:info.outputPath('suggestions-viewport.png')});
  await navigate(page,'ability');await entryAction(page,'specify-elements').click();
  for(let i=0;i<2;i++){await openPicker(page);await page.getByTestId('element-query').fill('1Lo');await page.getByTestId('add-1Lo').click();await page.getByTestId('close-element-picker').click();}
  await editProgram(page);
  const occurrences=page.getByTestId('program-entry');
  await expect(occurrences).toHaveCount(2);await expect(occurrences.nth(0).getByRole('checkbox',{includeHidden:true})).toBeChecked();await expect(occurrences.nth(1).getByRole('checkbox',{includeHidden:true})).toBeChecked();
  const ids=await occurrences.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-entry-id')));
  expect(new Set(ids).size).toBe(2);
  await occurrences.first().getByRole('checkbox').uncheck();await occurrences.first().getByRole('checkbox').check();
  await expect(page.getByTestId('assessment')).toContainText('Credited BV');
  await page.screenshot({path:info.outputPath('required.png'),fullPage:true});
  await entryAction(page,'complete-program').scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('required-viewport.png')});
  await entryAction(page,'complete-program').click();
  await page.getByTestId('calculate').click();
  await expect(page.getByTestId('search-stale')).toHaveCount(0,{timeout:30000});
  await expect(page.locator('.planning-search>.result-browser summary').first()).toBeVisible({timeout:30000});
  expect(bodies[1]!.requiredElements).toEqual(ids.map(id=>({id,elementKey:expect.stringContaining(':1Lo:')})));
  await resultBrowser.locator('summary').first().click();
  await page.getByTestId('adopt-result').first().click();
  await editProgram(page);
  for(const id of ids)await expect(page.locator(`[data-entry-id="${id}"]`).getByRole('checkbox',{includeHidden:true})).toBeChecked();
  await expect(page.getByTestId('assessment')).toContainText('Construction complies');
  expect(creates).toBe(2);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width<1100){
   const nav=await page.getByRole('navigation',{name:'Planning areas'}).boundingBox();
   for(const name of ['library','program','suggestions','ability']){const button=page.getByTestId(`panel-${name}`);const box=(await button.boundingBox())!;expect(box.height).toBeGreaterThanOrEqual(44);expect(box.width).toBeGreaterThanOrEqual(44);}
   await expect(entryAction(page,'complete-program')).toBeEnabled({timeout:30000});
   await entryAction(page,'complete-program').focus();
   const box=(await entryAction(page,'complete-program').boundingBox())!;expect(box.y+box.height).toBeLessThan(nav!.y);
   await page.getByTestId('panel-ability').press('Enter');
   await page.getByTestId('ability-exclusions').press('Enter');
   await expect(page.locator('#area-exclusions')).toBeVisible();
  }
 });
}
