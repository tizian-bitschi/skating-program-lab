import {renameProgram,saveVersion} from './picker';
import {selectCategory} from './category';
import {openPlanner} from './picker';
import {test,expect,type Page} from '@playwright/test';
import {checkText,checkTarget} from './control-bounds';
import {navigate,openPicker} from './picker';
import {libraryKey,parseLibrary} from '../src/library';
import {workspaceKey} from '../src/workspace';

async function start(page:Page){
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await expect(page.getByTestId('workspace-storage')).toHaveAttribute('data-state','saved');
}
async function add(page:Page,code:string){
 await openPicker(page);
 await page.getByTestId('element-query').fill(code);
 await page.getByTestId('add-'+code).click();
 await page.getByTestId('close-element-picker').click();
 await expect(page.getByRole('dialog')).toHaveCount(0);
}
async function save(page:Page,name:string){
 await saveVersion(page,name);
 await expect(page.getByTestId('library-program').filter({hasText:name})).toContainText('Active');
}
async function confirmCopy(page:Page,name?:string){
 const field=page.getByRole('dialog',{name:'Make a copy'}).getByRole('textbox');
 if(name)await field.fill(name);
 await field.press('Enter');
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
}
function requestGate(){
 let release!:()=>void;
 const gate=new Promise<void>(resolve=>{release=resolve;});
 return {gate,release};
}
async function stored(page:Page){
 return page.evaluate(keys=>keys.map(key=>localStorage.getItem(key)),[workspaceKey,libraryKey]);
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
 await openPlanner(other);
 const update=async()=>{
  await other.evaluate(({key,data})=>localStorage.setItem(key,JSON.stringify(data)),{key:libraryKey,data:original});
  await page.getByRole('button',{name:'Reload library'}).click();
 };
 const {gate,release}=requestGate();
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
 const row=(name:string)=>page.getByTestId('library-program').filter({has:page.getByText(name,{exact:true})});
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

test('opening a saved optional entry clears program history',async({page})=>{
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
 await saved.getByTestId('library-menu').click();
 await saved.getByTestId('library-versions').click();
 await page.getByTestId('library-version').last().click();
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await expect(page.getByTestId('undo')).toBeDisabled();
 await expect(page.getByTestId('redo')).toBeDisabled();
 await navigate(page,'suggestions');
 await expect(box).not.toBeChecked();
});

test('Summer opens with the Winter draft and edits stay independent after reload',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await start(page);
 await add(page,'1T');
 await save(page,'Winter');
 await add(page,'1S');
 await navigate(page,'library');
 const before=await read(page);
 const dialog=page.getByRole('dialog');
 const field=dialog.getByRole('textbox');
 await page.getByTestId('library-new').click();
 await field.fill('Autumn');
 await page.mouse.move(0,0);
 await page.screenshot({animations:'disabled',path:info.outputPath('new-program.png')});
 await dialog.getByRole('button',{name:'Cancel'}).click();
 const winter=page.getByTestId('library-program').filter({has:page.getByText('Winter',{exact:true})});
 await winter.getByTestId('library-menu').click();
 await winter.getByTestId('library-rename').click();
 await field.fill('Spring');
 await page.screenshot({path:info.outputPath('rename-program.png')});
 await field.press('Escape');
 const menu=winter.getByTestId('library-menu');
 await expect(menu).toBeFocused();
 await menu.click();
 await winter.getByTestId('library-variant').click();
 await field.fill('Autumn');
 await page.goBack();
 await expect(menu).toBeFocused();
 await page.reload();
 await navigate(page,'library');
 expect(await read(page)).toEqual(before);
 await expect(page.getByTestId('library-draft')).toHaveCount(0);
 await expect(page.locator('.library').getByRole('textbox')).toHaveCount(0);
 await expect(page.locator('.library').getByRole('button',{name:'Save version'})).toHaveCount(0);
 await expect(winter.getByTestId('library-open')).toHaveAttribute('aria-current','true');
 await expect(winter.locator('code')).toHaveText('1T · 1S');
 await expect(winter).toContainText('Adult Bronze');
 await winter.getByTestId('library-menu').click();
 await winter.getByTestId('library-variant').click();
 await expect(dialog).toContainText('Draft · Winter');
 await field.fill('Summer');
 await page.screenshot({path:info.outputPath('copy-program.png')});
 await field.press('Enter');
 await expect(page.getByRole('heading',{level:1})).toHaveText('Summer');
 await expect(page.getByTestId('undo')).toBeDisabled();
 const codes=page.getByTestId('program-entry').locator('code');
 await expect(codes).toHaveText(['1T','1S']);
 await add(page,'1Lo');
 await page.reload();
 await expect(codes).toHaveText(['1T','1S','1Lo']);
 await navigate(page,'library');
 const summer=page.getByTestId('library-program').filter({hasText:'Summer'});
 await expect(summer.getByTestId('library-versions')).toHaveText('Versions (1)');
 await expect(winter.getByTestId('library-versions')).toHaveText('Versions (2)');
 await winter.getByTestId('library-open').click();
 await expect(codes).toHaveText(['1T','1S']);
});

test('Forward restores the name dialog without submitting it',async({page})=>{
 await start(page);
 await navigate(page,'library');
 await page.getByTestId('library-new').click();
 const field=page.getByRole('dialog').getByRole('textbox');
 await field.fill('Winter');
 await page.goBack();
 await expect(field).toHaveCount(0);
 await page.goForward();
 await expect(field).toHaveValue('Winter');
 await expect(field).toBeFocused();
 await expect(page.getByTestId('library-program')).toHaveCount(0);
 await page.goBack();
 await expect(field).toHaveCount(0);
 await page.goBack();
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
});

test('a named empty draft survives a new program',async({page})=>{
 await start(page);
 await page.getByTestId('program-menu').click();
 await page.getByRole('button',{name:'Rename'}).click();
 const field=page.getByRole('dialog').getByRole('textbox');
 await field.fill(' Winter ');
 await field.press('Enter');
 await navigate(page,'library');
 await expect(page.getByTestId('library-draft')).toContainText('Winter');
 await page.getByTestId('library-new').click();
 await field.fill('Summer');
 await field.press('Enter');
 await expect(page.getByRole('heading',{level:1})).toHaveText('Summer');
 const data=await read(page);
 expect(data.programs.map(p=>p.name).sort()).toEqual(['Summer','Winter']);
 expect(data.programs.find(p=>p.id===data.activeId)?.name).toBe('Summer');
});

test('toolbar labels follow keyboard focus and hover on a short phone',async({page})=>{
 await page.setViewportSize({width:320,height:480});
 await start(page);
 await add(page,'1T');
 const tooltip=page.getByRole('tooltip');
 await page.getByRole('heading',{level:1}).focus();
 await page.keyboard.press('Tab');
 await expect(tooltip).toHaveText('Undo');
 await expect(tooltip).toBeInViewport({ratio:1});
 await page.getByTestId('undo').click();
 await page.getByTestId('redo').hover();
 await expect(tooltip).toHaveText('Redo');
 await expect(tooltip).toBeInViewport({ratio:1});
});

for(const tool of ['steps','planner']){
 test(`leaving the planner cancels a late switch after opening ${tool}`,async({page})=>{
  await start(page);
  await add(page,'1T');
  await save(page,'Winter');
  const before=await read(page);
  const draft=()=>page.evaluate(key=>localStorage.getItem(key),workspaceKey);
  const winter=await draft();
  const {gate,release}=requestGate();
  await page.route('**/api/v1/program-assessments',async route=>{
   const response=await route.fetch();
   await gate;
   await route.fulfill({response});
  },{times:1});
  const pending=page.waitForRequest('**/api/v1/program-assessments');
  await page.getByTestId('library-new').click();
  await page.getByRole('dialog').getByRole('textbox').press('Enter');
  const request=await pending;
  await page.getByTestId('home').click();
  await page.locator('#open-'+tool).click();
  if(tool==='steps')await page.getByRole('button',{name:'Generate pattern'}).click();
  else await expect(page.getByTestId('category')).toBeEnabled();
  const state=()=>page.evaluate(()=>history.state);
  const current=await state();
  release();
  await (await request.response())!.finished();
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  expect(await state()).toEqual(current);
  expect(await read(page)).toEqual(before);
  expect(await draft()).toBe(winter);
  if(tool==='steps')await expect(page.getByRole('article')).toContainText('RFO');
  else await expect(page.getByTestId('panel-library')).toHaveAttribute('aria-current','page');
  await page.goBack();
  await expect(page.locator('#open-'+tool)).toBeFocused();
 });
}

test('editing Winter during validation cancels the switch to Summer',async({page})=>{
 await start(page);
 await add(page,'1T');
 await save(page,'Winter');
 const before=await read(page);
 const {gate,release}=requestGate();
 await page.route('**/api/v1/repertoire',async route=>{
  await gate;
  await route.continue();
 },{times:1});
 const pending=page.waitForRequest('**/api/v1/repertoire');
 await page.getByTestId('library-new').click();
 const name=page.getByRole('dialog').getByRole('textbox');
 await name.fill('Summer');
 await name.press('Enter');
 await pending;
 await navigate(page,'suggestions');
 const keep=page.getByRole('checkbox',{name:/^Keep for suggestions · 1 ·/});
 await keep.uncheck();
 release();
 await expect(page.getByRole('alert')).toContainText('The draft changed');
 await expect(keep).not.toBeChecked();
 await page.screenshot({path:test.info().outputPath('switch-cancelled.png')});
 expect(await read(page)).toEqual(before);
 await page.reload();
 await navigate(page,'suggestions');
 await expect(keep).not.toBeChecked();
 await navigate(page,'library');
 await page.getByTestId('library-new').click();
 await name.fill('Summer');
 await name.press('Enter');
 await expect(page.getByRole('heading',{level:1})).toHaveText('Summer');
 const winter=(await read(page)).programs.find(p=>p.name==='Winter')!;
 expect(winter.versions.map(v=>v.workspace.entries[0].retained)).toEqual([true,false]);
});

test('a failed new program keeps the search, selection, history and last saved Winter',async({page})=>{
 await start(page);
 await add(page,'1Lz');
 await save(page,'Winter');
 await add(page,'SSp1');
 await page.getByTestId('complete-program').click();
 await page.getByTestId('calculate').click();
 const first=page.locator('.result-browser').getByRole('checkbox').first();
 await first.check();
 const deleted:string[]=[];
 page.on('request',req=>{if(req.method()==='DELETE'&&req.url().includes('/searches/'))deleted.push(req.url());});
 await navigate(page,'library');
 const before=await read(page);
 await blockWrite(page,libraryKey);
 await page.getByTestId('library-new').click();
 await page.getByRole('dialog').getByRole('textbox').press('Enter');
 await expect(page.getByRole('alert')).toContainText('Save failed');
 expect(await read(page)).toEqual(before);
 await navigate(page,'suggestions');
 await expect(first).toBeChecked();
 expect(deleted).toEqual([]);
 await expect(page.getByTestId('search-stale')).toHaveCount(0);
 await expect(page.getByTestId('adopt-result').first()).toBeEnabled();
 await expect(page.getByTestId('result-details').first()).toBeVisible();
 await navigate(page,'program');
 await expect(page.getByTestId('undo')).toBeEnabled();
 await page.reload();
 await expect(page.getByTestId('program-entry').locator('code')).toHaveText(['1Lz','SSp1']);
});

test('a new program keeps the category, language and mixed directions but ends the search',async({page})=>{
 test.setTimeout(60000);
 await start(page);
 await selectCategory(page,'Adult Silver');
 await navigate(page,'ability');
 await page.locator('.rotation-preference input').check();
 await add(page,'1A');
 await page.getByTestId('complete-program').click();
 await page.getByTestId('calculate').click();
 await expect(page.getByTestId('result-details').first()).toBeVisible({timeout:45000});
 await navigate(page,'library');
 await page.getByLabel('Language').selectOption('de');
 await page.getByTestId('library-new').click();
 const field=page.getByRole('dialog',{name:'Neue Kür'}).getByRole('textbox');
 await field.fill('');
 await field.press('Enter');
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await expect(page.getByTestId('program-entry')).toHaveCount(0);
 await expect(page.getByTestId('undo')).toBeDisabled();
 await expect(page.getByLabel('Language')).toHaveValue('de');
 await page.getByLabel('Language').selectOption('en');
 await expect(page.getByTestId('category')).toContainText('Adult Silver');
 await navigate(page,'ability');
 await expect(page.locator('.rotation-preference input')).toBeChecked();
 await navigate(page,'suggestions');
 await expect(page.getByTestId('result-details')).toHaveCount(0);
});

test('saving, switching and reading older versions preserve edited programs across reloads',async({page})=>{
 await start(page);
 await add(page,'1Lz');
 await save(page,'Autumn');
 await add(page,'SSp1');
 await navigate(page,'library');
 await page.getByTestId('library-new').click();
 await page.getByRole('dialog',{name:'New program'}).getByRole('textbox').press('Enter');
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await expect(page.getByTestId('program-entry')).toHaveCount(0);
 await add(page,'ChSq1');
 await navigate(page,'library');
 const autumn=page.getByTestId('library-program').filter({hasText:'Autumn'});
 // Communication 2786. 1Lz earns 0.60 and SSp1 adds 1.60.
 await expect(autumn).toContainText('Credited BV: 2.20');
 await autumn.getByTestId('library-menu').click();
 await autumn.getByTestId('library-versions').click();
 await expect(page.getByTestId('library-version')).toHaveCount(2);
 await page.getByTestId('library-version').last().click();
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
 await other.getByTestId('library-menu').click();
 await other.getByRole('button',{name:'Make a copy',exact:true}).click();
 await confirmCopy(page);
 await expect(page.getByTestId('program-entry').locator('code')).toHaveText(['ChSq1']);
 await navigate(page,'library');
 await expect(page.getByTestId('library-program')).toHaveCount(3);
 const saved=await read(page);
 expect(saved.programs[2].versions[0].workspace.entries.map(e=>e.code)).toEqual(['ChSq1']);
 expect(saved.activeId).toBe(saved.programs[2].id);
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
 await page.getByTestId('library-program').getByTestId('library-menu').click();
 await page.getByTestId('library-variant').click();
 await confirmCopy(page);
 await navigate(page,'library');
 await expect(programs).toHaveCount(2);
 const original=programs.first();
 await expect(original.locator('.star')).toHaveAttribute('aria-pressed','true');
 await original.getByTestId('library-menu').click();
 await original.getByTestId('library-rename').click();
 await page.getByRole('dialog').getByLabel('Program name').fill('Summer');
 await page.getByRole('dialog').getByRole('button',{name:'Rename',exact:true}).click();
 await page.getByRole('button',{name:'Program menu · Summer',exact:true}).click();
 const copy=page.getByRole('button',{name:'Make a copy',exact:true});
 await expect(copy).toHaveCount(1);
 await copy.click();
 await confirmCopy(page,'Training');
 await navigate(page,'library');
 await expect(programs).toHaveCount(3);
 await expect(programs.filter({hasText:'Training'})).toHaveCount(1);
 await add(page,'1T');
 await navigate(page,'library');
 await original.getByTestId('library-menu').click();
 await original.getByTestId('library-delete').click();
 await expect(programs).toHaveCount(3);
 await original.getByTestId('library-confirm').click();
 await expect(programs).toHaveCount(2);
 const training=programs.filter({hasText:'Training'});
 await expect(training).toContainText('Active');
 await expect(training.getByTestId('library-open').locator('code')).toHaveText('1Lz · 1T');
 await page.reload();
 await navigate(page,'library');
 await page.locator('.library .trash summary').click();
 await page.getByTestId('library-restore').click();
 await expect(programs).toHaveCount(3);
 await expect(original.getByTestId('library-open').locator('strong').first()).toHaveText('Summer');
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
 await expect(page.getByTestId('library-draft')).toContainText('Credited BV: 0.60');
 await expect(page.getByTestId('library-draft').locator('code')).toHaveText('1Lz');
 expect(await page.evaluate(key=>localStorage.getItem(key),libraryKey)).toBe(raw);
 await navigate(page,'program');
 await expect(page.getByTestId('program-entry')).toContainText('1Lz');
 await page.evaluate(key=>localStorage.removeItem(key),libraryKey);
 await page.reload();
 await navigate(page,'library');
 await expect(page.getByTestId('library-draft')).toContainText('Credited BV: 0.60');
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
 await expect(page.getByTestId('library-new')).toBeDisabled();
 expect(await read(page)).toEqual(original);
 await page.reload();
 await expect(active.getByTestId('library-open')).toContainText('Credited BV: 0.40');
 await expect(active.getByTestId('library-open').locator('code')).toHaveText('1T');
});

test('failed library writes preserve the last valid version',async({page})=>{
 await start(page);
 await save(page,'A');
 const original=await read(page);
 await blockWrite(page,libraryKey);
 await page.getByTestId('library-program').getByTestId('library-menu').click();
 await page.getByTestId('library-variant').click();
 await page.getByRole('dialog').getByRole('textbox').press('Enter');
 await expect(page.locator('.library [role=alert]')).toContainText('Save failed');
 await expect(page.getByText(/Draft saved on this device|^Saved$/)).not.toBeVisible();
 expect(await read(page)).toEqual(original);
});

test('draft storage and version history report different changes',async({page})=>{
 await start(page);
 await add(page,'1T');
 const status=page.getByTestId('workspace-storage');
 await expect(status).not.toContainText('Draft saved on this device');
 await navigate(page,'library');
 await expect(page.getByText('Your programs are saved in this browser.',{exact:true})).toHaveCount(1);
 await page.getByTestId('library-draft').click();
 await expect(status).toContainText('No version yet');
 await renameProgram(page,'Winter');
 await expect(status).toContainText('Name not saved');
 await page.getByTestId('program-menu').click();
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
 await second.getByTestId('program-menu').click();
 await second.getByTestId('save-version').click();
 await expect(second.getByText('Version saved.',{exact:true})).toBeVisible();
 await expect(page.getByRole('alert').filter({hasText:'library'})).toContainText('another tab');
 await expect(page.getByText('Saved',{exact:true})).not.toBeVisible();
 await expect(page.getByTestId('library-draft').locator('code')).toHaveText('1T');
 await expect(page.getByTestId('library-draft')).toContainText('Credited BV: 0.40');
 await expect(page.getByTestId('library-save')).toHaveCount(0);
 await page.getByRole('button',{name:'Reload library'}).click();
 await expect(draft).toContainText('Draft changed in another tab');
 await Promise.all([page.waitForEvent('load'),page.getByRole('button',{name:'Retry local workspace'}).click()]);
 await expect(draft).toHaveAttribute('data-state','saved');
 await expect(page.getByTestId('library-program')).toContainText('1T · 1S');
 const saved=await read(page);
 expect(saved.programs[0].versions.map(v=>v.workspace.entries.map(e=>e.code))).toEqual([['1T'],['1T','1S']]);
});

test.describe('localized version and copy actions',()=>{
 test.use({hasTouch:true});
 for(const [width,height] of [[320,568],[844,390],[390,844],[1280,900]]){
  test(`save, copy and rename only the target at ${width}px`,async({page},info)=>{
   await page.setViewportSize({width,height});
   await start(page);
   await add(page,'1T');
   await navigate(page,'library');
   const draftMenu=page.getByTestId('library-menu');
   await draftMenu.evaluate(el=>el.scrollIntoView({block:'center'}));
   await checkTarget(draftMenu);
   for(const locale of ['de','ru','en']){
    await page.getByLabel('Language').selectOption(locale);
    const actions=page.locator('.library .program-menu button');
    await expect(actions).toHaveCount(3);
    for(const trigger of [page.getByTestId('library-new'),actions.nth(0),actions.nth(1)]){
     const inMenu=!await trigger.isVisible();
     if(inMenu)await draftMenu.tap();
     await trigger.evaluate(el=>el.scrollIntoView({block:'center'}));
     await checkTarget(trigger);
     await checkText(trigger);
     await trigger.tap();
     const prompt=page.locator('.naming');
     await expect(prompt.getByRole('textbox')).toBeFocused();
     await checkText(prompt);
     for(const button of await prompt.getByRole('button').all())await checkTarget(button);
     await page.goBack();
     await expect(inMenu?draftMenu:trigger).toBeFocused();
    }
   }
   await navigate(page,'program');
   const name='Winter';
   await renameProgram(page,name);
   const button=page.getByTestId('save-version');
   for(const [locale,save,copy,rename,saved] of [
    ['de','Version speichern','Als Kopie anlegen','Umbenennen','Entwurf auf diesem Gerät gespeichert'],
    ['ru','Сохранить версию','Создать копию','Переименовать','Черновик сохранён на этом устройстве'],
    ['en','Save version','Make a copy','Rename','Draft saved on this device']
   ]){
    await page.getByLabel('Language').selectOption(locale);
    await page.getByTestId('program-menu').tap();
    await expect(button).toHaveText(save);
    await expect(button).toHaveAccessibleName(save);
    await checkText(button);
    await checkTarget(button);
    await expect(page.getByTestId('workspace-storage')).not.toContainText(saved);
    if(locale==='de')await button.press('Enter');else await page.keyboard.press('Escape');
    await navigate(page,'library');
    const original=page.getByTestId('library-program').first();
    const menu=original.getByTestId('library-menu');
    await expect(menu).toHaveAccessibleName(/ · Winter$/);
    await menu.tap();
    const make=page.getByTestId('library-variant');
    await make.evaluate(el=>el.scrollIntoView({block:'center'}));
    await expect(make).toHaveAccessibleName(copy);
    await checkText(make);
    await checkTarget(make);
    const pencil=original.getByTestId('library-rename');
    await expect(pencil).toHaveAccessibleName(rename);
    await pencil.evaluate(el=>el.scrollIntoView({block:'center'}));
    await checkTarget(pencil);
    await page.goBack();
    await expect(menu).toBeFocused();
    const [favorite,bv,category,personal]={
     de:['Favorit','Basiswert: 0,40','Kategoriehinweise: 0','Persönliche Konflikte: 0'],
     ru:['Избранное','Зачтённая базовая стоимость: 0,40','Замечания по категории: 0','Личные ограничения: 0'],
     en:['Favorite','Credited BV: 0.40','Category findings: 0','Personal conflicts: 0']
    }[locale]!;
    const star=original.getByRole('button',{name:favorite+' · Winter',pressed:false});
    await star.evaluate(el=>el.scrollIntoView({block:'center'}));
    await checkTarget(star);
    await original.getByTestId('library-open').focus();
    await page.keyboard.press('Shift+Tab');
    await expect(star).toBeFocused();
    await expect(original.getByRole('tooltip').first()).toHaveText(favorite);
    await expect(original).not.toContainText(category);
    await expect(original).not.toContainText(personal);
    const value=original.getByTestId('library-open').getByText(bv,{exact:true});
    await expect(value).toBeVisible();
    await value.evaluate(el=>el.scrollIntoView({block:'center'}));
    await checkText(value);
    if(locale==='de')await expect(page.getByText('Deine Küren werden in diesem Browser gespeichert.',{exact:true})).toHaveCount(1);
    await menu.tap();
    await make.tap();
    const dialog=page.getByRole('dialog',{name:copy});
    await expect(dialog.getByRole('textbox')).toBeFocused();
    await checkText(dialog);
    await checkTarget(dialog.getByRole('button',{name:copy}));
    await page.goBack();
    await expect(menu).toBeFocused();
    if(locale==='en'){
     await menu.tap();
     await make.tap();
     await confirmCopy(page);
     await navigate(page,'library');
     await expect(page.getByTestId('library-program')).toHaveCount(2);
     await expect(original).toContainText(bv);
     await page.getByTestId('library-open').filter({has:page.getByText('Winter',{exact:true})}).click();
     await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
    }
    await navigate(page,'program');
   }
   await add(page,'1S');
   await page.getByTestId('program-menu').tap();
   await button.tap();
   await navigate(page,'library');
   const copy=page.getByTestId('library-program').filter({hasText:'Winter · Copy'});
   await copy.getByTestId('library-menu').tap();
   await copy.getByRole('button',{name:'Rename',exact:true}).tap();
   await page.getByRole('dialog').getByLabel('Program name').fill('Summer');
   await page.getByRole('dialog').getByLabel('Program name').press('Enter');
   const rows=page.getByTestId('library-program');
   const star=page.getByRole('button',{name:'Favorite · Summer',exact:true});
   await expect(star).toBeVisible();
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
   await page.getByTestId('library-new').focus();
   await page.getByTestId('library-new').blur();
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
  await page.getByTestId('library-program').getByTestId('library-menu').click();
  await page.getByTestId('library-variant').click();
  await confirmCopy(page);
  await navigate(page,'library');
  await page.getByTestId('library-open').filter({has:page.getByText('Winter',{exact:true})}).click();
  await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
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
  expect(await read(page)).toEqual(before);
  await page.reload();
  await navigate(page,'library');
  await saveVersion(page);
  const after=await read(page);
  expect(after.activeId).toBe(before.activeId);
  expect(after.programs[1]).toEqual(before.programs[1]);
  expect(after.programs[0].versions.map(v=>v.workspace.entries.map(e=>e.code))).toEqual([['1T'],['1T','1S']]);
 });
}

test('practice leaves the old note, draft, settings and versions untouched',async({page})=>{
 await start(page);
 await add(page,'1Lz');
 await save(page,'Winter');
 const noteKey='skating-c2-note-v1:'+(await read(page)).activeId;
 const before=await page.evaluate(key=>{
  localStorage.setItem(key,JSON.stringify({
   pattern:{steps:['Mohawk'],states:['LFO','RBO'],repeat:['RBO','LFO']},
   modes:Array(8).fill('allowed')
  }));
  return {...localStorage};
 },noteKey);
 const accesses:string[]=[];
 page.on('console',message=>{if(message.text().startsWith('note:'))accesses.push(message.text());});
 await page.addInitScript(key=>{
  for(const name of ['getItem','setItem','removeItem','clear'] as const){
   const original=Storage.prototype[name];
   Storage.prototype[name]=function(...args:string[]){
    if(args[0]===key||name==='clear')console.log('note:'+name);
    return Reflect.apply(original,this,args);
   };
  }
 },noteKey);
 await page.getByTestId('home').click();
 await page.reload();
 await page.locator('#open-steps').click();
 await page.getByRole('button',{name:'Generate pattern'}).click();
 await expect(page.getByRole('article')).toContainText('RFO');
 await page.getByRole('button',{name:'Repeat',exact:true}).click();
 await page.getByTestId('practice-home').press('Enter');
 await expect(page.locator('#open-steps')).toBeFocused();
 expect(await page.evaluate(()=>({...localStorage}))).toEqual({...before,'skating-steps':expect.any(String)});
 expect(accesses).toEqual([]);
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
  await page.getByRole('dialog',{name:'New program'}).getByRole('textbox').press('Enter');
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

test('Winter distinguishes the live draft from its last version and retains history',async({page})=>{
 await start(page);
 for(const code of ['1Lz','SSpB','ChSq1'])await add(page,code);
 await save(page,'Winter');
 const row=page.getByTestId('library-program');
 // Adult Bronze 2026/27, Communication 2786. Lutz 0.60, sit spin 1.30 or 1.60, ChSq1 3.50.
 await expect(row).toContainText('Credited BV: 5.40');
 await navigate(page,'program');
 const spin=page.getByTestId('program-entry').nth(1);
 await spin.locator('.entry-line').click();
 await spin.getByLabel('Level').selectOption({label:'SSp1'});
 await navigate(page,'library');
 await expect(row).toHaveCount(1);
 const live=row.getByTestId('library-open');
 await expect(live).toHaveAttribute('aria-current','true');
 for(const text of ['Winter','Adult Bronze','Construction complies','Credited BV: 5.70','1Lz · SSp1 · ChSq1','Changed since the last version'])await expect(live).toContainText(text);
 await expect(live.locator('time')).toBeVisible();
 await expect(live).not.toContainText(/Category findings|Personal conflicts/);
 await row.getByTestId('library-menu').click();
 await row.getByTestId('library-versions').click();
 await expect(page.locator('.library li')).toContainText('1Lz · SSpB · ChSq1');
 await expect(page.locator('.library li')).toContainText('Credited BV: 5.40');
 await page.goBack();
 await expect(row.getByTestId('library-menu')).toBeFocused();
 await live.press('Enter');
 await expect(page.getByTestId('panel-program')).toBeFocused();
 await page.getByTestId('undo').click();
 await expect(spin.locator('code')).toHaveText('SSpB');
 await page.goBack();
 await expect(live).toBeVisible();
 await expect(row.getByTestId('library-versions')).toHaveText('Versions (1)');
});
test('Winter shows numbered versions and keeps later entries after an earlier edit',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await start(page);
 await selectCategory(page,'Adult Silver');
 await navigate(page,'ability');
 await page.locator('.rotation-preference input').check();
 await add(page,'1Lz');
 await save(page,'Winter');
 await navigate(page,'program');
 await selectCategory(page,'Adult Bronze');
 await navigate(page,'ability');
 await page.locator('.rotation-preference input').uncheck();
 await add(page,'1T');
 await saveVersion(page);
 await saveVersion(page);
 const inspect=page.getByTestId('library-versions');
 await page.getByTestId('library-program').getByTestId('library-menu').click();
 await expect(inspect).toBeVisible();
 await inspect.press('Enter');
 await expect(page.getByTestId('library-new')).toBeHidden();
 const items=page.locator('.library li');
 await expect(items.locator(':scope > strong')).toHaveText(['Version 2 · Latest','Version 1']);
 await expect(items.locator('code')).toHaveText(['1Lz · 1T','1Lz']);
 await expect(items.locator('time')).toHaveText([/202\d.*\d+:\d\d/,/202\d.*\d+:\d\d/]);
 await expect(items.first()).toContainText('Credited BV: 1.00');
 await expect(page.getByText('Version saved.',{exact:true})).toBeHidden();
 await page.screenshot({path:info.outputPath('versions.png')});
 await page.getByLabel('Language').selectOption('de');
 await page.getByTestId('library-version').last().click();
 await expect(page.getByTestId('program-entry').locator('code')).toHaveText(['1Lz']);
 await expect(page.getByLabel('Language')).toHaveValue('de');
 await page.getByLabel('Language').selectOption('en');
 await expect(page.getByTestId('category')).toContainText('Adult Silver');
 await navigate(page,'ability');
 await expect(page.locator('.rotation-preference input')).toBeChecked();
 await add(page,'1A');
 await saveVersion(page);
 await page.getByTestId('library-menu').click();
 await inspect.click();
 await expect(items.locator('code')).toHaveText(['1Lz · 1A','1Lz · 1T','1Lz']);
});

for(const leave of ['Back','visible action'] as const){
 test(`reading Winter versions leaves the Bronze program unchanged after ${leave}`,async({page},info)=>{
  await page.setViewportSize({width:390,height:844});
  await start(page);
  for(const code of ['1Lz','SSp1','ChSq1'])await add(page,code);
  await save(page,'Winter');
  const row=page.getByTestId('library-program');
  // Communication 2786. 0.60 + 1.60 + 3.50 = 5.70.
  await expect(row).toContainText('Credited BV: 5.70');
  const before=await stored(page);
  await row.getByTestId('library-menu').click();
  const versions=page.getByTestId('library-versions');
  await versions.click();
  await expect(page.locator('.library li')).toContainText('Adult Bronze');
  await expect(page.getByTestId('category')).toHaveCount(0);
  await page.screenshot({path:info.outputPath('versions.png')});
  if(leave==='Back')await page.goBack();else await page.locator('.library section > button').click();
  await expect(row.getByTestId('library-menu')).toBeFocused();
  await expect(versions).toHaveText('Versions (1)');
  await expect(page.getByTestId('category')).toContainText('Adult Bronze');
  await expect(row).not.toContainText('Changed since the last version');
  expect(await stored(page)).toEqual(before);
 });
}

test('version history keeps keyboard focus after storage recovery and ignores undo keys',async({page})=>{
 await start(page);
 await add(page,'1T');
 await save(page,'Winter');
 await add(page,'1S');
 await navigate(page,'library');
 await page.getByTestId('library-program').getByTestId('library-menu').click();
 await page.getByTestId('library-versions').click();
 const back=page.locator('.library section > button');
 await expect(back).toBeFocused();
 const before=await stored(page);
 await page.keyboard.press('Control+z');
 await expect(page.getByTestId('undo')).toHaveCount(0);
 await page.evaluate(()=>{
  const write=Storage.prototype.setItem;
  Object.assign(window,{freeStorage:()=>{Storage.prototype.setItem=write;}});
  Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError');};
 });
 await page.getByTestId('library-version').click();
 const retry=page.getByRole('button',{name:'Retry local workspace'});
 await expect(retry).toBeVisible();
 await page.evaluate(()=>(window as unknown as {freeStorage:()=>void}).freeStorage());
 await retry.press('Enter');
 await expect(back).toBeFocused();
 expect(await stored(page)).toEqual(before);
});

test('reading versions from two categories keeps the changed draft, its history and the search',async({page})=>{
 await start(page);
 await add(page,'1Lz');
 await save(page,'Winter');
 await navigate(page,'program');
 await selectCategory(page,'Adult Silver');
 await saveVersion(page);
 await add(page,'1T');
 await navigate(page,'suggestions');
 await page.getByRole('button',{name:'Calculate suggestions',exact:true}).click();
 const results=page.locator('.search-results>li');
 await expect(results.first()).toBeVisible();
 await page.getByRole('button',{name:'Cancel calculation',exact:true}).click();
 await expect(page.getByText('Calculation cancelled.',{exact:true})).toBeVisible();
 const programs=await results.allTextContents();
 const before=await stored(page);
 const searches:string[]=[];
 page.on('request',request=>{
  if(request.method()==='POST'&&request.url().endsWith('/api/v1/searches'))searches.push(request.url());
 });
 await navigate(page,'library');
 const row=page.getByTestId('library-program');
 await row.getByTestId('library-menu').click();
 await page.getByTestId('library-versions').click();
 const items=page.locator('.library li');
 await expect(items.first()).toContainText('Adult Silver');
 await expect(items.last()).toContainText('Adult Bronze');
 await expect(page.getByTestId('category')).toHaveCount(0);
 await page.goBack();
 expect(await stored(page)).toEqual(before);
 await navigate(page,'suggestions');
 expect(await results.allTextContents()).toEqual(programs);
 await expect(page.getByText('Calculation cancelled.',{exact:true})).toBeVisible();
 expect(searches).toEqual([]);
 await navigate(page,'program');
 await expect(page.getByTestId('category')).toContainText('Adult Silver');
 const codes=page.getByTestId('program-entry').locator('code');
 await expect(codes).toHaveText(['1Lz','1T']);
 await page.getByTestId('undo').click();
 await expect(codes).toHaveText(['1Lz']);
 await page.getByTestId('redo').click();
 await navigate(page,'library');
 await row.getByTestId('library-menu').click();
 await page.getByTestId('library-versions').click();
 await page.getByTestId('library-version').last().click();
 await expect(page.getByTestId('category')).toContainText('Adult Bronze');
 await expect(codes).toHaveText(['1Lz']);
 // An explicit switch still keeps the changed draft as version 3.
 expect((await read(page)).programs[0].versions.map(v=>v.workspace.entries.map(e=>e.code))).toEqual([['1Lz'],['1Lz'],['1Lz','1T']]);
});

test('removing active Winter keeps both versions in the trash without recreating a program',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await start(page);
 await selectCategory(page,'Adult Silver');
 await navigate(page,'ability');
 await page.locator('.rotation-preference input').check();
 await add(page,'1A');
 await save(page,'Winter');
 await add(page,'1T');
 await navigate(page,'library');
 const programs=page.getByTestId('library-program');
 await programs.getByTestId('library-menu').click();
 await page.getByTestId('library-delete').click();
 await expect(programs).toContainText('Credited BV: 1.50');
 await page.screenshot({path:info.outputPath('remove-program.png')});
 await page.getByTestId('library-confirm').click();
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await expect(page.getByTestId('program-entry')).toHaveCount(0);
 await expect(page.getByTestId('undo')).toBeDisabled();
 await expect(page.getByTestId('category')).toContainText('Adult Silver');
 await navigate(page,'ability');
 await expect(page.locator('.rotation-preference input')).toBeChecked();
 await page.reload();
 await navigate(page,'library');
 await expect(page.getByTestId('library-draft')).toHaveCount(0);
 await page.getByTestId('library-new').click();
 const name=page.getByRole('dialog').getByRole('textbox');
 await name.fill('Summer');
 await name.press('Enter');
 await expect(page.getByRole('heading',{level:1})).toHaveText('Summer');
 await page.reload();
 await navigate(page,'library');
 await expect(programs).toHaveCount(1);
 await page.locator('.trash summary').click();
 await expect(page.getByTestId('library-restore')).toBeEnabled();
 await expect(programs).toContainText('Empty');
 await page.screenshot({path:info.outputPath('trash.png')});
 await page.getByTestId('library-restore').click();
 await expect(programs).toHaveCount(2);
 await expect(programs.filter({hasText:'Summer'})).toContainText('Active');
 const winter=programs.filter({hasText:'Winter'});
 await expect(winter.getByTestId('library-open').locator('code')).toHaveText('1A · 1T');
 await winter.getByTestId('library-menu').click();
 await winter.getByTestId('library-versions').click();
 await expect(page.locator('.library li code')).toHaveText(['1A · 1T','1A']);
});

for(const key of [workspaceKey,libraryKey]){
 test(`cancel and failed removal preserve Winter when ${key} is full`,async({page})=>{
  await start(page);
  await add(page,'1T');
  await save(page,'Winter');
  await add(page,'1S');
  await navigate(page,'library');
  const before=await read(page);
  await page.getByTestId('library-program').getByTestId('library-menu').click();
  const remove=page.getByTestId('library-delete');
  await remove.click();
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  const menu=page.getByTestId('library-menu');
  await expect(menu).toBeFocused();
  expect(await read(page)).toEqual(before);
  await blockWrite(page,key);
  await menu.click();
  await remove.click();
  await page.getByTestId('library-confirm').click();
  await expect(page.getByRole('alert')).toContainText(/could not be saved|Save failed/);
  await navigate(page,'program');
  const codes=page.getByTestId('program-entry').locator('code');
  await expect(codes).toHaveText(['1T','1S']);
  await page.reload();
  await expect(codes).toHaveText(['1T','1S']);
  expect(await read(page)).toEqual(before);
 });
}

test.describe('version navigation',()=>{
 test.use({hasTouch:true});
 for(const [width,height] of [[320,568],[390,844],[844,390],[1280,900]]){
  test(`version labels and Back at ${width}px`,async({page})=>{
   await page.setViewportSize({width,height});
   await start(page);
   await add(page,'1T');
   await save(page,'Winter');
   const menu=page.getByTestId('library-menu');
   for(const [locale,latest,open] of [
    ['de','Version 1 · Neueste','Version öffnen'],
    ['ru','Версия 1 · Последняя','Открыть версию'],
    ['en','Version 1 · Latest','Open version']
   ]){
    await page.getByLabel('Language').selectOption(locale);
    await menu.tap();
    await page.getByTestId('library-versions').tap();
    const back=page.locator('.library section > button');
    await expect(back).toBeFocused();
    const label=page.locator('.library li > strong');
    await expect(label).toHaveText(latest);
    const action=page.getByTestId('library-version');
    await expect(action).toHaveText(open);
    for(const control of [back,label,action]){
     await control.evaluate(el=>el.scrollIntoView({block:'center'}));
     await checkText(control);
     if(control!==label)await checkTarget(control);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    if(locale==='en')await back.tap();else await page.goBack();
    await expect(menu).toBeFocused();
   }
  });
 }
});

test('a category change after removal gives a draft even when another program has the same settings',async({page})=>{
 await start(page);
 await selectCategory(page,'Adult Silver');
 await save(page,'Winter');
 await page.getByTestId('library-new').click();
 await page.getByRole('dialog').getByRole('textbox').press('Enter');
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await selectCategory(page,'Adult Bronze');
 await navigate(page,'library');
 const active=page.getByTestId('library-program').filter({hasText:'Active'});
 await active.getByTestId('library-menu').click();
 await active.getByTestId('library-delete').click();
 await active.getByTestId('library-confirm').click();
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 await selectCategory(page,'Adult Silver');
 await navigate(page,'library');
 const draft=page.getByTestId('library-draft');
 await expect(draft).toContainText('Adult Silver');
 await page.reload();
 await expect(draft).toContainText('Adult Silver');
 await page.getByTestId('library-program').getByTestId('library-open').click();
 await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
 const data=await read(page);
 expect(data.programs.filter(p=>p.deletedAt===null)).toHaveLength(2);
 expect(data.inheritedFrom).toBeUndefined();
});

test('a category change alone gives the independent draft a row',async({page})=>{
 await start(page);
 await selectCategory(page,'Adult Silver');
 await navigate(page,'library');
 const draft=page.getByTestId('library-draft');
 await expect(draft).toContainText('Adult Silver');
 await expect(draft).toContainText('No elements');
 await draft.click();
 await page.getByTestId('undo').click();
 await navigate(page,'library');
 await expect(draft).toHaveCount(0);
});

test('empty library offers a new program without shared naming or save controls',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await start(page);
 await navigate(page,'library');
 const library=page.locator('.library');
 await expect(library).toContainText('No programs saved.');
 await page.mouse.move(0,0);
 await page.screenshot({animations:'disabled',path:info.outputPath('library-empty.png')});
 await expect(library.getByRole('textbox')).toHaveCount(0);
 await expect(library.getByRole('button')).toHaveText(['New program']);
});

test('independent draft has its own rename and copy actions',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await start(page);
 await selectCategory(page,'Adult Silver');
 await add(page,'1T');
 await navigate(page,'library');
 const row=page.locator('.library article');
 await expect(row).toHaveCount(1);
 await expect(row).toContainText('Credited BV: 0.40');
 await page.mouse.move(0,0);
 await page.screenshot({animations:'disabled',path:info.outputPath('library-draft.png')});
 await row.getByTestId('library-menu').click();
 await page.screenshot({path:info.outputPath('draft-menu.png')});
 await page.goBack();
 for(const action of ['Rename','Make a copy']){
  await row.getByTestId('library-menu').click();
  await row.getByRole('button',{name:action}).click();
  const dialog=page.getByRole('dialog',{name:action});
  await dialog.getByRole('textbox').fill('Summer');
  await page.goBack();
  await expect(row.getByTestId('library-menu')).toBeFocused();
 }
 await page.reload();
 await navigate(page,'library');
 await expect(row).toHaveCount(1);
 await expect(row).toContainText('Adult Silver');
 await expect(row.locator('code')).toHaveText('1T');
 await expect(row.locator('strong').first()).toHaveText('Draft');
 await expect(page.getByTestId('library-program')).toHaveCount(0);
});
