import {test,expect,type Page} from '@playwright/test';
import {checkText,checkTarget} from './control-bounds';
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
 await expect(page.getByTestId('workspace-storage')).toContainText('Changed since the last version');
 const other=page.getByTestId('library-program').filter({hasText:'ChSq1'});
 await other.locator('summary').click();
 await other.getByRole('button',{name:'Make a copy · Program',exact:true}).click();
 await expect(page.getByTestId('library-program')).toHaveCount(3);
 const saved=await read(page);
 expect(saved.programs[2].versions[0].workspace.entries.map(e=>e.code)).toEqual(['ChSq1']);
 expect(saved.activeId).toBe(saved.programs[0].id);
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
 await original.getByRole('button',{name:'Rename',exact:true}).click();
 await page.getByLabel('Copy or new program name').fill('Training');
 const copy=page.getByRole('button',{name:'Make a copy · Draft · Summer',exact:true});
 await expect(copy).toHaveCount(1);
 await copy.click();
 await expect(programs).toHaveCount(3);
 await expect(programs.filter({hasText:'Training'})).toHaveCount(1);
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
 await expect(page.getByText(/Draft saved on this device|^Saved$/)).not.toBeVisible();
 expect(await read(page)).toEqual(original);
});

test('draft storage and version history report different changes',async({page})=>{
 await start(page);
 await add(page,'1T');
 const status=page.getByTestId('workspace-storage');
 await expect(status).toContainText('Draft saved on this device');
 await expect(status).toContainText('Only in this browser profile on this site');
 await expect(status).toContainText('No version yet');
 await page.getByRole('textbox',{name:'Program name'}).fill('Winter');
 await expect(status).toContainText('Name not saved');
 await page.getByRole('button',{name:'Save version',exact:true}).click();
 await expect(status).not.toContainText('No version yet');
 await add(page,'1S');
 await expect(status).toContainText('Changed since the last version');
 await page.reload();
 await expect(status).toContainText('Changed since the last version');
 await expect(page.getByTestId('program-entry')).toHaveCount(2);
 expect((await read(page)).programs[0].versions[0].workspace.entries.map(e=>e.code)).toEqual(['1T']);
});

test('another tab cannot silently replace a saved version',async({page,context})=>{
 await start(page);
 await add(page,'1T');
 await save(page,'Winter');
 const second=await context.newPage();
 await start(second);
 await add(second,'1S');
 const draft=page.getByTestId('workspace-storage');
 await expect(draft).toContainText('Draft changed in another tab');
 await expect(draft).not.toContainText('Draft saved on this device');
 await second.getByTestId('save-version').click();
 await expect(second.getByText('Version saved.',{exact:true})).toBeVisible();
 await expect(page.getByRole('alert').filter({hasText:'library'})).toContainText('another tab');
 await expect(page.getByText('Saved',{exact:true})).not.toBeVisible();
 await page.getByRole('button',{name:'Reload library'}).click();
 await expect(draft).toContainText('Draft changed in another tab');
 await Promise.all([page.waitForEvent('load'),page.getByRole('button',{name:'Retry local workspace'}).click()]);
 await expect(draft).toContainText('Draft saved on this device');
 await expect(page.getByTestId('library-program')).toContainText('1T · 1S');
 const saved=await read(page);
 expect(saved.programs[0].versions.map(v=>v.workspace.entries.map(e=>e.code))).toEqual([['1T'],['1T','1S']]);
});

test.describe('localized version and copy actions',()=>{
 test.use({hasTouch:true});
 for(const [width,height] of [[320,800],[360,800],[390,844],[1280,900]]){
  test(`save, copy and rename only the target at ${width}px`,async({page},info)=>{
   await page.setViewportSize({width,height});
   await start(page);
   await add(page,'1T');
   const name='Winter';
   await page.getByRole('textbox',{name:'Program name'}).fill(name);
   const button=page.getByTestId('save-version');
   for(const [locale,save,copy,rename,draft,saved] of [
    ['de','Version speichern','Als Kopie anlegen','Umbenennen','Entwurf','Entwurf auf diesem Gerät gespeichert'],
    ['ru','Сохранить версию','Создать копию','Переименовать','Черновик','Черновик сохранён на этом устройстве'],
    ['en','Save version','Make a copy','Rename','Draft','Draft saved on this device']
   ]){
    await page.getByLabel('Language').selectOption(locale);
    await expect(button).toHaveText(save);
    await expect(button).toHaveAccessibleName(save);
    await checkText(button);
    await checkTarget(button);
    await expect(page.getByTestId('workspace-storage')).toContainText(saved);
    if(locale==='de')await button.press('Enter');
    await navigate(page,'library');
    const original=page.getByTestId('library-program').first();
    const make=page.getByTestId('library-variant');
    await expect(make).toHaveAccessibleName(copy+' · '+draft+' · Winter');
    await checkText(make);
    await checkTarget(make);
    const pencil=original.getByTestId('library-rename');
    await expect(pencil).toHaveAccessibleName(rename+' · Winter');
    await checkTarget(pencil);
    if(locale==='en'){
     await make.tap();
     await expect(page.getByTestId('library-program')).toHaveCount(2);
     await page.screenshot({path:info.outputPath('library.png'),fullPage:true});
    }
    await navigate(page,'program');
   }
   await add(page,'1S');
   await button.tap();
   await navigate(page,'library');
   const copy=page.getByTestId('library-program').filter({hasText:'Winter · Copy'});
   await copy.getByRole('button',{name:'Rename · Winter · Copy'}).tap();
   await copy.getByLabel('Program name').fill('Summer');
   await copy.getByLabel('Program name').press('Enter');
   const data=await read(page);
   expect(data.programs.map(p=>[p.name,p.versions.map(v=>v.workspace.entries.map(e=>e.code))])).toEqual([
    ['Winter',[['1T'],['1T','1S']]],['Summer',[['1T']]]
   ]);
   expect(data.activeId).toBe(data.programs[0].id);
  });
 }
});

for(const blocked of ['workspace','library']){
 test(`failed switch keeps the original draft and copy separate when ${blocked} storage is full`,async({page})=>{
  await start(page);
  await add(page,'1T');
  await save(page,'Winter');
  await page.getByTestId('library-variant').click();
  await add(page,'1S');
  await navigate(page,'library');
  // The original has an unsaved second entry. The independent copy has only 1T.
  const before=await read(page);
  await page.evaluate(({blocked,copyId})=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(key,value){
    if(key==='skating-c2-'+blocked&&(blocked==='workspace'||JSON.parse(value).activeId===copyId)){
     throw new DOMException('Full','QuotaExceededError');
    }
    set.call(this,key,value);
   };
  },{blocked,copyId:before.programs[1].id});
  await page.getByTestId('library-program').filter({hasText:'Winter · Copy'}).getByTestId('library-open').click();
  await expect(page.getByRole('alert')).toContainText(/could not be saved|Save failed/);
  await page.reload();
  await navigate(page,'library');
  await page.getByTestId('library-save').click();
  const after=await read(page);
  expect(after.activeId).toBe(before.activeId);
  expect(after.programs[1]).toEqual(before.programs[1]);
  expect(after.programs[0].versions.map(v=>v.workspace.entries.map(e=>e.code))).toEqual([['1T'],['1T','1S']]);
 });
}
