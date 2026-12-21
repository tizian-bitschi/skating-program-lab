import type {Locator,Page} from '@playwright/test';
import {test,expect} from './search-fixture';
import {openPlanner,navigate,setEnabled} from './picker';

test.use({hasTouch:true,viewport:{width:390,height:844}});

test('selection leaves the last suggestion accessible above navigation',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 const list=page.locator('.planning-search>.result-browser');
 const boxes=list.getByRole('checkbox');
 const compare=page.getByTestId('open-comparison');
 const capture=(name:string)=>page.screenshot({path:test.info().outputPath(name+'.png')});
 await expect(boxes).toHaveCount(8,{timeout:20000});
 await capture('none');
 await expect(compare).toHaveCount(0);
 await expect(page.getByText('Select to compare',{exact:true})).toHaveCount(0);
 await boxes.first().press('Space');
 await expect(boxes.first()).toBeFocused();
 await expect(boxes.first()).toBeChecked();
 await expect(compare).toBeDisabled();
 await expect(compare).toHaveAccessibleName('Compare (1)');
 await capture('one');
 await boxes.last().tap();
 await expect(compare).toBeEnabled();
 const adopt=list.getByTestId('adopt-result').last();
 for(const [language,label] of [['de','Vergleichen'],['ru','Сравнить'],['en','Compare']]){
  await page.getByLabel('Language').selectOption(language);
  await expect(compare).toHaveAccessibleName(label+' (2)');
  for(const [width,height] of [[390,844],[320,568],[844,390],[1280,900]] as const){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
   await capture(language+'-'+width);
   const bar=(await compare.boundingBox())!,last=(await adopt.boundingBox())!;
   const nav=(await page.locator('.panel-navigation').boundingBox())!;
   await expect(compare).toBeInViewport({ratio:1});
   expect(bar.width).toBeGreaterThanOrEqual(44);
   expect(bar.height).toBeGreaterThanOrEqual(44);
   expect(bar.y+bar.height).toBeLessThanOrEqual(height);
   expect(last.y+last.height).toBeLessThanOrEqual(bar.y);
   if(width<1100)expect(bar.y+bar.height).toBeLessThanOrEqual(nav.y);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
   await expect(adopt).toBeInViewport({ratio:1});
   await adopt.click({trial:true});
  }
 }
 await page.setViewportSize({width:320,height:568});
 const last=list.getByTestId('result-details').last();
 await last.locator('summary').click();
 await last.getByRole('button',{name:'Make a copy · Suggestion 8'}).click();
 const dialog=page.getByRole('dialog',{name:'Make a copy'});
 await dialog.getByRole('textbox').fill('Summer');
 await dialog.getByRole('textbox').press('Enter');
 const notice=page.locator('.app-toast');
 await expect(notice).toBeVisible();
 await capture('saved');
 const toast=(await notice.boundingBox())!;
 expect(toast.y+toast.height).toBeLessThanOrEqual((await adopt.boundingBox())!.y);
 expect(toast.y+toast.height).toBeLessThanOrEqual((await compare.boundingBox())!.y);
});

// Return only what the first painted frame after the tap shows. No locator action may scroll the page first.
async function tapWithoutScrolling(page:Page,target:Locator){
 const box=(await target.boundingBox())!;
 await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
}
async function actionBounds(page:Page,last:Locator){
 return last.evaluate(button=>{
  const box=button.getBoundingClientRect();
  const bar=document.querySelector('.compare-bar')!.getBoundingClientRect();
  const hit=document.elementFromPoint(box.left+box.width/2,box.top+box.height/2);
  return {top:box.top,bottom:box.bottom,x:box.left+box.width/2,bar:bar.top,hit:button.contains(hit)};
 });
}
async function bronzeWithoutLutz(page:Page){
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('de');
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 const list=page.locator('.planning-search>.result-browser');
 // #208 Test 7 lists the eight compositions with 10.70.
 await expect(list.getByRole('checkbox')).toHaveCount(8,{timeout:20000});
 await expect(page.getByTestId('search-maximum')).toContainText('10,70');
 await page.getByTestId('result-filter').fill('1F+1Lo');
 await expect(list.getByRole('checkbox')).toHaveCount(2);
 return list;
}
for(const [width,height] of [[390,844],[320,568],[844,390],[1280,900]] as const){
 test(`the second selection keeps the last action clear without a scroll at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height});
  const list=await bronzeWithoutLutz(page);
  const boxes=list.getByRole('checkbox');
  const last=list.getByTestId('adopt-result').last();
  // Put the last action just above the navigation, where the skater can see and select it.
  await last.evaluate(button=>{
   const nav=document.querySelector('.panel-navigation')!.getBoundingClientRect();
   const edge=nav.top>innerHeight/2?nav.top:innerHeight;
   window.scrollBy(0,button.getBoundingClientRect().bottom-edge+4);
  });
  for(const box of [boxes.first(),boxes.last()])await tapWithoutScrolling(page,box);
  await page.screenshot({path:test.info().outputPath('second-tap.png')});
  const bounds=await actionBounds(page,last);
  expect(bounds.bottom).toBeLessThanOrEqual(bounds.bar);
  expect(bounds.top).toBeGreaterThanOrEqual(0);
  expect(bounds.hit).toBe(true);
  // The view moves only as far as necessary. The desktop view has enough space and stays still.
  if(width<1100)expect(bounds.bar-bounds.bottom).toBeLessThan(10);
  else expect(await page.evaluate(()=>scrollY)).toBe(0);
  await expect(boxes.last()).toBeFocused();
  await expect(page.getByTestId('open-comparison')).toHaveAccessibleName('Vergleichen (2)');
  await expect(page.getByTestId('result-filter')).toHaveValue('1F+1Lo');
  await expect(boxes.last()).toBeInViewport({ratio:1});
  const row=list.locator('[data-result-id]').last();
  const suggestion=await row.locator('.codes').first().textContent();
  await page.touchscreen.tap(bounds.x,(bounds.top+bounds.bottom)/2);
  await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
  const program=await page.getByTestId('program-entry').locator('code').allTextContents();
  expect(program.join()).toContain('1F+1Lo');
  for(const code of program)expect(suggestion).toContain(code);
  await page.goBack();
  await expect(boxes).toHaveCount(2);
  await expect(boxes.last()).toBeChecked();
 });
}
