import {selectCategory} from './category';
import {openPlanner,editProgram,openPicker,navigate,setEnabled,configureSilver} from './picker';
import {test,expect} from './search-fixture';

test.use({hasTouch:true});

test('Bronze filters keep the eight confirmed suggestions at 10.70 without substitution',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 let starts=0;
 page.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/api/v1/searches'))starts++;});
 await page.getByTestId('calculate').click();
 const cards=page.locator('.search-results [data-result-id]');
 await expect(cards).toHaveCount(8,{timeout:20000});
 const ids=()=>cards.evaluateAll(rows=>rows.map(row=>row.getAttribute('data-result-id')));
 const original=await ids();
 await expect(page.locator('.search-context')).toBeHidden();
 await expect(cards.first().locator('summary strong')).toHaveText('Suggestion 1');
 await page.goBack();
 await expect(page.getByTestId('calculate')).toBeFocused();
 await expect(cards.first()).toBeHidden();
 await page.goForward();
 await expect(cards.first()).toBeVisible();
 await page.getByTestId('search-settings').press('Enter');
 const resume=page.getByTestId('show-results');
 await resume.press('Enter');
 await page.goBack();
 await expect(resume).toBeFocused();
 await resume.tap();
 await page.screenshot({path:test.info().outputPath('results.png')});
 await page.getByTestId('result-filter').fill('1F+1Lo');
 await expect(cards).toHaveCount(2);
 await page.screenshot({path:test.info().outputPath('overview.png')});
 await cards.first().locator('summary').click();
 await page.screenshot({path:test.info().outputPath('detail.png'),fullPage:true});
 await page.getByTestId('result-filter').clear();
 await cards.last().getByRole('checkbox').check();
 const filters=page.getByTestId('more-filters');
 await filters.locator('summary').press('Enter');
 await expect(filters.getByLabel('No jump sequences')).toHaveCount(0);
 const combos=filters.getByLabel('No jump combinations');
 await expect(combos).toBeVisible();
 await combos.press('Space');
 await expect(filters.locator('summary')).toContainText('Filters (1)');
 await expect(cards).toHaveCount(0);
 await expect(page.getByTestId('solo-alternative')).toHaveCount(0);
 await expect(page.locator('.filters output')).toContainText('0 of 8 suggestions');
 await expect(page.getByTestId('search-maximum')).toContainText('10.70');
 await page.setViewportSize({width:390,height:844});
 await page.getByTestId('filter-reset').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.screenshot({path:test.info().outputPath('empty-filter.png')});
 await page.getByTestId('filter-reset').press('Enter');
 await expect(page.getByTestId('result-filter')).toBeFocused();
 expect(await ids()).toEqual(original);
 await expect(cards.last().getByRole('checkbox')).toBeChecked();
 await filters.locator('summary').click();
 await cards.first().getByRole('checkbox').check();
 await page.screenshot({path:test.info().outputPath('phone-results.png')});
 await page.getByTestId('open-comparison').click();
 await page.goBack();
 await expect(page.getByTestId('open-comparison')).toBeFocused();
 expect(starts).toBe(1);
});

test('Silver separates combinations and sequences in the received list',async({page})=>{
 test.setTimeout(60000);
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await configureSilver(page);
 for(const kind of ['Lz','T','S','F'])await setEnabled(page,kind,false);
 await navigate(page,'suggestions');
 let starts=0;
 page.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/api/v1/searches'))starts++;});
 await page.getByTestId('calculate').click();
 await expect(page.getByText('All highest-value variants found.')).toBeVisible({timeout:20000});
 const cards=page.locator('.search-results [data-result-id]');
 // Silver permits two Axels and two Loops. Compare whole codes across all pages.
 async function readList(){
  const rows:{id:string,codes:string[]}[]=[];
  for(;;){
   for(const card of await cards.all()){
    const codes=await card.locator('.suggestion-elements code').allTextContents();
    rows.push({id:(await card.getAttribute('data-result-id'))!,codes:codes.filter(code=>code.startsWith('1')).sort()});
   }
   const next=page.getByRole('button',{name:'Next programs'});
   if(!await next.isVisible()||await next.isDisabled())return rows;
   await next.click();
  }
 }
 const original=await readList();
 // Two Axels and two Loops, grouped by the Adult Silver rules and same-direction transitions.
 // Only a Loop can directly follow a jump in a combination. An Euler permits an Axel.
 const solos=['1A 1A 1Lo 1Lo'];
 const comboOnly=[
  '1A+Eu+1A 1Lo 1Lo','1A+1Lo 1A 1Lo','1Lo+Eu+1A 1A 1Lo','1Lo+1Lo 1A 1A',
  '1A+Eu+1A+1Lo 1Lo','1A+1Lo+Eu+1A 1Lo','1A+1Lo+1Lo 1A',
  '1Lo+Eu+1A+1Lo 1A','1Lo+1Lo+Eu+1A 1A',
  '1A+Eu+1A 1Lo+1Lo','1A+1Lo 1A+1Lo','1A+1Lo 1Lo+Eu+1A'
 ];
 const sequenceOnly=[
  '1A+1A+SEQ 1Lo 1Lo','1Lo+1A+SEQ 1A 1Lo',
  '1A+1A+1Lo+SEQ 1Lo','1A+1Lo+1A+SEQ 1Lo','1Lo+1A+1A+SEQ 1Lo',
  '1Lo+Eu+1A+1A+SEQ 1Lo','1Lo+1A+Eu+1A+SEQ 1Lo',
  '1Lo+1A+1Lo+SEQ 1A','1Lo+1Lo+1A+SEQ 1A'
 ];
 const both=['1A+1A+SEQ 1Lo+1Lo','1Lo+1A+SEQ 1A+1Lo'];
 const key=(codes:string[])=>[...codes].sort().join(' ');
 expect(new Set(original.map(row=>row.id)).size).toBe(24);
 await page.getByTestId('more-filters').locator('summary').click();
 const combinations=page.getByLabel('No jump combinations'),sequences=page.getByLabel('No jump sequences');
 await expect(sequences).toBeVisible();
 for(const [combo,seq] of [[true,false],[false,true],[true,true],[false,false]]){
  await combinations.setChecked(combo);
  await sequences.setChecked(seq);
  const expected=[...solos,...(combo?[]:comboOnly),...(seq?[]:sequenceOnly),...(combo||seq?[]:both)]
   .map(layout=>key(layout.split(' '))).sort();
  const actual=await readList();
  expect(actual.map(row=>key(row.codes)).sort()).toEqual(expected);
  expect(actual).toEqual(original.filter(row=>expected.includes(key(row.codes))));
  // 2 × (1.10 + 0.50) + SSp1 1.60 + CCoSp1 2.40 + ChSq1 3.50.
  await expect(page.getByTestId('search-maximum')).toContainText('10.70');
  expect(starts).toBe(1);
 }
 await combinations.tap();
 for(const [language,label1,label2] of [
  ['de','Keine Sprungkombis','Keine Sprungsequenzen'],
  ['ru','Без каскадов прыжков','Без комбинаций прыжков'],
  ['en','No jump combinations','No jump sequences']
 ]){
  await page.getByLabel('Language').selectOption(language);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,900]]){
   await page.setViewportSize({width,height});
   for(const label of [label1,label2]){
    const target=page.getByText(label,{exact:true});
    await expect(target).toBeVisible();
    expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(44);
   }
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
   expect((await page.getByTestId('result-filter').boundingBox())!.width).toBeGreaterThanOrEqual(160);
  }
 }
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:test.info().outputPath('filters.png')});
});

test('similarity counts both solo Loops in either order',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await selectCategory(page,'Adult Silver');
 await openPicker(page);
 for(const code of ['1Lo','1F','1Lo']){
  await page.getByTestId('add-'+code).click();
 }
 await page.getByTestId('close-element-picker').click();
 const rows=page.getByTestId('program-entry');
 for(let index=0;index<3;index++){
  await editProgram(page,index);
  await rows.nth(index).getByRole('checkbox').uncheck();
 }
 await selectCategory(page,'Adult Bronze');
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 const codes=page.locator('.search-results .suggestion-elements');
 await expect(codes).toHaveCount(8,{timeout:20000});
 await page.getByTestId('more-filters').locator('summary').click();
 await page.getByTestId('filter-nearest').check();
 // Only 1F+1T leaves two solo Loops and a solo Flip. A Loop pair leaves no solo Loop.
 await expect(codes.first().locator('code')).toContainText([/1F\+1T/]);
 for(const index of [6,7])await expect(codes.nth(index)).toContainText('1Lo+1Lo');
 await editProgram(page);
 for(let i=3;i>0;i--){
  await rows.first().getByRole('button',{name:'Remove'}).click();
  await expect(rows).toHaveCount(i-1);
 }
 await navigate(page,'suggestions');
 await expect(codes).toHaveCount(8);
 await expect(page.getByTestId('filter-nearest')).toBeDisabled();
 await expect(page.getByTestId('filter-nearest')).not.toBeChecked();
 await expect(page.getByTestId('more-filters').locator('summary')).toHaveText('Filters');
 await expect(page.getByTestId('filter-reset')).toHaveCount(0);
});
