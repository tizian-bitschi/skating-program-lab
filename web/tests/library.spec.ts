import {test,expect,type Page} from '@playwright/test';
import {navigate,openPicker} from './picker';
import {libraryKey,parseLibrary} from '../src/library';

async function start(page:Page){
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await expect(page.getByTestId('workspace-storage')).toContainText('saved');
}
async function add(page:Page,code:string){
 await openPicker(page);
 await page.getByTestId('element-query').fill(code);
 await page.getByTestId('add-'+code).click();
 await expect(page.getByRole('dialog')).toHaveCount(0);
}
async function save(page:Page,name:string){
 await navigate(page,'library');
 await page.locator('.library .toolbar input').fill(name);
 await page.getByTestId('library-save').click();
 await expect(page.getByTestId('library-program').filter({hasText:name})).toContainText('Active');
}
async function read(page:Page){
 return parseLibrary(await page.evaluate(key=>localStorage.getItem(key)!,libraryKey));
}

test('opening a saved optional entry does not offer undo release',async({page})=>{
 await start(page);
 await add(page,'1T');
 await navigate(page,'suggestions');
 const box=page.getByRole('checkbox',{name:/^Keep for suggestions · 1 ·/});
 await box.uncheck();
 await save(page,'Optional');
 await navigate(page,'suggestions');
 await box.check();
 await navigate(page,'library');
 const saved=page.getByTestId('library-program').filter({hasText:'Optional'});
 await saved.locator('summary').click();
 await saved.getByTestId('library-version').last().click();
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await navigate(page,'suggestions');
 await expect(box).not.toBeChecked();
 await expect(page.getByRole('button',{name:/^Undo release/})).toHaveCount(0);
});

test('saving, switching and reading older versions preserve edited programs across reloads',async({page})=>{
 await start(page);
 await add(page,'1Lz');
 await save(page,'Autumn');
 await add(page,'SSp1');
 await navigate(page,'library');
 await page.getByTestId('library-new').click();
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await expect(page.getByTestId('program-entry')).toHaveCount(0);
 await add(page,'ChSq1');
 await navigate(page,'library');
 const autumn=page.getByTestId('library-program').filter({hasText:'Autumn'});
 await autumn.locator('summary').click();
 await expect(autumn.getByTestId('library-version')).toHaveCount(2);
 await autumn.getByTestId('library-version').last().click();
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await expect(page.getByTestId('program-entry')).toHaveCount(1);
 await expect(page.getByTestId('program-entry')).toContainText('1Lz');
 await page.reload();
 await navigate(page,'library');
 await expect(autumn).toContainText('Active');
 const saved=await read(page);
 expect(saved.programs[0].versions[1].workspace.entries.map(e=>e.code)).toEqual(['1Lz','SSp1']);
 expect(saved.programs[1].versions.at(-1)?.workspace.entries.map(e=>e.code)).toEqual(['ChSq1']);
});

test('phone favorites, named variants, rename, duplicate and reversible deletion',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await start(page);
 await add(page,'1Lz');
 await save(page,'Spring');
 const programs=page.getByTestId('library-program');
 await programs.first().locator('.star').click();
 await page.getByTestId('library-variant').click();
 await expect(programs).toHaveCount(2);
 const original=programs.first();
 await expect(original.locator('.star')).toHaveAttribute('aria-pressed','true');
 await original.locator('summary').click();
 await original.getByTestId('library-rename').click();
 await original.getByLabel('Program name').fill('Summer');
 await original.getByRole('button',{name:'Rename'}).click();
 await original.getByTestId('library-duplicate').click();
 await expect(programs).toHaveCount(3);
 await original.getByTestId('library-delete').click();
 await expect(programs).toHaveCount(3);
 await original.getByTestId('library-confirm').click();
 await expect(programs).toHaveCount(2);
 await page.reload();
 await navigate(page,'library');
 await page.locator('.library .trash summary').click();
 await page.getByTestId('library-restore').click();
 await expect(programs).toHaveCount(3);
 await expect(original.locator('h3')).toHaveText('Summer');
 await expect(original.locator('.star')).toHaveAttribute('aria-pressed','true');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('an invalid saved version blocks writes and leaves the working program intact',async({page})=>{
 await start(page);
 await add(page,'1Lz');
 await save(page,'Autumn');
 const damaged=await read(page);
 damaged.programs[0].versions[0].workspace.entries[0].code='2A';
 const raw=JSON.stringify(damaged);
 await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key:libraryKey,raw});
 await page.reload();
 await navigate(page,'library');
 await expect(page.locator('.library [role=alert]')).toContainText('Cannot read');
 await expect(page.getByTestId('library-save')).toHaveCount(0);
 expect(await page.evaluate(key=>localStorage.getItem(key),libraryKey)).toBe(raw);
 await navigate(page,'program');
 await expect(page.getByTestId('program-entry')).toContainText('1Lz');
});

test('failed library writes preserve the last valid version',async({page})=>{
 await start(page);
 await save(page,'A');
 const original=await read(page);
 await page.evaluate(key=>{
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(k===key)throw new DOMException('Full','QuotaExceededError');
   set.call(this,k,v);
  };
 },libraryKey);
 await page.getByTestId('library-variant').click();
 await expect(page.locator('.library [role=alert]')).toContainText('Save failed');
 expect(await read(page)).toEqual(original);
});
