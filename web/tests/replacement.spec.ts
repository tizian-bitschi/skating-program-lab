import {expect,test,type Page} from '@playwright/test';
import {selectCategory} from './category';
import {checkTarget,checkText} from './control-bounds';
import {libraryKey,parseLibrary} from '../src/library';
import {add,navigate,openAbility,openPicker,openPlanner,saveVersion} from './picker';

const entries=(page:Page)=>page.getByTestId('program-entry');
const dialog=(page:Page)=>page.locator('.element-picker');
async function start(page:Page,category?:string){
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 if(category)await selectCategory(page,category);
}
async function replace(page:Page,index:number){
 const row=entries(page).nth(index);
 if(await row.getByRole('button',{name:/^Replace/}).count()===0)await row.locator('.entry-line').click();
 await row.getByRole('button',{name:/^Replace/}).click();
 await expect(dialog(page)).toBeVisible();
}
async function addConnection(page:Page,code:string){
 await openPicker(page);
 await page.getByTestId('element-query').fill(code);
 await dialog(page).getByRole('button',{name:'Add connection '+code,exact:true}).click();
 await page.getByTestId('close-element-picker').click();
}

// Adult Bronze 2026/27, Communication 2786: 1Lz 0.60, SSp1 1.60, SSpB 1.30, ChSq1 3.50.
test.describe('touch',()=>{
 test.use({hasTouch:true});
 test('the current spin cannot replace itself and SSpB keeps the position and the required flag',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await start(page);
  for(const code of ['1Lz','SSp1','ChSq1'])await add(page,code);
  await saveVersion(page,'Winter');
  await navigate(page,'program');
  const id=await entries(page).nth(1).getAttribute('data-entry-id');
  const undo=page.getByTestId('undo');
  await undo.click();await page.getByTestId('redo').click();
  await expect(page.getByTestId('redo')).toBeDisabled();
  await replace(page,1);
  const current=dialog(page).getByRole('button',{name:'Current SSp1',exact:true});
  await expect(current).toBeDisabled();
  await expect(dialog(page).locator('.current-choice')).toHaveCount(1);
  await current.evaluate(el=>el.scrollIntoView({block:'center'}));
  await checkTarget(current);
  await checkText(current);
  const box=(await current.boundingBox())!;
  await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
  await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
  await current.evaluate((el:HTMLButtonElement)=>{el.focus();el.click();});
  await expect(current).not.toBeFocused();
  await page.getByTestId('element-query').press('Enter');
  await expect(dialog(page)).toBeVisible();
  await page.getByTestId('close-element-picker').click();
  await expect(entries(page).locator('code')).toHaveText(['1Lz','SSp1','ChSq1']);
  await expect(page.getByTestId('assessment')).toContainText('5.70');
  // No new history entry: the earlier Undo removes the last element.
  await expect(page.getByTestId('redo')).toBeDisabled();
  await undo.click();
  await expect(entries(page).locator('code')).toHaveText(['1Lz','SSp1']);
  await page.getByTestId('redo').click();
  const versions=await page.evaluate(key=>localStorage.getItem(key)!,libraryKey);
  expect(parseLibrary(versions).programs[0]!.versions).toHaveLength(1);

  await replace(page,1);
  await dialog(page).getByRole('button',{name:'Replace SSpB',exact:true}).tap();
  await expect(entries(page).locator('code')).toHaveText(['1Lz','SSpB','ChSq1']);
  await expect(page.getByTestId('assessment')).toContainText('5.40');
  expect(await entries(page).nth(1).getAttribute('data-entry-id')).toBe(id);
  await navigate(page,'suggestions');
  await expect(page.locator('.requirements').getByRole('checkbox').nth(1)).toBeChecked();
 });
});

test('each spin form and level is a different choice',async({page})=>{
 await start(page);
 await add(page,'SSp1');
 await replace(page,0);
 for(const code of ['SSpB','CSSpB','CSSp1'])await expect(dialog(page).getByRole('button',{name:'Replace '+code,exact:true})).toBeEnabled();
 await dialog(page).getByRole('button',{name:'Replace CSSp1',exact:true}).press('Enter');
 await expect(entries(page).locator('code')).toHaveText('CSSp1');
 await replace(page,0);
 await expect(dialog(page).getByRole('button',{name:'Current CSSp1',exact:true})).toBeDisabled();
 await expect(dialog(page).getByRole('button',{name:'Replace SSp1',exact:true})).toBeEnabled();
});

test('a jump and a choreographic sequence are current in the list view',async({page})=>{
 await start(page);
 for(const code of ['1Lz','ChSq1'])await add(page,code);
 for(const [index,code] of [[0,'1Lz'],[1,'ChSq1']] as const){
  await replace(page,index);
  const current=page.getByTestId('add-'+code);
  await expect(current).toHaveAccessibleName('Current '+code);
  await expect(current).toBeDisabled();
  await expect(current).toHaveText('Current');
  await page.getByTestId('close-element-picker').click();
 }
});

test('only the same connection in the same order is current',async({page})=>{
 await start(page,'Adult Gold');
 await addConnection(page,'1Lz+1Lo');
 await replace(page,0);
 await page.getByTestId('close-connections').click();
 const search=page.getByTestId('element-query');
 await search.fill('1Lz+1Lo');
 await expect(dialog(page).getByRole('button',{name:'Current 1Lz+1Lo',exact:true})).toBeDisabled();
 await search.fill('1Lo+1T');
 await expect(dialog(page).getByRole('button',{name:'Replace 1Lo+1T',exact:true})).toBeEnabled();
 await search.fill('1Lo+1Lo');
 await expect(dialog(page).getByRole('button',{name:'Replace 1Lo+1Lo',exact:true})).toBeEnabled();
 await search.fill('1T+1Lo');
 await dialog(page).getByRole('button',{name:'Replace 1T+1Lo',exact:true}).click();
 await expect(entries(page).locator('.entry-line code')).toHaveText('1T+1Lo');
 await replace(page,0);
 await page.getByTestId('close-connections').click();
 await search.fill('1Lo+1T');
 const opposite=dialog(page).getByRole('button',{name:'Replace 1Lo+1T',exact:true});
 await expect(opposite).toBeEnabled();
 await search.fill('1T+1Lo');
 await expect(dialog(page).getByRole('button',{name:'Current 1T+1Lo',exact:true})).toBeDisabled();
});

test('the current connection and its direct step cannot replace themselves',async({page})=>{
 await start(page,'Adult Gold');
 await addConnection(page,'1F+1A+SEQ');
 await add(page,'1Lz');
 await saveVersion(page,'Winter');
 await navigate(page,'program');
 const id=await entries(page).first().getAttribute('data-entry-id');
 await replace(page,0);
 await page.getByTestId('close-connections').click();
 await page.getByTestId('element-query').fill('1F+1A+SEQ');
 const current=dialog(page).getByRole('button',{name:'Current 1F+1A+SEQ',exact:true});
 await expect(current).toBeDisabled();
 const box=(await current.boundingBox())!;
 await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
 await current.evaluate((el:HTMLButtonElement)=>{el.focus();el.click();});
 await page.keyboard.press('Enter');
 await expect(dialog(page)).toBeVisible();
 await page.getByTestId('close-element-picker').click();
 // The last history entry is still the added Lutz.
 await page.getByTestId('undo').click();
 await expect(entries(page).locator('.entry-line code')).toHaveText('1F+1A+SEQ');
 await page.getByTestId('redo').click();
 const versions=await page.evaluate(key=>localStorage.getItem(key)!,libraryKey);
 expect(parseLibrary(versions).programs[0]!.versions).toHaveLength(1);
 await replace(page,0);
 await page.getByTestId('close-connections').click();
 await page.getByTestId('element-query').fill('1Lz+1Lo');
 await dialog(page).getByRole('button',{name:'Replace 1Lz+1Lo',exact:true}).press('Enter');
 await expect(entries(page).locator('.entry-line code')).toHaveText(['1Lz+1Lo','1Lz']);
 expect(await entries(page).first().getAttribute('data-entry-id')).toBe(id);
 await navigate(page,'suggestions');
 await expect(page.locator('.requirements').getByRole('checkbox').first()).toBeChecked();
});

test('the current choice stays current after a change of category',async({page})=>{
 await start(page);
 await add(page,'SSp1');
 await addConnection(page,'1Lz+1Lo');
 await selectCategory(page,'Adult Silver');
 await replace(page,0);
 await expect(dialog(page).getByRole('button',{name:'Current SSp1',exact:true})).toBeDisabled();
 await page.getByTestId('close-element-picker').click();
 await replace(page,1);
 await page.getByTestId('close-connections').click();
 await page.getByTestId('element-query').fill('1Lz+1Lo');
 await expect(dialog(page).getByRole('button',{name:'Current 1Lz+1Lo',exact:true})).toBeDisabled();
});

test('the current label fits in each language at 320 px',async({page})=>{
 await page.setViewportSize({width:320,height:568});
 await start(page);
 for(const code of ['1Lz','SSp1'])await add(page,code);
 for(const [locale,text] of [['de','Aktuell'],['ru','Сейчас выбрано'],['en','Current']] as const){
  await page.getByLabel(/^(Language|Sprache|Язык)$/).selectOption(locale);
  for(const [index,code] of [[0,'1Lz'],[1,'SSp1']] as const){
   const row=entries(page).nth(index);
   if(!await row.locator('button.swap').isVisible())await row.locator('.entry-line').click();
   await row.locator('button.swap').click();
   const current=page.getByTestId('add-'+code);
   await expect(current).toContainText(text);
   await current.evaluate(el=>el.scrollIntoView({block:'center'}));
   await checkText(current);
   await page.getByTestId('close-element-picker').click();
  }
 }
});

test('ordinary addition permits the same element and connection again',async({page})=>{
 await start(page,'Adult Gold');
 for(let i=0;i<2;i++)await add(page,'CCoSp1');
 for(let i=0;i<2;i++)await addConnection(page,'1Lz+1Lo');
 await expect(entries(page)).toHaveCount(4);
 await openPicker(page);
 await expect(dialog(page).locator('.current-choice')).toHaveCount(0);
});

test('jumps have a class and spins have a level in each language',async({page})=>{
 await start(page,'Adult Masters');
 for(const code of ['1A','CCoSp1','StSq1'])await add(page,code);
 for(const index of [2,1,0]){
  const row=entries(page).nth(index);
  const select=row.getByRole('combobox');
  if(!await select.isVisible())await row.locator('.entry-line').click();
  for(const [locale,jump,level] of [['de','Sprungklasse','Level'],['ru','Класс прыжка','Уровень'],['en','Jump class','Level']] as const){
   await page.getByLabel(/^(Language|Sprache|Язык)$/).selectOption(locale);
   await expect(select).toHaveAccessibleName(index?level:jump);
   await expect(row.locator('label').filter({has:page.getByRole('combobox')})).toContainText(index?level:jump);
  }
 }
 await entries(page).first().getByLabel('Jump class').selectOption({label:'2A'});
 await expect(entries(page).first().locator('.entry-line code')).toHaveText('2A');
});

test('Ability shows the codes of the choreographic elements and keeps the forms',async({page})=>{
 await start(page);
 await openAbility(page,'ChSq');
 const control=page.getByTestId('fader-ChSq');
 await control.press('Home');
 await expect(control).toHaveValue('0');
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('skating-c2-workspace')!).personalLimits.unlevelledElements)).toEqual({ChSq:false});
 for(const [category,form] of [['Adult Bronze','ChSq'],['Adult Gold','ChSp']] as const){
  await selectCategory(page,category);
  await expect(page.locator(`label[for=fader-${form}]`)).toContainText(form+'1');
 }
});
