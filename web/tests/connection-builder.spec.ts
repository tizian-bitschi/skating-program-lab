import {expect,test,type Locator,type Page} from '@playwright/test';
import {selectCategory} from './category';
import {checkTarget,checkText} from './control-bounds';
import {openPicker,openPlanner} from './picker';

const picker=(page:Page)=>page.locator('.element-picker');
const next=(page:Page,code:string)=>picker(page).getByRole('button',{name:'Next part: '+code,exact:true});
const parts=(page:Page)=>picker(page).locator('[data-prefix]');
const program=(page:Page)=>page.getByTestId('program-entry').locator('.entry-line code');
const box=async(locator:Locator)=>(await locator.boundingBox())!;
async function start(page:Page){
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await selectCategory(page,'Adult Silver');
 await openPicker(page);
}

for(const [width,height] of [[390,844],[320,568]] as const)test.describe(`${width} px by touch`,()=>{
 test.use({hasTouch:true,viewport:{width,height}});

 test('the full list, Jumps and a jump search lead to the connection builder',async({page})=>{
  await start(page);
  const entry=page.getByTestId('open-connections');
  await expect(entry).toHaveText('Build a combination or sequence');
  await checkTarget(entry);
  await page.getByTestId('catalog-jump').tap();
  await expect(entry).toBeVisible();
  await page.getByTestId('catalog-spin').tap();
  await expect(entry).toHaveCount(0);
  await page.getByTestId('element-query').fill('sequence');
  await expect(entry).toBeVisible();
  await page.getByTestId('element-query').fill('1F');
  await expect(entry).toHaveText('Start a combination with 1F');
  await entry.tap();
  await expect(parts(page)).toHaveText(['1F']);
  await expect(page.getByTestId('element-query')).toBeHidden();
 });

 test('two fast taps on 1Lo after 1F give 1F+1Lo+1Lo and no button moves',async({page})=>{
  await start(page);
  // A slow service must not lose the second tap.
  await page.route('**/api/v1/connections/options',async route=>{await new Promise(done=>setTimeout(done,400));await route.continue();});
  await page.getByTestId('open-connections').tap();
  await next(page,'1F').tap();
  await expect(parts(page)).toHaveText(['1F']);
  await expect(next(page,'1Lo')).toBeEnabled();
  const before=await box(next(page,'1Lo')),result=await box(picker(page).locator('.connection-result button'));
  await page.touchscreen.tap(before.x+before.width/2,before.y+before.height/2);
  await page.touchscreen.tap(before.x+before.width/2,before.y+before.height/2);
  await expect(parts(page)).toHaveText(['1F','1Lo','1Lo']);
  const add=picker(page).getByRole('button',{name:'Add connection 1F+1Lo+1Lo',exact:true});
  await expect(add).toBeEnabled();
  expect(await box(next(page,'1Lo'))).toEqual(before);
  expect(await box(add)).toEqual(result);
  for(const part of await parts(page).all()){await checkTarget(part);await checkText(part);}
  await checkTarget(add);
  expect(await picker(page).evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  await page.screenshot({path:test.info().outputPath('builder.png')});
  await add.tap();
  await page.getByTestId('close-element-picker').tap();
  await expect(program(page)).toHaveText(['1F+1Lo+1Lo']);
 });

 test('three additions show one message, keep the list in place and undo only the last one',async({page})=>{
  await start(page);
  await page.getByTestId('open-connections').tap();
  for(const code of ['1F','1Lo','1Lo'])await next(page,code).tap();
  await picker(page).getByRole('button',{name:'Add connection 1F+1Lo+1Lo',exact:true}).tap();
  const done=page.getByTestId('close-element-picker'),message=picker(page).getByTestId('addition-feedback');
  await expect(message).toHaveText('1F+1Lo+1Lo added.');
  await expect(done).toHaveText('Done (1)');
  await checkTarget(page.getByTestId('undo-addition'));
  // The message has its own place. It covers no button and moves no button.
  await expect(message).toBeHidden({timeout:15000});
  const jump=page.getByTestId('add-1T'),before=await box(jump),doneBefore=await box(done);
  await jump.tap();
  await expect(message).toHaveText('1T added.');
  expect(await box(jump)).toEqual(before);
  expect(await box(done)).toEqual(doneBefore);
  const toast=await box(picker(page).locator('.app-toast')),list=await box(page.getByTestId('repertoire'));
  expect(toast.y).toBeGreaterThanOrEqual(list.y+list.height);
  expect(toast.y+toast.height).toBeLessThanOrEqual(height);
  await page.screenshot({path:test.info().outputPath('added.png')});
  await page.getByTestId('element-query').fill('ChSq1');
  await page.getByTestId('add-ChSq1').tap();
  await expect(done).toHaveText('Done (3)');
  await page.getByTestId('undo-addition').tap();
  await expect(message).toHaveText('Addition undone.');
  await expect(done).toHaveText('Done (2)');
  await done.tap();
  await expect(program(page)).toHaveText(['1F+1Lo+1Lo','1T']);
 });
});

test('the x removes exactly one jump and explains jumps that do not fit',async({page})=>{
 await start(page);
 await page.getByTestId('open-connections').click();
 for(const code of ['1Lz','1Lo','1T'])await next(page,code).click();
 await expect(parts(page)).toHaveText(['1Lz','1Lo','1T']);
 await parts(page).nth(1).click();
 await expect(parts(page)).toHaveText(['1Lz','1T']);
 await expect(parts(page).nth(1)).toBeFocused();
 await expect(picker(page).getByRole('button',{name:'Add connection 1Lz+1T',exact:true})).toBeEnabled();
 // The service decides which jumps fit. This answer allows neither a further jump nor the pair.
 await page.route('**/api/v1/connections/options',async route=>{
  const response=await route.fetch(),body=await response.json();
  await route.fulfill({response,json:{...body,next:[],nextParts:[],completions:[]}});
 });
 await parts(page).first().click();
 await expect(parts(page)).toHaveText(['1T']);
 await expect(picker(page)).toContainText('These jumps do not fit together. Remove a jump.');
 await expect(picker(page).locator('.connection-result button')).toBeDisabled();
});

test('Back leaves the builder first, then the list',async({page})=>{
 await start(page);
 const entry=page.getByTestId('open-connections');
 for(const leave of [()=>page.goBack(),()=>page.keyboard.press('Escape'),()=>page.getByTestId('close-connections').click()]){
  await entry.click();
  await expect(next(page,'1F')).toBeVisible();
  await leave();
  await expect(next(page,'1F')).toBeHidden();
  await expect(entry).toBeFocused();
 }
 await page.goBack();
 await expect(picker(page)).toBeHidden();
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
});

test('Done directly after an added connection returns to the program',async({page})=>{
 await start(page);
 await page.getByTestId('open-connections').click();
 for(const code of ['1F','1Lo'])await next(page,code).click();
 await expect(picker(page).getByRole('button',{name:'Add connection 1F+1Lo',exact:true})).toBeEnabled();
 // Both commands run before the browser reports Back.
 await page.evaluate(async()=>{
  document.querySelector<HTMLButtonElement>('.connection-result button')!.click();
  await Promise.resolve();
  document.querySelector<HTMLButtonElement>('[data-testid=close-element-picker]')!.click();
 });
 await expect(picker(page)).toBeHidden();
 await expect(program(page)).toHaveText(['1F+1Lo']);
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
});
