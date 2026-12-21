import {add,openPlanner} from './picker';
import {navigate} from './picker';
import {editProgram} from './picker';
import { openAbility } from './picker';
import {test,expect,type Page} from '@playwright/test';
import {openPicker,setEnabled,setMaximum} from './picker';

const workspace=(page:Page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('skating-c2-workspace')!));
async function start(page:Page){await openPlanner(page);await openAbility(page);await page.getByLabel('Language').selectOption('en');await page.getByLabel('Category').selectOption({label:'Adult Silver'});}
async function pair(page:Page,first='1Lz',second='1Lo'){
 await openPicker(page);const builder=page.getByTestId('program-connection-builder');
 if(!await builder.locator('details').evaluate((el:HTMLDetailsElement)=>el.open))await builder.locator('summary').click();
 await expect(builder.locator('[data-prefix]')).toHaveCount(0);
 for(const part of [first,second])await builder.getByRole('button',{name:`Next part: ${part}`,exact:true}).click();
 await builder.getByRole('button',{name:`Add connection ${first}+${second}`,exact:true}).click();await page.keyboard.press('Escape');
}

const conflicts=(page:Page)=>page.getByTestId('program-entry').filter({hasText:'Conflicts with your limits'}).locator('code');

// #208 test 6. Each 1Lz+1Lo is 0.60 + 0.50, independent of the personal limit.
test('Loop Off keeps both connections and blocks only the required occurrence',async({page})=>{
 await start(page);await pair(page);await add(page,'SSp1');await pair(page);
 await editProgram(page,-1);await page.getByTestId('program-entry').last().getByRole('checkbox').uncheck();
 const before=await workspace(page);
 expect(before.entries.map((entry:{retained:boolean})=>entry.retained)).toEqual([true,true,false]);
 const starts:string[]=[];
 page.on('request',req=>{
  if(req.url().endsWith('/searches/identity')||req.url().endsWith('/searches'))starts.push(req.method());
 });
 await setEnabled(page,'Lo',false);
 for(const reload of [false,true]){
  if(reload)await openPlanner(page);
  await navigate(page,'program');
  await expect(conflicts(page)).toHaveText(['1Lz+1Lo','1Lz+1Lo']);
  await expect(page.getByTestId('program-entry').locator('strong')).toHaveText(['1.10','1.60','1.10']);
  expect((await workspace(page)).entries).toEqual(before.entries);
 }
 await navigate(page,'suggestions');
 const warning=page.locator('.planning-search').getByRole('alert');
 await expect(warning).toContainText('Personal conflict · 1 · 1Lz+1Lo');
 await expect(warning).not.toContainText('3 · 1Lz+1Lo');
 await expect(page.getByTestId('calculate')).toBeDisabled();
 await page.locator('#area-suggestions').screenshot({path:test.info().outputPath('required-loop.png')});
 await page.getByRole('checkbox',{name:'Keep for suggestions · 1 · 1Lz+1Lo'}).uncheck();
 await expect(page.getByTestId('calculate')).toBeEnabled();
 expect((await workspace(page)).entries).toEqual([{...before.entries[0],retained:false},...before.entries.slice(1)]);
 expect(starts).toEqual([]);
});

test('group changes keep duplicate connections and undo restores only the preference',async({page})=>{
 await start(page);await pair(page);await pair(page);
 await editProgram(page,-1);await page.getByTestId('program-entry').last().getByRole('checkbox').uncheck();
 const before=await workspace(page);
 await openAbility(page,'Lo');
 const batches=page.locator('.batch-actions');
 await batches.getByText('Disable all').click();
 await expect(conflicts(page)).toHaveText(['1Lz+1Lo','1Lz+1Lo']);
 await page.getByTestId('undo-ability').press('Enter');
 await expect(page.getByTestId('ability-feedback')).toBeFocused();
 await expect(conflicts(page)).toHaveCount(0);
 expect((await workspace(page)).entries).toEqual(before.entries);
 await batches.getByText('Disable all').click();
 await expect(conflicts(page)).toHaveText(['1Lz+1Lo','1Lz+1Lo']);
 await openPlanner(page);
 await expect(conflicts(page)).toHaveText(['1Lz+1Lo','1Lz+1Lo']);
 expect((await workspace(page)).entries).toEqual(before.entries);
});

test('Basic keeps the Bronze SSp1 credit and flags only the personal conflict',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await add(page,'1Lz');await add(page,'SSp1');await add(page,'ChSq1');
 await setMaximum(page,'SSp',0);
 await expect(conflicts(page)).toHaveText(['SSp1']);
 await expect(page.getByTestId('assessment')).toContainText('Construction complies');
 await expect(page.getByTestId('assessment')).toContainText('5.70');
 await expect(page.getByTestId('program-entry').locator('strong')).toHaveText(['0.60','1.60','3.50']);
});

test('lowering jump and spin ceilings marks only the unavailable occurrences',async({page})=>{
 await start(page);await page.getByLabel('Category').selectOption({label:'Adult Masters'});
 await setMaximum(page,'T',2);await setMaximum(page,'FSSp',2);
 await add(page,'2T');await pair(page,'2T','1Lo');await add(page,'1T');await add(page,'FSSp2');await add(page,'FSSpB');
 const before=await workspace(page);
 await openAbility(page,'T');await page.getByTestId('fader-T').press('ArrowLeft');await expect(conflicts(page)).toHaveText(['2T','2T+1Lo']);
 expect((await workspace(page)).entries).toEqual(before.entries);
 await page.getByTestId('undo-ability').click();expect((await workspace(page)).entries).toEqual(before.entries);
 await openAbility(page,'FSSp');await page.getByTestId('fader-FSSp').press('ArrowLeft');await expect(conflicts(page)).toHaveText(['FSSp2']);
 expect((await workspace(page)).entries).toEqual(before.entries);
 await page.getByTestId('undo-ability').click();expect((await workspace(page)).entries).toEqual(before.entries);
});

test('late ability assessment cannot restore a conflict after undo',async({page})=>{
 await start(page);await pair(page);const before=await workspace(page);
 let release=()=>{},seen=()=>{};const held=new Promise<void>(r=>release=r),captured=new Promise<void>(r=>seen=r);let once=false;
 await page.route('**/api/v1/program-assessments',async route=>{
  const response=await route.fetch();
  if(!once&&route.request().postDataJSON().personalLimits.jumps.Lo?.enabled===false){once=true;seen();await held;}
  await route.fulfill({response});
 });
 await setEnabled(page,'Lo',false);await captured;await page.getByTestId('undo-ability').click();release();
 await expect(page.getByTestId('assessment')).not.toContainText('Assessing');
 expect((await workspace(page)).entries).toEqual(before.entries);expect((await workspace(page)).personalLimits).toEqual(before.personalLimits);
 await expect(page.getByTestId('ability-feedback')).toBeFocused();await expect(conflicts(page)).toHaveCount(0);
});

test('rapid changes keep all occurrences and undo only the latest limit',async({page})=>{
 await start(page);await pair(page);await add(page,'SSp2');await add(page,'1F');await pair(page);await add(page,'1T');
 await editProgram(page,3);await page.getByTestId('program-entry').nth(3).getByRole('checkbox').uncheck();
 const before=await workspace(page);
 let release=()=>{},seen=()=>{};const held=new Promise<void>(r=>release=r),captured=new Promise<void>(r=>seen=r);let once=false;
 await page.route('**/api/v1/program-assessments',async route=>{
  const response=await route.fetch();if(!once&&route.request().postDataJSON().personalLimits.jumps.Lo?.enabled===false){once=true;seen();await held;}await route.fulfill({response});
 });
 await setEnabled(page,'Lo',false);await captured;await setEnabled(page,'SSp',false);await setEnabled(page,'T',false);
 await expect(conflicts(page)).toHaveText(['1Lz+1Lo','SSp2','1Lz+1Lo','1T']);release();
 await page.getByTestId('undo-ability').click();await expect(conflicts(page)).toHaveText(['1Lz+1Lo','SSp2','1Lz+1Lo']);
 expect((await workspace(page)).entries).toEqual(before.entries);expect((await workspace(page)).personalLimits.jumps.Lo.enabled).toBe(false);
 expect((await workspace(page)).personalLimits.jumps.T).toBeUndefined();expect((await workspace(page)).personalLimits.spins.SSp.enabled).toBe(false);
 await openPlanner(page);
 await expect(conflicts(page)).toHaveText(['1Lz+1Lo','SSp2','1Lz+1Lo']);
 expect((await workspace(page)).entries).toEqual(before.entries);
});

test('step and choreography changes keep whole entries',async({page})=>{
 await start(page);await page.getByLabel('Category').selectOption({label:'Adult Masters'});await setMaximum(page,'StSq',2);
 await add(page,'StSq2');await add(page,'ChSp1');await add(page,'1T');const before=await workspace(page);
 await openAbility(page,'StSq');await page.getByTestId('fader-StSq').press('ArrowLeft');await expect(conflicts(page)).toHaveText(['StSq2']);
 await page.getByTestId('undo-ability').click();
 expect((await workspace(page)).entries).toEqual(before.entries);expect((await workspace(page)).complete).toBe(before.complete);
 await setEnabled(page,'ChSp',false);await expect(conflicts(page)).toHaveText(['ChSp1']);
 await page.getByTestId('undo-ability').click();expect((await workspace(page)).entries).toEqual(before.entries);
});

test('ability changes stale a delayed real search without starting another search',async({page})=>{
 test.setTimeout(90000);await start(page);
 // Keep the real search small; presentation and slider commits must never create one.
 for(const id of ['T','S','Lz'])await setEnabled(page,id,false);
 for(const id of ['F','Lo','A'])await setMaximum(page,id,1);
 await setEnabled(page,'W',false);
 let creates=0,release=()=>{},seen=()=>{},once=false,owner:{id:string;accessToken:string}|undefined;
 const held=new Promise<void>(r=>release=r),captured=new Promise<void>(r=>seen=r);
 page.on('response',async r=>{if(new URL(r.url()).pathname==='/api/v1/searches'&&r.request().method()==='POST'){creates++;owner=await r.json();}});
 await page.route('**/api/v1/searches/*/updates?*',async route=>{
  const response=await route.fetch();if(!once&&Number(new URL(route.request().url()).searchParams.get('after'))>0){once=true;seen();await held;}await route.fulfill({response});
 });
 await navigate(page,'suggestions');await page.getByTestId('calculate').click();await captured;
 try{
  await setEnabled(page,'Lo',false);await navigate(page,'suggestions');await expect(page.getByTestId('search-stale')).toBeVisible();release();
  await expect(page.getByTestId('adopt-result').first()).toBeDisabled();
  await expect.poll(async()=> (await page.request.get(`/api/v1/searches/${owner!.id}/updates`,{headers:{Authorization:`Bearer ${owner!.accessToken}`}})).status()).toBe(404);
  await page.getByLabel('Language').selectOption('de');await navigate(page,'ability');expect(creates).toBe(1);
 }finally{release();if(owner)await page.request.delete(`/api/v1/searches/${owner.id}`,{headers:{Authorization:`Bearer ${owner.accessToken}`}});}
});

for(const width of [1280,390,320,844])test(`ability labels, values and focus remain readable at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:width===1280?800:width===320?568:width===844?390:844});await start(page);
 for(const locale of ['en','de','ru']){
  await page.getByLabel('Language').selectOption(locale);
  await openAbility(page,'T');await page.getByTestId('fader-T').scrollIntoViewIfNeeded();await page.screenshot({path:test.info().outputPath(`jumps-${width}-${locale}.png`)});
  await openAbility(page,'FCCoSp');const slider=page.getByTestId('fader-FCCoSp');await slider.scrollIntoViewIfNeeded();await slider.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');
  await page.screenshot({path:test.info().outputPath(`ability-${width}-${locale}.png`)});
  const label=page.getByTestId('form-FCCoSp').locator('.form-name');
  expect(Number.parseFloat(await label.evaluate(el=>getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
  await expect(slider).toHaveCSS('outline-style','solid');
  const box=(await slider.boundingBox())!;expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
  if(width<1100)expect(box.y+box.height).toBeLessThan((await page.getByRole('navigation').boundingBox())!.y);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.getByLabel('Language').selectOption('en');await page.getByTestId('panel-program').click();await pair(page);
 await navigate(page,'ability');await setEnabled(page,'Lo',false);
 await expect(conflicts(page)).toHaveText(['1Lz+1Lo']);
 const undo=page.getByTestId('undo-ability');
 for(const [language,label] of [['de','Änderung rückgängig machen'],['ru','Отменить изменение навыков'],['en','Undo ability change']] as const){
  await page.getByLabel('Language').selectOption(language);
  await expect(undo).toHaveText(label);
  await expect(undo).toBeVisible();
  expect(await undo.evaluate(el=>el.scrollWidth<=el.clientWidth && el.getBoundingClientRect().height>=44)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await undo.scrollIntoViewIfNeeded();
 await page.screenshot({path:test.info().outputPath(`group-${width}.png`)});
 await page.goBack();
 await expect(page.getByTestId('program-entry')).toBeVisible();
 await page.getByTestId('program-entry').scrollIntoViewIfNeeded();
 await page.locator('#area-program').screenshot({path:test.info().outputPath(`conflict-${width}.png`)});
});

test.describe('touch interaction',()=>{
 test.use({hasTouch:true,viewport:{width:390,height:844}});
 test('tapping a range changes the committed ability without extra controls',async({page})=>{
  await start(page);await openAbility(page,'SSp');const slider=page.getByTestId('fader-SSp');await slider.scrollIntoViewIfNeeded();
  await slider.tap({position:{x:8,y:22}});await expect(slider).toHaveAttribute('aria-valuetext','Off');
  const box=(await slider.boundingBox())!;await slider.tap({position:{x:box.width-8,y:22}});await expect(slider).toHaveAttribute('aria-valuetext','Maximum: 2');
  await slider.press('Home');await slider.press('ArrowRight');await expect(slider).toHaveAttribute('aria-valuetext','Maximum: Basic');
 });
});

// Adult Bronze counts the listed 1T in a connection as another occurrence.
test('all search paths count the toe loop inside a required connection',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await setEnabled(page,'W',false);
 await add(page,'1T');await add(page,'1T');await pair(page,'1Lz','1T');
 await expect(page.getByTestId('assessment')).toContainText('occurs 3 times');
 const before=await workspace(page);
 const calls:string[]=[];
 page.on('request',r=>{if(/api\/v1\/(searches|program-assessments)/.test(r.url()))calls.push(r.url());});
 for(const path of ['complete-program','ability']){
  if(path==='ability'){await openAbility(page);await navigate(page,'suggestions');}
  else await page.getByTestId(path).click();
  await expect(page.getByTestId('calculate')).toBeDisabled();
  await expect(page.getByRole('alert')).toContainText('1, 2, 3');
 }
 expect(calls).toEqual([]);
 await page.getByRole('checkbox',{name:'Keep for suggestions · 3 · 1Lz+1T'}).click();
 await expect(page.getByTestId('calculate')).toBeEnabled();
 expect(await workspace(page)).toEqual({...before,entries:[...before.entries.slice(0,2),{...before.entries[2],retained:false}]});
 await page.getByTestId('calculate').click();
 await expect(page.getByTestId('adopt-result').first()).toBeEnabled({timeout:15000});
});

test('Suggestions releases a whole connection and follows its ID after a move',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await add(page,'1T');await pair(page,'1Lz','1T');
 const before=await workspace(page);
 await navigate(page,'suggestions');
 const group=page.getByRole('region',{name:'Keep for suggestions'});
 await expect(group.getByRole('listitem')).toHaveCount(2);
 await expect(group.getByRole('listitem').last()).toContainText(/Lutz.*Toe loop.*1Lz\+1T/);
 await group.getByRole('checkbox',{name:'Keep for suggestions · 2 · 1Lz+1T'}).uncheck();
 expect(await workspace(page)).toEqual({...before,entries:[before.entries[0],{...before.entries[1],retained:false}]});
 await editProgram(page,-1);
 await page.getByTestId('program-entry').last().getByRole('button',{name:'Move up'}).click();
 await navigate(page,'suggestions');
 await group.getByRole('checkbox',{name:'Keep for suggestions · 1 · 1Lz+1T'}).click();
 expect((await workspace(page)).entries).toEqual([before.entries[1],before.entries[0]]);
});
