import {expect,test,type Page} from '@playwright/test';
import {add,editProgram,navigate,newProgram,renameProgram} from './picker';
import {libraryKey,parseLibrary} from '../src/library';
import {workspaceKey} from '../src/workspace';

const plan=['1F+1Lo+1Lo','1A','ChSq1','ChSp1'];
const silver='isu-adult-2026-27-silver',gold='isu-adult-2026-27-gold';
const read=async(page:Page)=>parseLibrary(await page.evaluate(key=>localStorage.getItem(key)!,libraryKey));
const codes=(page:Page)=>page.getByTestId('program-entry').locator('.entry-line code');
const row=(page:Page,name:string)=>page.getByTestId('library-program').filter({has:page.getByText(name,{exact:true})});
async function enter(page:Page){
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-planner').click();
}
async function save(page:Page){
 await page.getByTestId('program-menu').click();
 await page.getByTestId('save-version').click();
 await expect(page.locator('.app-toast')).toBeVisible();
}
async function addPlan(page:Page){
 await page.getByTestId('open-element-picker').click();
 const query=page.getByTestId('element-query');
 for(const code of plan){
  await query.fill(code);
  await page.locator('.element-picker').getByRole('button',{name:new RegExp('^Add .*'+code.replaceAll('+','\\+')+'$')}).click();
 }
 await page.getByTestId('close-element-picker').click();
 await expect(codes(page)).toHaveText(plan);
}
async function chooseGold(page:Page){
 await page.getByTestId('category').click();
 await page.getByTestId('select-'+gold).click();
}
async function open(page:Page,name:string){
 await navigate(page,'library');
 await row(page,name).getByTestId('library-open').click();
 await expect(page.locator('#program')).toHaveText(name);
}

for(const width of [390,320])test.describe(`programs at ${width}px`,()=>{
 test.use({hasTouch:true,isMobile:true,viewport:{width,height:844}});

 test('a new Gold program leaves the saved Silver program unchanged',async({page})=>{
  await enter(page);
  await newProgram(page,'26/27','silver');
  await addPlan(page);
  await save(page);
  const [before]=(await read(page)).programs;
  await newProgram(page,'Test','gold');
  await expect(page.getByTestId('category')).toContainText('Adult Gold');
  await expect(codes(page)).toHaveCount(0);
  await navigate(page,'library');
  await expect(row(page,'26/27')).toContainText('Adult Silver');
  await expect(row(page,'26/27')).toContainText('Version 1');
  expect((await read(page)).programs.find(p=>p.name==='26/27')).toEqual(before);
  await page.reload();
  await open(page,'26/27');
  await expect(page.getByTestId('category')).toContainText('Adult Silver');
  await expect(codes(page)).toHaveText(plan);
 });

 test('a program without a version survives a new Gold program',async({page})=>{
  await enter(page);
  await newProgram(page,'26/27','silver');
  await addPlan(page);
  await newProgram(page,'Test','gold');
  await page.reload();
  await open(page,'26/27');
  await expect(page.getByTestId('category')).toContainText('Adult Silver');
  await expect(codes(page)).toHaveText(plan);
  expect((await read(page)).programs.map(p=>p.versions.length)).toEqual([0,0]);
 });

 test('the list, its return action and the new program dialog fit',async({page})=>{
  await enter(page);
  await expect(page.getByRole('heading',{name:'My programs'})).toBeVisible();
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await page.getByTestId('library-new').click();
  const dialog=page.getByRole('dialog',{name:'New program'});
  await expect(dialog.getByRole('button',{name:'Create'})).toBeDisabled();
  await expect(dialog.getByTestId('new-category')).toHaveValue('');
  await dialog.getByRole('button',{name:'Cancel'}).click();
  await expect(page.getByTestId('library-program')).toHaveCount(0);
  await newProgram(page,'Winter');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
  await page.getByTestId('my-programs').click();
  await expect(row(page,'Winter')).toBeVisible();
  await page.getByTestId('home').click();
  await page.locator('#open-planner').click();
  await expect(row(page,'Winter')).toBeVisible();
 });
});

test('changes stay in the program without a new version',async({page})=>{
 await enter(page);
 await newProgram(page,'Winter');
 await add(page,'1T');
 await save(page);
 const status=page.getByTestId('workspace-storage');
 await expect(status).toHaveText('Version 1');
 await add(page,'1S');
 await expect(status).toHaveText('Version 1, changed');
 await newProgram(page,'Summer');
 await navigate(page,'library');
 await expect(row(page,'Winter')).toContainText('Version 1, changed');
 await page.reload();
 await open(page,'Winter');
 await expect(codes(page)).toHaveText(['1T','1S']);
 const winter=(await read(page)).programs.find(p=>p.name==='Winter')!;
 expect(winter.versions.map(v=>v.workspace.entries.map(e=>e.code))).toEqual([['1T']]);
 await save(page);
 await expect(status).toHaveText('Version 2');
 expect((await read(page)).programs.find(p=>p.name==='Winter')!.draft).toBeUndefined();
});

test('a category change of a filled program copies, converts or cancels',async({page})=>{
 await enter(page);
 await newProgram(page,'26/27','silver');
 await addPlan(page);
 await save(page);
 const [before]=(await read(page)).programs;
 await chooseGold(page);
 await page.getByRole('dialog').getByRole('button',{name:'Cancel'}).click();
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await expect(page.getByTestId('category')).toContainText('Adult Silver');
 await chooseGold(page);
 await page.goBack();
 await expect(page.getByTestId('category')).toContainText('Adult Silver');
 await chooseGold(page);
 await page.getByTestId('copy-to-category').click();
 await expect(page.locator('#program')).toHaveText('26/27 · Adult Gold');
 await expect(page.getByTestId('category')).toContainText('Adult Gold');
 await expect(codes(page)).toHaveText(plan);
 expect((await read(page)).programs[0]).toEqual(before);
 await open(page,'26/27');
 await expect(page.getByTestId('category')).toContainText('Adult Silver');
 await chooseGold(page);
 await page.getByTestId('convert-category').click();
 await expect(page.getByTestId('category')).toContainText('Adult Gold');
 await expect(page.getByTestId('workspace-storage')).toHaveText('Version 1, changed');
 expect((await read(page)).programs[0]!.versions).toEqual(before!.versions);
 await page.getByTestId('undo').click();
 await expect(page.getByTestId('category')).toContainText('Adult Silver');
 await expect(page.getByTestId('workspace-storage')).toHaveText('Version 1');
});

test('an empty program changes its category without a question',async({page})=>{
 await enter(page);
 await newProgram(page,'Winter','silver');
 await chooseGold(page);
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await expect(page.getByTestId('category')).toContainText('Adult Gold');
});

test('an earlier version replaces unsaved changes only after a decision',async({page})=>{
 await enter(page);
 await newProgram(page,'Winter');
 await add(page,'1T');
 await save(page);
 await add(page,'1S');
 const first=async()=>{
  await navigate(page,'library');
  await row(page,'Winter').getByTestId('library-menu').click();
  await page.getByTestId('library-versions').locator('visible=true').click();
  await page.getByTestId('library-version').last().click();
 };
 await first();
 await page.getByRole('group',{name:/changes without a version/}).getByRole('button',{name:'Cancel'}).click();
 await expect(page.getByTestId('library-version')).toBeFocused();
 await page.getByTestId('library-version').click();
 await page.getByTestId('keep-changes').click();
 await expect(codes(page)).toHaveText(['1T']);
 expect((await read(page)).programs[0]!.versions.map(v=>v.workspace.entries.length)).toEqual([1,2]);
 await first();
 await page.getByTestId('discard-changes').click();
 await expect(codes(page)).toHaveText(['1T']);
 expect((await read(page)).programs[0]!.versions).toHaveLength(2);
});

test('data from the earlier release keeps programs, versions, trash and the draft',async({page})=>{
 await enter(page);
 await newProgram(page,'Winter');
 await add(page,'1T');
 await save(page);
 const old=await page.evaluate(([w,l])=>{
  const workspace=JSON.parse(localStorage.getItem(w!)!),library=JSON.parse(localStorage.getItem(l!)!);
  const trash={...library.programs[0],id:'old-trash',name:'Autumn',deletedAt:1};
  library.programs.push(trash);
  library.activeId=null;library.inheritedFrom='old-trash';
  workspace.entries.push({...workspace.entries[0],id:'second'});
  localStorage.setItem(w!,JSON.stringify(workspace));localStorage.setItem(l!,JSON.stringify(library));
  return library.programs;
 },[workspaceKey,libraryKey]);
 await page.reload();
 await expect.poll(async()=>(await read(page)).programs.length).toBe(3);
 const data=await read(page);
 expect(data.programs.slice(0,2)).toEqual(old);
 expect(data.programs[2]).toMatchObject({id:data.activeId,versions:[]});
 await expect(codes(page)).toHaveText(['1T','1T']);
 await navigate(page,'library');
 await expect(page.getByTestId('library-program')).toHaveCount(2);
 await expect(page.locator('.trash')).toContainText('Autumn');
 await page.reload();
 expect(await read(page)).toEqual(data);
});

test('full storage keeps the open program and creates nothing',async({page})=>{
 await enter(page);
 await newProgram(page,'Winter');
 await add(page,'1T');
 const before=await read(page);
 await page.evaluate(key=>{
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(name,value){if(name===key)throw new DOMException('full','QuotaExceededError');write.call(this,name,value);};
 },libraryKey);
 await navigate(page,'library');
 await page.getByTestId('library-new').click();
 await page.getByTestId('new-category').selectOption(silver);
 await page.getByRole('dialog').getByRole('button',{name:'Create'}).click();
 await expect(page.getByRole('alert')).toContainText('Save failed');
 expect(await read(page)).toEqual(before);
 await page.reload();
 await open(page,'Winter');
 await expect(codes(page)).toHaveText(['1T']);
 await expect(page.getByTestId('category')).toContainText('Adult Bronze');
});

test('removing the open program returns to the list and restore brings its changes back',async({page})=>{
 await enter(page);
 await newProgram(page,'Winter');
 await add(page,'1T');
 await navigate(page,'library');
 await page.getByTestId('library-menu').click();
 await page.getByTestId('library-delete').click();
 await page.getByTestId('library-confirm').click();
 await expect(page.getByTestId('library-program')).toHaveCount(0);
 await expect(page.getByRole('navigation')).toHaveCount(0);
 await page.goBack();
 await expect(page.locator('#area-library')).toBeVisible();
 await page.locator('.trash summary').click();
 await page.getByTestId('library-restore').click();
 await open(page,'Winter');
 await expect(codes(page)).toHaveText(['1T']);
});

test('rename keeps the name without a version',async({page})=>{
 await enter(page);
 await newProgram(page);
 await renameProgram(page,'Winter');
 await page.reload();
 await expect(page.locator('#program')).toHaveText('Winter');
 expect((await read(page)).programs[0]).toMatchObject({name:'Winter',versions:[]});
 await add(page,'1T');
 await editProgram(page);
});

test('replacing a damaged workspace keeps the last stored state of the program',async({page})=>{
 await enter(page);
 await newProgram(page,'Winter');
 await add(page,'1T');
 await save(page);
 const before=(await read(page)).programs;
 await page.evaluate(key=>localStorage.setItem(key,'{broken'),workspaceKey);
 await page.reload();
 await page.getByRole('button',{name:/^Replace saved workspace/}).click();
 await expect(page.locator('#area-library')).toBeVisible();
 expect((await read(page)).programs).toEqual(before);
 await open(page,'Winter');
 await expect(codes(page)).toHaveText(['1T']);
});
