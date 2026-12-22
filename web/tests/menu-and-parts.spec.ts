import {expect,test,type Locator,type Page} from '@playwright/test';
import {libraryKey,parseLibrary} from '../src/library';
import {checkTarget,checkText} from './control-bounds';
import {add,enterWinter,navigate,openPicker,openPlanner,saveVersion} from './picker';

const entries=(page:Page)=>page.getByTestId('program-entry').locator('.entry-line code');
const menu=(page:Page)=>page.locator('.work-actions .program-menu');
async function winter(page:Page){
 await enterWinter(page);
 await saveVersion(page,'Winter');
 await navigate(page,'program');
}
const library=(page:Page)=>page.evaluate(key=>localStorage.getItem(key)!,libraryKey).then(parseLibrary);
const border=(button:Locator)=>button.evaluate(el=>{
 const style=getComputedStyle(el);
 return [style.borderTopWidth,style.borderRightWidth,style.borderBottomWidth,style.borderLeftWidth].every(width=>parseFloat(width)>=1);
});

for(const [width,height] of [[320,568],[390,844],[844,390],[1280,900]] as const){
 test(`all menu actions have a symbol beside the text at ${width} x ${height}`,async({page})=>{
  await page.setViewportSize({width,height});
  await winter(page);
  for(const locale of ['de','ru','en']){
   await page.getByLabel(/^(Language|Sprache|Язык)$/).selectOption(locale);
   await page.getByTestId('program-menu').click();
   const buttons=menu(page).getByRole('button');
   // Seven actions apply to the program. The first button closes the menu.
   await expect(buttons).toHaveCount(8);
   for(const button of (await buttons.all()).slice(1)){
    await button.scrollIntoViewIfNeeded();
    await checkTarget(button);
    await checkText(button);
    await expect(button.locator('svg[aria-hidden=true]')).toHaveCount(1);
    const [symbol,text]=await button.evaluate(el=>{
     const range=document.createRange();range.selectNodeContents(el);range.setStartAfter(el.querySelector('svg')!);
     return [el.querySelector('svg')!.getBoundingClientRect().toJSON(),range.getBoundingClientRect().toJSON()];
    });
    expect(symbol.right).toBeLessThan(text.left);
    expect(Math.abs(symbol.top+symbol.height/2-text.top-text.height/2)).toBeLessThan(4);
   }
   await page.keyboard.press('Escape');
   await expect(menu(page)).toBeHidden();
  }
 });
}

test('the menu backdrop is dark and dismissal leaves Winter unchanged',async({page})=>{
 await winter(page);
 const before=await library(page),trigger=page.getByTestId('program-menu');
 await trigger.click();
 // The page must be clearly darker: at least half of the light behind the dialog is blocked.
 const alpha=await menu(page).evaluate(el=>{
  const color=getComputedStyle(el,'::backdrop').backgroundColor.match(/[\d.]+/g)!.map(Number);
  return color[3]??1;
 });
 expect(alpha).toBeGreaterThanOrEqual(.5);
 for(let i=0;i<8;i++){
  await page.keyboard.press('Tab');
  // The browser can also give focus to its own controls. The page behind the dialog stays inactive.
  expect(await page.evaluate(()=>document.activeElement===document.body||!!document.activeElement?.closest('.program-menu'))).toBe(true);
 }
 for(const dismiss of [()=>page.keyboard.press('Escape'),()=>menu(page).getByRole('button',{name:'Close',exact:true}).click(),()=>page.goBack()]){
  if(!await menu(page).isVisible())await trigger.click();
  await dismiss();
  await expect(menu(page)).toBeHidden();
  await expect(trigger).toBeFocused();
 }
 await expect(entries(page)).toHaveText(['1Lz','SSp1','ChSq1']);
 await expect(page.getByTestId('assessment')).toContainText('5.70');
 expect(await library(page)).toEqual(before);
});

test('each menu action runs one time',async({page})=>{
 await winter(page);
 await add(page,'1T');
 const open=()=>page.getByTestId('program-menu').click();
 await open();
 await menu(page).getByRole('button',{name:'Save version',exact:true}).dblclick();
 await expect.poll(async()=>(await library(page)).programs[0]!.versions.length).toBe(2);
 // A second Back would leave the program view.
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await expect(entries(page)).toHaveText(['1Lz','SSp1','ChSq1','1T']);
 for(const [action,title,count] of [['Rename','Rename',1],['Make a copy','Make a copy',2]] as const){
  await open();
  await menu(page).getByRole('button',{name:action,exact:true}).dblclick();
  const dialog=page.getByRole('dialog',{name:title,exact:true});
  await expect(dialog).toHaveCount(1);
  await dialog.getByRole('textbox').fill('After '+action);
  await dialog.getByRole('textbox').press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
  await expect(page.getByRole('heading',{level:1})).toHaveText('After '+action);
  await expect.poll(async()=>(await library(page)).programs.length).toBe(count);
 }
 await add(page,'1T');
 await open();
 await menu(page).getByRole('button',{name:'Training sheet',exact:true}).dblclick();
 await expect(page.getByRole('article')).toBeVisible();
 await page.goBack();
 await expect(page.getByTestId('program-menu')).toBeFocused();
});

test.describe('jump parts',()=>{
 test.use({hasTouch:true,viewport:{width:390,height:844}});
 test('1Lz and 1Lo by touch give 1.10 and an empty search field',async({page})=>{
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  await openPicker(page);
  const dialog=page.locator('.element-picker'),search=page.getByTestId('element-query');
  await page.getByTestId('open-connections').tap();
  const next=(code:string)=>dialog.getByRole('button',{name:'Next part: '+code,exact:true});
  for(const button of await dialog.locator('.connection-options button').all()){
   await checkTarget(button);
   await checkText(button);
   expect(await border(button)).toBe(true);
  }
  await page.screenshot({path:test.info().outputPath('jump-parts.png')});
  await next('1Lz').tap();
  const selected=dialog.locator('[data-prefix]');
  await expect(selected).toHaveText('1Lz');
  expect(await border(selected)).toBe(true);
  await expect(search).toHaveValue('');
  await next('1Lo').tap();
  await expect(dialog.locator('.table-value')).toContainText('1.10');
  await dialog.getByRole('button',{name:'Add connection 1Lz+1Lo',exact:true}).tap();
  await expect(search).toHaveValue('');
  // Direct entry of the same code is a separate path.
  await search.fill('1Lz+1Lo');
  await expect(dialog.locator('.table-value')).toContainText('1.10');
  await dialog.getByRole('button',{name:'Add connection 1Lz+1Lo',exact:true}).tap();
  await expect(search).toHaveValue('');
  await page.getByTestId('close-element-picker').tap();
  await expect(entries(page)).toHaveText(['1Lz+1Lo','1Lz+1Lo']);
 });
 test('part buttons show focus and keep a tap while the next parts load',async({page})=>{
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  await navigate(page,'exclusions');
  const builder=page.getByTestId('connection-exclusions');
  await builder.getByText('Add exclusion',{exact:true}).tap();
  const parts=builder.locator('.connection-options button');
  await expect(parts.first()).toBeEnabled();
  expect(await border(parts.first())).toBe(true);
  await parts.first().focus();
  await page.keyboard.press('Tab');
  await expect(parts.nth(1)).toBeFocused();
  expect(await parts.nth(1).evaluate(el=>parseFloat(getComputedStyle(el).outlineWidth))).toBeGreaterThanOrEqual(2);
  let release!:()=>void;const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/api/v1/connections/options',async route=>{await gate;await route.continue();});
  await page.keyboard.press('Enter');
  const selected=builder.locator('[data-prefix]');
  await expect(selected).toHaveText(['1Lo']);
  await expect(parts.nth(1)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(selected).toHaveText(['1Lo']);
  release();
  await expect(selected).toHaveText(['1Lo','1Lo']);
  // Bronze permits two jumps. The other buttons keep their places but do nothing.
  await expect(parts.first()).toBeDisabled();
  expect(await parts.first().evaluate(el=>Number(getComputedStyle(el).opacity))).toBeLessThan(1);
  expect(await border(parts.first())).toBe(true);
 });
});
