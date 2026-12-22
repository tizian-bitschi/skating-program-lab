import {expect,test,type Page} from '@playwright/test';
import {libraryKey,parseLibrary} from '../src/library';
import {workspaceKey} from '../src/workspace';
import {add,chooseNewCategory,enterWinter,navigate,openPlanner,saveVersion} from './picker';

const first='No version yet',stored='Version 1',changed='Version 1, changed';
const state=(page:Page)=>page.getByTestId('version-state');
const row=(page:Page)=>page.getByTestId('library-program');
const versions=(page:Page)=>page.evaluate(key=>localStorage.getItem(key),libraryKey).then(raw=>parseLibrary(raw!).programs[0]!.versions.length);
async function start(page:Page){
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
}
// Adult Bronze 2026/27, Communication 2786: 1Lz 0.60, SSp1 1.60, SSpB 1.30, ChSq1 3.50.
async function winter(page:Page){
 await enterWinter(page);
 await saveVersion(page,'Winter');
 await navigate(page,'library');
 await expect(row(page)).toContainText('5.70');
 await expect(state(page)).toHaveText(stored);
}
async function lowerSpin(page:Page){
 await navigate(page,'program');
 const spin=page.getByTestId('program-entry').nth(1);
 await spin.locator('.entry-line').click();
 await spin.getByLabel('Level').selectOption({label:'SSpB'});
 await expect(page.getByTestId('workspace-storage')).toHaveAttribute('data-state','saved');
 await navigate(page,'library');
}
async function active(page:Page,status:string,value:string){
 await expect(row(page).locator('.current')).toHaveText('Active');
 await expect(state(page)).toHaveText(status);
 await expect(row(page)).toContainText(value);
}

test('an active draft has no version before the first save',async({page})=>{
 await start(page);
 await add(page,'1T');
 await navigate(page,'library');
 const draft=page.getByTestId('library-program');
 await expect(draft.locator('.current')).toHaveText('Active');
 for(const [locale,text] of [['de','Noch keine Version'],['ru','Версий пока нет'],['en',first]] as const){
  await page.getByLabel('Language').selectOption(locale);
  await expect(state(page)).toHaveText(text);
 }
 await page.reload();
 await navigate(page,'library');
 await expect(state(page)).toHaveText(first);
});

test('automatic storage keeps the version count and a new version removes the changed state',async({page})=>{
 await winter(page);
 await page.reload();
 await navigate(page,'library');
 await active(page,stored,'5.70');
 await lowerSpin(page);
 await active(page,changed,'5.40');
 expect(await versions(page)).toBe(1);
 await page.reload();
 await navigate(page,'library');
 await active(page,changed,'5.40');
 expect(await versions(page)).toBe(1);
 for(const [locale,current,text] of [['de','Aktiv','Version 1, geändert'],['ru','Активна','Версия 1, изменена'],['en','Active',changed]] as const){
  await page.getByLabel('Language').selectOption(locale);
  await expect(row(page).locator('.current')).toHaveText(current);
  await expect(state(page)).toHaveText(text);
 }
 await saveVersion(page);
 await navigate(page,'library');
 await active(page,'Version 2','5.40');
 expect(await versions(page)).toBe(2);
});

test('Undo to the content of the latest version shows the saved state',async({page})=>{
 await winter(page);
 await lowerSpin(page);
 await active(page,changed,'5.40');
 await navigate(page,'program');
 await page.getByTestId('undo').click();
 await navigate(page,'library');
 await active(page,stored,'5.70');
 expect(await versions(page)).toBe(1);
});

test('each program shows its version state and one is active',async({page})=>{
 await winter(page);
 await page.getByTestId('library-new').click();
 const dialog=page.getByRole('dialog',{name:'New program'});
 await chooseNewCategory(page);
 await dialog.getByRole('textbox').fill('Summer');
 await dialog.getByRole('button',{name:'Create',exact:true}).click();
 await navigate(page,'library');
 await expect(row(page)).toHaveCount(2);
 await expect(row(page).filter({hasText:'Summer'}).getByTestId('version-state')).toHaveText(first);
 await expect(row(page).filter({hasText:'Winter'}).getByTestId('version-state')).toHaveText(stored);
 await expect(row(page).filter({hasText:'Summer'}).locator('.current')).toHaveText('Active');
 await expect(row(page).filter({hasText:'Winter'}).locator('.current')).toHaveCount(0);
});

test('a storage failure does not show the saved state',async({page})=>{
 await winter(page);
 await page.evaluate(key=>{
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(name,value){if(name===key)throw new DOMException('Full','QuotaExceededError');write.call(this,name,value);};
 },workspaceKey);
 await navigate(page,'program');
 await page.getByTestId('program-entry').nth(1).locator('.entry-line').click();
 await page.getByTestId('program-entry').nth(1).getByLabel('Level').selectOption({label:'SSpB'});
 await expect(page.getByTestId('workspace-storage')).toContainText('Workspace could not be saved');
 await navigate(page,'library');
 await active(page,changed,'5.40');
 await navigate(page,'program');
 await expect(page.getByTestId('workspace-storage')).toBeVisible();
 expect(await versions(page)).toBe(1);
});

test('a change in another tab keeps its own message and does not show the saved state',async({page,context})=>{
 await winter(page);
 const other=await context.newPage();
 await openPlanner(other);
 await add(other,'1T');
 await expect(page.getByTestId('workspace-storage')).toContainText('Draft changed in another tab');
 await expect(row(page).locator('.current')).toHaveText('Active');
 await navigate(page,'program');
 await expect(page.locator('.program-line [data-testid=workspace-storage]')).toHaveCount(0);
});

test('the creation dialog has a title and a different confirmation in each language',async({page})=>{
 await start(page);
 await navigate(page,'library');
 for(const [locale,title,confirm] of [['de','Neue Kür','Anlegen'],['ru','Новая программа','Создать'],['en','New program','Create']] as const){
  await page.getByLabel('Language').selectOption(locale);
  await page.getByTestId('library-new').click();
  const dialog=page.getByRole('dialog',{name:title,exact:true});
  await expect(dialog.getByRole('heading')).toHaveText(title);
  await expect(dialog.locator('button.primary')).toHaveText(confirm);
  await dialog.getByRole('button').last().click();
  await expect(dialog).toHaveCount(0);
 }
 await page.getByTestId('library-new').click();
 await chooseNewCategory(page);
 await page.getByRole('button',{name:'Create',exact:true}).click();
 await navigate(page,'library');
 await expect(row(page)).toHaveCount(2);
 await expect(state(page)).toHaveText([first,first]);
});
