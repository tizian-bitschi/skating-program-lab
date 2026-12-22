import {expect,test,type Page} from './search-fixture';
import {checkTarget} from './control-bounds';
import {add,navigate,openAbility,openPlanner,setEnabled} from './picker';

const undo=(page:Page)=>page.getByTestId('undo'),redo=(page:Page)=>page.getByTestId('redo');
const entries=(page:Page)=>page.getByTestId('program-entry').locator('.entry-line code');
async function start(page:Page){
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
}
async function levelWithTitle(page:Page){
 // A narrow phone shows the category in place of the title.
 const narrow=page.viewportSize()!.width<=600;
 const title=(await (narrow?page.getByTestId('category'):page.locator('#area-ability h1')).boundingBox())!,symbol=(await undo(page).boundingBox())!;
 expect(Math.abs(title.y+title.height/2-symbol.y-symbol.height/2)).toBeLessThan(6);
}
async function adoptFirst(page:Page){
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 await page.getByTestId('adopt-result').first().click({timeout:20000});
 await expect(entries(page).first()).toBeVisible();
}

for(const [width,height] of [[320,568],[390,844],[844,390],[1280,900]] as const){
 test(`the undo symbol keeps its position and names the Ability change at ${width} x ${height}`,async({page})=>{
  await page.setViewportSize({width,height});
  await start(page);
  await add(page,'1T');
  await openAbility(page,'Lz');
  await page.evaluate(()=>window.scrollTo(0,0));
  const before={undo:await undo(page).boundingBox(),redo:await redo(page).boundingBox()};
  await expect(undo(page)).toHaveAccessibleName('Undo');
  await setEnabled(page,'Lz',false);
  await page.evaluate(()=>window.scrollTo(0,0));
  expect({undo:await undo(page).boundingBox(),redo:await redo(page).boundingBox()}).toEqual(before);
  await expect(undo(page).locator('svg[aria-hidden=true]')).toHaveCount(1);
  await expect(undo(page)).toHaveText('');
  await checkTarget(undo(page));
  for(const [locale,name] of [['de','Änderung im Können rückgängig machen'],['ru','Отменить изменение навыков'],['en','Undo ability change']] as const){
   await page.getByLabel(/^(Language|Sprache|Язык)$/).selectOption(locale);
   await expect(undo(page)).toHaveAccessibleName(name);
   await undo(page).hover();
   await expect(page.getByRole('tooltip',{name,exact:true})).toBeInViewport({ratio:1});
   await page.mouse.move(0,height-1);
  }
  await expect(undo(page)).not.toHaveAttribute('aria-keyshortcuts');
  await expect(redo(page)).toBeDisabled();
  await undo(page).press('Enter');
  await expect(page.getByTestId('ability-feedback')).toHaveText('Ability change undone.');
  await levelWithTitle(page);
  await expect(page.getByTestId('fader-Lz')).not.toHaveValue('0');
  await expect(undo(page)).toHaveAccessibleName('Undo');
  await expect(undo(page)).toHaveAttribute('aria-keyshortcuts','Control+z Meta+z');
  await expect(entries(page)).toHaveText(['1T']);
  // The restored limit is the last edit in the history.
  await undo(page).click();
  await expect(page.getByTestId('fader-Lz')).toHaveValue('0');
  await levelWithTitle(page);
 });
}

test('the Ability undo keeps later edits and Ctrl+Z reverses the last edit',async({page})=>{
 await start(page);
 await setEnabled(page,'Lz',false);
 await add(page,'1T');
 await openAbility(page,'Lz');
 await undo(page).click();
 await expect(page.getByTestId('fader-Lz')).not.toHaveValue('0');
 await expect(entries(page)).toHaveText(['1T']);
 await setEnabled(page,'Lz',false);
 await add(page,'1S');
 await openAbility(page,'Lz');
 await page.keyboard.press('Control+z');
 await expect(entries(page)).toHaveText(['1T']);
 await expect(page.getByTestId('fader-Lz')).toHaveValue('0');
});

test('undo of the first adoption leaves only redo',async({page})=>{
 await start(page);
 await expect(undo(page)).toBeDisabled();
 await adoptFirst(page);
 const adopted=await entries(page).allTextContents();
 await undo(page).click();
 await expect(page.getByTestId('adoption-feedback')).toHaveText('Previous program restored.');
 await expect(undo(page)).toBeDisabled();
 await expect(redo(page)).toBeEnabled();
 for(const [locale,text] of [['de','Vorherige Kür wiederhergestellt.'],['ru','Предыдущая программа восстановлена.'],['en','Previous program restored.']] as const){
  await page.getByLabel(/^(Language|Sprache|Язык)$/).selectOption(locale);
  await expect(page.getByTestId('adoption-feedback')).toHaveText(text);
 }
 await redo(page).click();
 await expect(entries(page)).toHaveText(adopted);
});

test('after a Lutz change, undo of an adoption leaves undo and redo',async({page})=>{
 await start(page);
 await setEnabled(page,'Lz',false);
 await adoptFirst(page);
 // Adult Bronze without Lutz, Communication 2786. See the eight layouts in guide/suggestions.md.
 await expect(page.getByTestId('assessment')).toContainText('10.70');
 const adopted=await entries(page).allTextContents();
 await undo(page).click();
 await expect(entries(page)).toHaveCount(0);
 await expect(undo(page)).toBeEnabled();
 await expect(redo(page)).toBeEnabled();
 await redo(page).click();
 await expect(entries(page)).toHaveText(adopted);
 await expect(page.getByTestId('assessment')).toContainText('10.70');
 await undo(page).click();
 await undo(page).click();
 await navigate(page,'ability');
 await expect(page.getByTestId('fader-Lz')).not.toHaveValue('0');
});

test.describe('expansion',()=>{
 test.use({hasTouch:true,viewport:{width:390,height:844}});
 test('each suggestion has one expansion control with one keyboard stop',async({page})=>{
  await start(page);
  await setEnabled(page,'Lz',false);
  await navigate(page,'suggestions');
  await page.getByTestId('calculate').tap();
  const cards=page.locator('.search-results [data-result-id]');
  await expect(cards).toHaveCount(8,{timeout:20000});
  for(const card of await cards.all()){
   // The controls are the check box, the summary and the adoption button.
   const stops=await card.evaluate(el=>Array.from(el.querySelectorAll<HTMLElement>('a,button,input,select,summary,[tabindex]'))
    .filter(item=>item.checkVisibility()&&item.tabIndex>=0).map(item=>item.localName));
   expect(stops).toEqual(['input','summary','button']);
  }
  const card=cards.first(),details=card.getByTestId('result-details'),summary=card.locator('summary');
  await expect(summary.locator('svg')).toHaveCount(1);
  await expect(summary.locator('svg')).toHaveAttribute('aria-hidden','true');
  expect(await summary.evaluate(el=>[getComputedStyle(el,'::before').content,getComputedStyle(el,'::after').content])).toEqual(['none','none']);
  // The text and its arrow are together.
  const text=(await summary.locator('.show').boundingBox())!,arrow=(await summary.locator('svg').boundingBox())!;
  expect(arrow.x-text.x-text.width).toBeLessThan(12);
  expect(Math.abs(arrow.y+arrow.height/2-text.y-text.height/2)).toBeLessThan(4);
  const closed=(await summary.locator('.expansion').boundingBox())!;
  await summary.locator('svg').tap();
  await expect(details).toHaveJSProperty('open',true);
  await expect(summary).toContainText('Hide elements');
  const open=(await summary.locator('.expansion').boundingBox())!,box=(await summary.boundingBox())!;
  expect(open.y).toBeLessThanOrEqual(closed.y+16);
  expect(open.y).toBeGreaterThan(box.y);
  await summary.getByText('Hide elements').tap();
  await expect(details).toHaveJSProperty('open',false);
  for(const [key,open] of [['Enter',true],['Space',false]] as const){
   await summary.press(key);
   await expect(details).toHaveJSProperty('open',open);
  }
  await summary.press('Enter');
  await expect(summary.locator('.expansion')).toBeVisible();
  // #208, Test 7: two suggestions have two solo Flips and 1Lo+1Lo.
  const pair=cards.filter({hasText:'1Lo+1Lo'}).first();
  await pair.locator('summary').press('Enter');
  await expect(pair.locator('.suggestion-elements code').filter({hasText:/^1F$/})).toHaveCount(2);
 });
});
