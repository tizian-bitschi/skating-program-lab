import {expect,test,type Locator} from '@playwright/test';
import {checkTarget,checkText} from './control-bounds';
import {add,navigate,openPicker,openPlanner} from './picker';

const box=async(locator:Locator)=>(await locator.boundingBox())!;

for(const [width,height] of [[390,844],[320,568]] as const)test.describe(`${width} px by touch`,()=>{
 test.use({hasTouch:true,viewport:{width,height}});
 test.beforeEach(async({page})=>{
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
 });

 test('Done ends the message about an addition, and Undo still removes the element',async({page})=>{
  await openPicker(page);
  await page.getByTestId('element-query').fill('1F');
  await page.getByTestId('add-1F').tap();
  await expect(page.getByTestId('addition-feedback')).toHaveText('1F added.');
  await page.getByTestId('close-element-picker').tap();
  await expect(page.locator('.app-toast')).toHaveCount(0);
  await expect(page.getByTestId('program-entry')).toHaveCount(1);
  await page.getByRole('button',{name:/^Undo/}).first().tap();
  await expect(page.getByTestId('program-entry')).toHaveCount(0);
 });

 test('the calculation button is visible on entry with a long program',async({page})=>{
  for(const code of ['1T','1S','1F','1Lz','ChSq1','SSpB'])await add(page,code);
  await navigate(page,'suggestions');
  const calculate=page.getByTestId('calculate'),last=page.locator('.requirements li').last();
  await expect(calculate).toBeEnabled();
  expect(await page.evaluate(()=>window.scrollY)).toBe(0);
  await expect(calculate).toBeInViewport({ratio:1});
  await checkTarget(calculate);
  const button=await box(calculate);
  expect(button.y+button.height).toBeLessThanOrEqual((await box(page.locator('.panel-navigation'))).y);
  await page.screenshot({path:test.info().outputPath(`calculate-${width}.png`)});
  // At the end of the page the button does not cover the last element.
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  const row=await box(last);
  expect(row.y+row.height).toBeLessThanOrEqual((await box(calculate)).y);
 });

 test('the two calculation commands are side by side in the results',async({page})=>{
  await add(page,'1F');
  await navigate(page,'suggestions');
  await page.route('**/api/v1/searches/*/updates*',async route=>{
   const response=await route.fetch(),body=await response.json();
   if(body.maximumBaseHundredths!=null)Object.assign(body,{status:'running',phase:'collecting'});
   await route.fulfill({response,json:body});
  });
  await page.getByTestId('calculate').tap();
  const pause=page.getByTestId('collection-control'),cancel=page.getByRole('button',{name:'Cancel calculation',exact:true});
  await expect(pause).toBeVisible({timeout:30000});
  for(const locale of ['de','ru','en']){
   await page.getByLabel(/^(Language|Sprache|Язык)$/).selectOption(locale);
   await checkText(pause);
  }
  const left=await box(cancel),right=await box(pause);
  expect(left.y).toBe(right.y);
  expect(left.height).toBe(right.height);
  expect(right.x).toBeGreaterThan(left.x+left.width);
  await page.screenshot({path:test.info().outputPath(`commands-${width}.png`)});
 });
});

test('each new program gets the first free name',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 const title=page.locator('.work-title');
 await expect(title).toHaveText(/^(Program|Kür)$/);
 for(const name of ['Program','Program 2','Program 3']){
  if(await title.innerText()===name)continue;
  await navigate(page,'library');
  await page.getByTestId('library-new').click();
  const dialog=page.getByRole('dialog');
  await expect(dialog.getByLabel('Program name')).toHaveValue(name);
  const choice=page.getByTestId('new-category');
  await choice.selectOption((await choice.locator('option[value*=bronze]').getAttribute('value'))!);
  await dialog.locator('button.primary').click();
  await expect(title).toHaveText(name);
 }
});
