import {test,expect,type Page} from '@playwright/test';
import {checkText,checkTarget} from './control-bounds';
import {navigate,openPicker} from './picker';
import {libraryKey,parseLibrary} from '../src/library';
import {workspaceKey} from '../src/workspace';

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

test('library checks limit requests and discard late values after a version change',async({page,context})=>{
 await start(page);
 for(const code of ['1Lz','SSp1','ChSq1'])await add(page,code);
 await save(page,'Winter');
 await expect(page.getByText('Credited BV: 5.70',{exact:true})).toBeVisible();
 const original=await read(page);
 const sample=original.programs[0];
 for(const [index,entry] of sample.versions[0].workspace.entries.entries()){
  const copy=structuredClone(sample);
  copy.id=copy.name=entry.code;
  copy.versions[0].at+=3-index;
  copy.versions[0].workspace.entries=[entry];
  original.programs.push(copy);
 }
 const other=await context.newPage();
 await other.goto('/');
 const update=async()=>{
  await other.evaluate(({key,data})=>localStorage.setItem(key,JSON.stringify(data)),{key:libraryKey,data:original});
  await page.getByRole('button',{name:'Reload library'}).click();
 };
 let release!:()=>void;
 const gate=new Promise<void>(resolve=>{release=resolve;});
 const calls:string[]=[];
 let running=0,peak=0;
 await page.route('**/api/v1/program-assessments',async route=>{
  const input=route.request().postDataJSON();
  const code=input.entries[0].elementKey.split(':').at(-2);
  calls.push(code);
  peak=Math.max(peak,++running);
  if(code==='SSp1'&&input.entries.length===1&&calls.filter(c=>c==='SSp1').length===1){
   await route.fetch();
   running--;
   return route.abort();
  }
  const response=await route.fetch();
  if(code==='1Lz')await gate;
  running--;
  await route.fulfill({response});
 });
 await update();
 const row=(name:string)=>page.getByTestId('library-program').filter({has:page.getByRole('heading',{name,exact:true})});
 // Communication 2786. ChSq1 earns 3.50. SSp1 adds 1.60 to the revised program.
 await expect(row('SSp1')).toContainText('Credited BV: Unknown');
 await expect(row('SSp1')).toContainText('Category findings: Unknown');
 await expect(row('SSp1')).toContainText('Personal conflicts: Unknown');
 await expect(row('ChSq1')).toContainText('Credited BV: 3.50');
 await expect(row('1Lz')).toContainText('Assessing');
 expect(await read(page)).toEqual(original);
 const revised=structuredClone(sample.versions[0]);
 revised.workspace.entries.shift();
 revised.at+=4;
 original.programs[1].versions.push(revised);
 await update();
 await expect(row('1Lz')).toContainText('Credited BV: 5.10');
 const late=page.waitForResponse(r=>r.url().endsWith('program-assessments')&&r.request().postDataJSON().entries[0].elementKey.includes(':1Lz:'));
 release();
 await (await late).finished();
 await expect(row('SSp1')).toContainText('Credited BV: 1.60');
 await navigate(page,'program');
 await navigate(page,'library');
 await expect(row('1Lz')).toContainText('Credited BV: 5.10');
 expect(peak).toBeLessThanOrEqual(2);
 expect(calls.sort()).toEqual(['1Lz','ChSq1','SSp1','SSp1','SSp1']);
 expect(await read(page)).toEqual(original);
 await navigate(page,'program');
 await page.getByTestId('undo').click();
 await expect(page.getByTestId('program-entry').locator('code')).toHaveText(['1Lz','SSp1']);
});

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
 // Communication 2786. 1Lz earns 0.60 and SSp1 adds 1.60.
 await expect(autumn).toContainText('Credited BV: 2.20');
 await autumn.locator('summary').click();
 await expect(autumn.getByTestId('library-version')).toHaveCount(2);
 await autumn.getByTestId('library-version').last().click();
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await expect(page.getByTestId('program-entry')).toHaveCount(1);
 await expect(page.getByTestId('program-entry')).toContainText('1Lz');
 await navigate(page,'library');
 await expect(autumn).toContainText('Credited BV: 0.60');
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

async function blockWrite(page:Page,key:string){
 await page.evaluate(key=>{
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(k===key)throw new DOMException('Full','QuotaExceededError');
   set.call(this,k,v);
  };
 },key);
}

test('active library row matches the draft after a workspace write fails',async({page})=>{
 await start(page);
 await add(page,'1T');
 await save(page,'Winter');
 const original=await read(page);
 await navigate(page,'program');
 await blockWrite(page,workspaceKey);
 await add(page,'1Lz');
 await expect(page.getByTestId('workspace-storage')).toContainText('Workspace could not be saved');
 await navigate(page,'library');
 const active=page.getByTestId('library-program');
 await expect(active).toContainText('Credited BV: 1.00');
 await expect(active).toContainText('1T · 1Lz');
 await expect(active).toContainText('Changed since the last version');
 await expect(page.getByTestId('library-save')).toBeDisabled();
 expect(await read(page)).toEqual(original);
});

test('failed library writes preserve the last valid version',async({page})=>{
 await start(page);
 await save(page,'A');
 const original=await read(page);
 await blockWrite(page,libraryKey);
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
    const [favorite,bv,category,personal]={
     de:['Favorit','Basiswert: 0,40','Kategoriehinweise: 0','Persönliche Konflikte: 0'],
     ru:['Избранное','Зачтённая базовая стоимость: 0,40','Замечания по категории: 0','Личные ограничения: 0'],
     en:['Favorite','Credited BV: 0.40','Category findings: 0','Personal conflicts: 0']
    }[locale]!;
    const star=original.getByRole('button',{name:favorite+' · Winter',pressed:false});
    await checkTarget(star);
    await pencil.focus();
    await pencil.press('Shift+Tab');
    await expect(star).toBeFocused();
    await expect(original.getByRole('tooltip')).toHaveText(favorite);
    for(const text of [bv,category,personal]){
     const value=original.getByText(text,{exact:true});
     await expect(value).toBeVisible();
     await value.evaluate(el=>el.scrollIntoView({block:'center'}));
     await checkText(value);
    }
    if(locale==='en'){
     await make.tap();
     await expect(page.getByTestId('library-program')).toHaveCount(2);
     await expect(original).toContainText(bv);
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
   const rows=page.getByTestId('library-program');
   const star=page.getByRole('button',{name:'Favorite · Summer',exact:true});
   const data=await read(page);
   await expect(rows.first()).toContainText('Winter');
   await star.press('Enter');
   await expect(star).toBeFocused();
   await expect(star).toHaveAttribute('aria-pressed','true');
   // Communication 2786. A single toe loop and a single Salchow each earn 0.40.
   await expect(rows.first()).toContainText('Summer');
   await expect(rows.first()).toContainText('Credited BV: 0.40');
   await expect(rows.last()).toContainText('Credited BV: 0.80');
   data.programs[1].favorite=true;
   expect(await read(page)).toEqual(data);
   await star.tap();
   await expect(rows.first()).toContainText('Winter');
   await expect(rows.first()).toContainText('Credited BV: 0.80');
   await expect(star).toHaveAttribute('aria-pressed','false');
   if(width===1280){
    await star.press('Enter');
    await page.setViewportSize({width:1440,height:940});
   }
   await star.blur();
   await page.mouse.move(0,0);
   await page.screenshot({path:info.outputPath('library.png'),fullPage:true});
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

test('a training note restores both passes from the sheet without generation',async({page})=>{
 await start(page);
 await add(page,'1Lz');
 await navigate(page,'training');
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 await button('Practise steps').click();
 await button('Generate pattern').click();
 const card=page.locator('#area-steps article');
 const original=await card.innerText();
 await expect(button('Training note')).toBeVisible();
 await button('Training note').click();
 await page.getByRole('dialog').getByRole('button',{name:'Save version'}).click();
 const library=await read(page);
 await expect(page.getByRole('dialog')).toContainText(library.programs[0].name);
 await button('Attach pattern').click();
 await button('Close').click();
 await page.goBack();
 await expect(button('Practise steps')).toBeFocused();
 await page.reload();
 const requests:string[]=[];
 page.on('request',req=>requests.push(req.url()));
 await navigate(page,'training');
 await button('Practise steps').click();
 await button('Training note').click();
 await button('Open pattern').click();
 await expect(card).toHaveText(original,{useInnerText:true});
 await button('Repeat').click();
 await expect(button('Repeat')).toHaveAttribute('aria-pressed','true');
 expect(requests.filter(url=>url.includes('step-patterns'))).toEqual([]);
 expect(await read(page)).toEqual(library);
});

const action=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
test('a failed first version keeps the training note dialog and original card',async({page})=>{
 await start(page);
 await add(page,'1Lz');
 await navigate(page,'steps');
 await action(page,'Generate pattern').click();
 const card=page.locator('#area-steps article');
 const original=await card.innerText();
 await action(page,'Training note').click();
 await blockWrite(page,libraryKey);
 await action(page,'Save version').click();
 await expect(page.getByRole('dialog').getByRole('alert')).toBeVisible();
 await action(page,'Close').click();
 await expect(card).toBeVisible();
 expect(await card.innerText()).toBe(original);
});

async function attach(page:Page){
 await start(page);
 await add(page,'1Lz');
 await save(page,'Winter');
 await navigate(page,'steps');
 await action(page,'Generate pattern').click();
 await action(page,'Training note').click();
 await action(page,'Attach pattern').click();
 await action(page,'Close').click();
 const key='skating-c2-note-v1:'+(await read(page)).activeId;
 const stored=()=>page.evaluate(k=>localStorage.getItem(k)!,key);
 return {key,stored};
}

test('failed replacement preserves the training note and visible exercise, damage spares the plan',async({page})=>{
 const {key,stored}=await attach(page);
 const original=await stored();
 await action(page,'Change settings').click();
 await page.getByLabel('Starting edge').selectOption('RFI');
 await action(page,'Generate pattern').click();
 const card=page.locator('#area-steps article');
 const visible=await card.innerText();
 expect(visible).toContain('RFI');
 await blockWrite(page,key);
 for(const name of ['Training note','Replace pattern','Confirm replacement'])await action(page,name).press('Enter');
 await expect(page.getByRole('dialog')).toContainText('Cannot update');
 expect(await stored()).toBe(original);
 await action(page,'Close').click();
 expect(await card.innerText()).toBe(visible);
 const invalid=JSON.parse(original);
 invalid.pattern.states[1]='?';
 await page.evaluate(({key,invalid})=>localStorage[key]=JSON.stringify(invalid),{key,invalid});
 await page.reload();
 await navigate(page,'program');
 await expect(page.getByTestId('program-entry')).toContainText('1Lz');
 await navigate(page,'steps');
 await action(page,'Training note').click();
 await expect(page.getByRole('dialog')).toContainText('Cannot read this note');
 await expect(action(page,'Open pattern')).toHaveCount(0);
 await action(page,'Remove note').click();
 expect(await stored()).toBeNull();
});

test('training note follows versions and trash recovery, a switch blocks stale confirmation',async({page,context})=>{
 const {stored}=await attach(page);
 const original=await stored();
 await add(page,'SSp1');
 await page.getByTestId('save-version').click();
 await navigate(page,'library');
 await page.getByTestId('library-variant').click();
 const winter=page.getByTestId('library-program').filter({hasText:'Active'});
 await winter.locator('summary').click();
 await winter.getByTestId('library-delete').click();
 await winter.getByTestId('library-confirm').click();
 await page.locator('.library .trash summary').click();
 await page.getByTestId('library-restore').click();
 const restored=page.getByTestId('library-program').filter({has:page.getByRole('heading',{name:'Winter',exact:true})});
 await restored.locator('summary').click();
 await restored.getByTestId('library-version').last().click();
 await expect(page.getByTestId('program-entry')).toHaveCount(1);
 await navigate(page,'steps');
 await action(page,'Training note').click();
 await action(page,'Open pattern').click();
 await action(page,'Training note').click();
 await action(page,'Replace pattern').click();
 const other=await context.newPage();
 await other.goto('/');
 await navigate(other,'library');
 await other.getByTestId('library-program').filter({hasText:'Winter · Copy'}).getByTestId('library-open').click();
 await expect(other.getByTestId('program-entry')).toHaveCount(2);
 await navigate(other,'steps');
 await expect(action(other,'Training note')).toHaveCount(0);
 await expect(action(page,'Confirm replacement')).toBeDisabled();
 expect(await stored()).toBe(original);
 const copy='skating-c2-note-v1:'+(await read(other)).activeId;
 expect(await other.evaluate(key=>localStorage.getItem(key),copy)).toBeNull();
});

for(const failure of ['network','input']){
 test(`library distinguishes ${failure} errors for active and saved programs`,async({page})=>{
  await start(page);
  await add(page,'1T');
  await save(page,'Winter');
  await page.route('**/api/v1/program-assessments',route=>{
   if(!route.request().postDataJSON().entries.length)return route.continue();
   return failure==='network'?route.abort():route.fulfill({status:422,json:{code:'assessment_input_unavailable'}});
  });
  await page.getByTestId('library-new').click();
  await expect(page.getByTestId('program-entry')).toHaveCount(0);
  await add(page,'1Lz');
  const message=failure==='network'?'Assessment unavailable':'Input cannot be assessed';
  await expect(page.getByTestId('assessment')).toContainText(message);
  await navigate(page,'library');
  const rows=page.getByTestId('library-program');
  await expect(rows).toHaveCount(2);
  for(const row of await rows.all()){
   await expect(row).toContainText(message);
   await expect(row).toContainText('Credited BV: Unknown');
  }
 });
}
