import {expect,test,type Page} from '@playwright/test';
import {checkSelectText,checkText} from './control-bounds';
import {add,enterWinter,navigate,openAbility,openPlanner,saveVersion,setEnabled} from './picker';

const reason=(page:Page)=>page.locator('.planning-search [role=alert]');
const calculate=(page:Page)=>page.getByTestId('calculate');
// The first state after the view opens. No scrolling is permitted before this check.
async function checkFirstView(page:Page){
 expect(await page.evaluate(()=>window.scrollY)).toBe(0);
 await expect(reason(page)).toBeInViewport({ratio:1});
 await expect(calculate(page)).toBeInViewport({ratio:1});
 const button=(await calculate(page).boundingBox())!,text=(await reason(page).boundingBox())!;
 expect(text.y+text.height).toBeLessThanOrEqual(button.y);
 const navigation=(await page.locator('.panel-navigation').boundingBox())!;
 if(navigation.y>0&&page.viewportSize()!.width<1100)expect(button.y+button.height).toBeLessThanOrEqual(navigation.y);
}

test('at 320 px the status symbol is beside its text and the language code is complete',async({page})=>{
 await page.setViewportSize({width:320,height:568});
 await enterWinter(page);
 await saveVersion(page,'Winter');
 await navigate(page,'program');
 for(const locale of ['de','ru','en']){
  await page.getByLabel('Language').selectOption(locale);
  const state=page.locator('.program-check .check-state');
  const symbol=(await state.locator('svg').boundingBox())!,text=(await state.locator('span').last().boundingBox())!;
  expect(symbol.x+symbol.width).toBeLessThanOrEqual(text.x);
  expect(symbol.y).toBeLessThan(text.y+text.height);
  expect(symbol.y+symbol.height).toBeGreaterThan(text.y);
  await checkText(state);
  const language=page.getByLabel(/^(Language|Sprache|Язык)$/);
  await expect(language).toBeInViewport({ratio:1});
  // The selected option shows the code.
  await checkSelectText(language,[(await language.inputValue()).toUpperCase()]);
 }
});

test('the save message and the status are visible together at 320 px',async({page})=>{
 await page.setViewportSize({width:320,height:568});
 await enterWinter(page);
 await page.getByTestId('program-menu').click();
 await page.getByTestId('save-version').click();
 await expect(page.locator('.app-toast')).toHaveText('Version saved.');
 await expect(page.locator('.app-toast')).toBeInViewport({ratio:1});
 await expect(page.locator('.program-check .check-state')).toBeInViewport({ratio:1});
});

for(const [width,height] of [[320,568],[390,844],[844,390],[1280,900]] as const){
 test(`a personal conflict and the disabled calculation are visible on entry at ${width} x ${height}`,async({page})=>{
  await page.setViewportSize({width,height});
  await enterWinter(page);
  await setEnabled(page,'Lz',false);
  const searches:string[]=[];
  page.on('request',request=>{if(request.url().includes('/searches'))searches.push(request.url());});
  await navigate(page,'suggestions');
  await expect(reason(page)).toContainText('1 · 1Lz');
  await expect(calculate(page)).toBeDisabled();
  await checkFirstView(page);
  const rows=page.locator('.requirements li');
  await rows.first().getByRole('checkbox').uncheck();
  await expect(reason(page)).toHaveCount(0);
  await expect(calculate(page)).toBeEnabled();
  await expect(rows).toHaveCount(3);
  await expect(rows.first()).toContainText('1Lz');
  await expect(rows.first().getByRole('checkbox')).toBeFocused();
  await rows.first().getByRole('checkbox').check();
  await expect(reason(page)).toBeVisible();
  await expect(calculate(page)).toBeDisabled();
  // The panel must not cover the row with the focus.
  // The scroll distance uses the measured panel height.
  await expect.poll(()=>page.locator('.planning-search').evaluate(el=>
   parseFloat(document.documentElement.style.getPropertyValue('--pinned-height'))===(el.classList.contains('pinned')?(el as HTMLElement).offsetHeight:0))).toBe(true);
  await rows.last().getByRole('checkbox').focus();
  const row=(await rows.last().boundingBox())!,panel=(await page.locator('.planning-search').boundingBox())!;
  expect(row.y+row.height).toBeLessThanOrEqual(panel.y+1);
  expect(searches).toEqual([]);
 });
}

test('a jump repetition shows its rows with the disabled calculation until one row is free',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 // A single jump can occur two times in the free program of an adult.
 for(let i=0;i<3;i++)await add(page,'1T');
 await navigate(page,'suggestions');
 await expect(reason(page)).toContainText('Extra jump · 3 · 1T · Rows 1, 2, 3');
 await checkFirstView(page);
 for(const [locale,text] of [['de','Überzähliger Sprung · 3 · 1T · Zeilen 1, 2, 3'],['ru','Лишний прыжок · 3 · 1T · Строки 1, 2, 3'],['en','Extra jump · 3 · 1T · Rows 1, 2, 3']] as const){
  await page.getByLabel(/^(Language|Sprache|Язык)$/).selectOption(locale);
  await expect(reason(page)).toContainText(text);
 }
 await page.locator('.requirements').getByRole('checkbox').last().uncheck();
 await expect(reason(page)).toHaveCount(0);
 await expect(calculate(page)).toBeEnabled();
});

for(const [width,height] of [[320,568],[390,844],[844,390]] as const){
 test(`more reasons do not cover the row with the focus at ${width} x ${height}`,async({page})=>{
  await page.setViewportSize({width,height});
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  for(const code of ['1Lz','1F','1Lo'])await add(page,code);
  for(const [count,id] of [[1,'Lz'],[2,'F'],[3,'Lo']] as const){
   await setEnabled(page,id,false);
   await navigate(page,'suggestions');
   await expect(reason(page).getByRole('listitem')).toHaveCount(count);
   for(const locale of ['de','ru','en']){
    await page.getByLabel(/^(Language|Sprache|Язык)$/).selectOption(locale);
    await page.evaluate(()=>window.scrollTo(0,0));
    await checkFirstView(page);
    const boxes=page.locator('.requirements').getByRole('checkbox');
    for(const box of await boxes.all()){
     await box.focus();
     const row=(await box.locator('xpath=ancestor::li').boundingBox())!,panel=(await page.locator('.planning-search').boundingBox())!;
     expect(row.y+row.height).toBeLessThanOrEqual(panel.y+1);
    }
   }
   // The app restores the last scroll position of each view.
   await page.evaluate(()=>window.scrollTo(0,0));
  }
 });
}

test('outdated results and the search settings show the reason for the disabled calculation',async({page})=>{
 await page.setViewportSize({width:844,height:390});
 await enterWinter(page);
 await navigate(page,'suggestions');
 await calculate(page).click();
 await expect(page.locator('.search-results>li').first()).toBeVisible({timeout:20000});
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 await expect(page.getByTestId('search-stale')).toBeVisible();
 await expect(calculate(page)).toBeDisabled();
 await expect(reason(page)).toContainText('1 · 1Lz');
 await checkFirstView(page);
 await page.getByTestId('search-settings').click();
 await expect(reason(page)).toContainText('1 · 1Lz');
 await page.evaluate(()=>window.scrollTo(0,0));
 await checkFirstView(page);
});

test('all reasons of a long conflict list stay in the scroll area of the page',async({page})=>{
 await page.setViewportSize({width:320,height:568});
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 for(const code of ['1Lz','1F','1Lo','1S','1T','SSpB'])await add(page,code);
 await openAbility(page,'Lz');
 for(const id of ['Lz','F','Lo','S','T','SSp'])await setEnabled(page,id,false);
 await navigate(page,'suggestions');
 const reasons=reason(page).getByRole('listitem');
 await expect(reasons).toHaveCount(6);
 await reasons.first().scrollIntoViewIfNeeded();
 await expect(reasons.first()).toBeInViewport({ratio:1});
 await calculate(page).scrollIntoViewIfNeeded();
 await expect(calculate(page)).toBeInViewport({ratio:1});
 const button=(await calculate(page).boundingBox())!;
 expect(button.y+button.height).toBeLessThanOrEqual((await page.locator('.panel-navigation').boundingBox())!.y);
});
