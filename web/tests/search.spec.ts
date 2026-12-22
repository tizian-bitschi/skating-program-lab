import {selectCategory} from './category';
import {openPlanner} from './picker';
import {navigate} from './picker';
import { openAbility,editProgram } from './picker';
import {openPicker,setMaximum,setEnabled} from './picker';
import {test,expect,searchScreens,checkSearchBounds} from './search-fixture';
test('explicit proof adopts a freshly assessed program and preserves retained identity',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 let creates=0;page.on('request',r=>{if(r.url().endsWith('/api/v1/searches')&&r.method()==='POST')creates++;});
 for(const code of ['CCSp1','CLSp1','ChSq1']){await openPicker(page);await page.getByTestId('element-query').fill(code);await page.getByTestId(`add-${code}`).click();await page.getByTestId('close-element-picker').click();await expect(page.getByTestId('program-entry').last().locator('input')).toBeChecked();}
 const ids=await page.getByTestId('program-entry').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-entry-id')));
 for(const kind of ['T','S','Lz'])await setEnabled(page,`${kind}`,false);await setEnabled(page,'W',false);
 expect(creates).toBe(0);await navigate(page,'suggestions');
 const calculate=page.getByTestId('calculate');
 await expect(calculate).toBeEnabled();
 await calculate.focus();await page.keyboard.press('Enter');
 await expect(page.getByTestId('search-maximum')).toContainText('10.30',{timeout:30000});await expect(page.getByTestId('adopt-result').first()).toBeEnabled();
 await page.locator('.planning-search>.result-browser').getByTestId('result-details').first().locator('summary').click();await page.getByTestId('adopt-result').first().focus();await page.keyboard.press('Enter');await expect(page.getByTestId('assessment')).toContainText('Construction complies');await expect(page.getByTestId('assessment')).toContainText('10.30');
 const adopted=page.getByTestId('program-entry');for(const id of ids){await expect(page.locator(`[data-entry-id="${id}"]`).locator('input')).toBeChecked();}
 expect(await adopted.count()).toBeGreaterThan(3);expect(await adopted.locator('input:checked').count()).toBe(3);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('skating-c2-workspace')!));expect(saved.entries.filter((e:{retained:boolean})=>e.retained).map((e:{id:string})=>e.id).sort()).toEqual([...ids].sort());expect(saved.entries.some((e:{retained:boolean})=>!e.retained)).toBe(true);expect(JSON.stringify(saved)).not.toMatch(/accessToken|creationKey|confirmedCount/);

 await page.getByLabel('Language').selectOption('de');await page.getByLabel('Language').selectOption('ru');await page.getByLabel('Language').selectOption('en');await editProgram(page,-1);await adopted.last().getByRole('button',{name:'Move up'}).click();expect(creates).toBe(1);await expect(page.getByTestId('search-stale')).toHaveCount(0);
 await setEnabled(page,'F',false);await navigate(page,'suggestions');await expect(page.getByTestId('search-stale')).toBeVisible();await expect(page.getByTestId('adopt-result').first()).toBeDisabled();expect(creates).toBe(1);
 await page.reload();await expect(page.getByTestId('assessment')).toContainText('Construction complies');expect(creates).toBe(1);await expect(page.getByTestId('program-entry')).toHaveCount(saved.entries.length);for(const id of ids)await expect(page.locator(`[data-entry-id="${id}"]`).locator('input')).toBeChecked();await expect(page.getByTestId('adopt-result')).toHaveCount(0);
});


test('proved adoption uses the six real profiles and an independently registered policy',async({page})=>{
 test.setTimeout(90000);
 for(const origin of ['',`http://127.0.0.1:${process.env.C2_FIXTURE_PORT??3158}`]){
 await openPlanner(page,origin||'/');const profiles=await(await page.request.get(`${origin}/api/v1/profiles`)).json();
 const bases:Record<string,string[]>={bronze:['CCSp1','CLSp1','ChSq1'],silver:['1A','CLSp2','ChSp1','ChSq1'],gold:['1A','CCoSp3','FSSp3','ChSp1','StSq2'],masters:['1A','CoSp4','FSSp4','ChSp1','StSq4'],women:['1A','CoSp4','FSSp4','ChSp1','StSq4','ChSq1'],men:['1A','CoSp4','FSSp4','ChSp1','StSq4','ChSq1'],'Independent HTTP test policy':['1Lz','SSp1','ChSq1']};
 for(const p of profiles.filter((p:{label:string})=>origin?p.label==='Independent HTTP test policy':true)){
 const codes=bases[p.label]!;const response=await page.request.post(`${origin}/api/v1/repertoire`,{data:{requestId:'fixture',revision:0,context:p.context,personalLimits:{}}});const repertoire=await response.json();
 const selected=codes.map(code=>{const e=repertoire.elements.find((e:{code:string})=>e.code===code);expect(e,code).toBeTruthy();return e;});
 const jumps=Object.fromEntries(repertoire.forms.filter((f:{family:string})=>f.family==='jump').map((f:{id:string})=>[f.id,{enabled:['A','Lz'].includes(f.id),maximum:1}]));
 const spins=Object.fromEntries(repertoire.forms.filter((f:{family:string})=>f.family==='spin').map((f:{id:string})=>{const chosen=selected.find(e=>e.form===f.id);return[f.id,{enabled:!!chosen,...(chosen?{maximum:chosen.level}:{})}]}));
 const step=selected.find(e=>e.family==='step');const unlevelledElements=Object.fromEntries(repertoire.forms.filter((f:{family:string})=>f.family==='unlevelled').map((f:{id:string})=>[f.id,selected.some(e=>e.form===f.id)]));
 const workspace={version:1,context:p.context,entries:selected.map((e,i)=>({id:`fixture-${i}`,elementKey:e.key,code:e.code,retained:true})),complete:true,personalLimits:{jumps,spins,steps:{enabled:!!step,...(step?{maximum:step.level}:{})},unlevelledElements},excludedConnections:[],allowMixedDirections:true,locale:'en'};
 await page.evaluate(w=>localStorage.setItem('skating-c2-workspace',JSON.stringify(w)),workspace);await page.reload();await expect(page.getByTestId('assessment')).toContainText('Construction complies');const start=Date.now();await navigate(page,'suggestions');await page.getByTestId('calculate').click();await expect(page.getByTestId('adopt-result').first()).toBeEnabled({timeout:30000});console.log(`proved/adoptable ${p.label}: ${Date.now()-start}ms`);await page.locator('.planning-search>.result-browser').getByTestId('result-details').first().locator('summary').click();await page.getByTestId('adopt-result').first().click();await expect(page.getByTestId('assessment')).toContainText('Construction complies');for(let i=0;i<selected.length;i++)await expect(page.locator(`[data-entry-id="fixture-${i}"]`).locator('input')).toBeChecked();
 }
 }
});

test('semantic edits during namespace or creation waits cannot start or adopt stale work',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 let creates=0;page.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/api/v1/searches'))creates++;});
 let releaseNamespace=()=>{};const namespaceHeld=new Promise<void>(r=>releaseNamespace=r);let namespaceSeen=()=>{};const seenNamespace=new Promise<void>(r=>namespaceSeen=r);
 await page.route('**/api/v1/searches/identity',async route=>{const response=await route.fetch();namespaceSeen();await namespaceHeld;await route.fulfill({response});});
 await navigate(page,'suggestions');await page.getByTestId('calculate').click();await seenNamespace;await setEnabled(page,'F',false);releaseNamespace();await expect(page.getByTestId('calculate')).toBeEnabled();await page.unroute('**/api/v1/searches/identity');expect(creates).toBe(0);
 let releaseCreation=()=>{};const creationHeld=new Promise<void>(r=>releaseCreation=r);let creationSeen=()=>{};const seenCreation=new Promise<void>(r=>creationSeen=r);let owner:{id:string;accessToken:string}|undefined;
 await page.route('**/api/v1/searches',async route=>{const response=await route.fetch();owner=await response.json();creationSeen();await creationHeld;await route.fulfill({response});});
 await navigate(page,'suggestions');await page.getByTestId('calculate').click();await seenCreation;await setEnabled(page,'Lo',false);releaseCreation();await expect(page.getByTestId('calculate')).toBeEnabled();await expect.poll(async()=>{const response=await page.request.get(`/api/v1/searches/${owner!.id}/updates`,{headers:{Authorization:`Bearer ${owner!.accessToken}`}});return response.status();}).toBe(404);expect(creates).toBe(1);await expect(page.getByTestId('adopt-result')).toHaveCount(0);await expect(page.getByTestId('search-maximum')).toHaveCount(0);
});


test('real collection pauses, continues, compares and adopts without losing focus',async({page})=>{
 test.setTimeout(90000);
 await startSilverCollection(page);
 const control=page.getByTestId('collection-control');
 const partial=page.getByText(/^Found so far: \d+/);
 await expect(control).toHaveAccessibleName('Pause collection',{timeout:30000});
 await expect(partial).toBeVisible();
 await expect(page.getByTestId('adopt-result').first()).toBeEnabled();
 await page.screenshot({path:test.info().outputPath('partial.png')});
 expect.soft(await partial.innerText()).toMatch(/^Found so far: \d+$/);
 expect.soft(await page.locator('.search-status').innerText()).not.toContain('order of arrival');
 let releasePause!:()=>void;
 const waitForPause=new Promise<void>(resolve=>releasePause=resolve);
 await page.route('**/api/v1/searches/*/pause',async route=>{
  const response=await route.fetch();
  await waitForPause;
  await route.fulfill({response});
 },{times:1});
 await control.press('Enter');
 await expect(page.getByText('Pause requested…')).toBeVisible();
 await expect(control).toBeDisabled();
 await expect(control).toHaveAccessibleName('Pause collection');
 releasePause();
 await expect(control).toHaveText('Continue collection',{timeout:30000});
 await expect(control).toBeFocused();
 await expect(partial).toBeVisible();
 await expect(page.getByTestId('search-maximum')).not.toContainText('+');
 await expect(control.locator('svg')).toHaveAttribute('aria-hidden','true');
 await page.screenshot({path:test.info().outputPath('pause-desktop.png')});
 const desktop=page.viewportSize()!;
 await page.setViewportSize({width:390,height:844});
 await navigate(page,'program');
 await expect(page.getByTestId('panel-suggestions').getByText('Paused',{exact:true})).toBeVisible();
 await page.screenshot({path:test.info().outputPath('paused.png')});
 await page.setViewportSize(desktop);
 await navigate(page,'suggestions');
 await expect(control).toHaveText('Continue collection');
 let disconnected=false;const reconnectReads:string[]=[];
 await page.route('**/api/v1/searches/*/updates?*',async route=>{reconnectReads.push(route.request().url());if(!disconnected){disconnected=true;await route.abort('failed');}else await route.continue();});
 await page.getByRole('button',{name:'Retry connection',exact:true}).click();await expect(control).toHaveText('Continue collection');await expect.poll(()=>reconnectReads.length).toBeGreaterThanOrEqual(2);expect(reconnectReads[0]).toBe(reconnectReads[1]);await page.unroute('**/api/v1/searches/*/updates?*');
 await expect(page.getByTestId('adopt-result').first()).toBeEnabled();const compare=page.locator('.search-results input[type=checkbox]');await compare.nth(0).check();await compare.nth(1).check();await page.getByTestId('open-comparison').click();await expect(page.getByTestId('program-comparison').locator('[data-result-id]')).toHaveCount(2);
 await page.getByTestId('adopt-comparison').first().click();
 await expect(page.getByTestId('assessment')).toContainText('Construction complies');
 await page.getByTestId('undo-adoption').click();
 await navigate(page,'suggestions');
 await expect(control).toHaveText('Continue collection');
 await page.getByTestId('close-comparison').click();const before=await page.locator('.planning-search>.result-browser .search-results > li').first().getAttribute('data-result-id');
 for(const [locale,label,count,cancel] of [
  ['de','Sammlung fortsetzen','Bisher gefunden','Berechnung abbrechen'],
  ['ru','Продолжить сбор','Найдено на данный момент','Отменить расчёт'],
  ['en','Continue collection','Found so far','Cancel calculation']
 ]){
  await page.getByLabel('Language').selectOption(locale);
  await expect(control).toHaveAccessibleName(label);
  await expect(page.getByText(new RegExp('^'+count+':'))).toBeVisible();
  await expect(page.getByRole('button',{name:cancel,exact:true})).toBeVisible();
  for(const [width,height] of [[320,568],[844,390],...searchScreens] as const){
   await page.setViewportSize({width,height});
   const box=await checkSearchBounds(control,width,height);
   expect(box.height).toBeGreaterThanOrEqual(44);
  }
 }
 await control.focus();await page.keyboard.press('Enter');await expect(control).toHaveText('Pause collection',{timeout:10000});await expect(partial).toBeVisible();await expect(control).toBeFocused();await expect(page.locator('.planning-search>.result-browser .search-results > li').first()).toHaveAttribute('data-result-id',before!);
 await page.screenshot({path:test.info().outputPath('continued.png')});
 let releaseOld=()=>{},seenOld=()=>{};const oldHeld=new Promise<void>(r=>releaseOld=r),oldSeen=new Promise<void>(r=>seenOld=r);let holdOld=true;
 await page.route('**/api/v1/searches/*/updates?*',async route=>{const response=await route.fetch();if(holdOld){holdOld=false;seenOld();await oldHeld;}await route.fulfill({response});});await oldSeen;
 let lost=true;const commands:string[]=[];await page.route('**/api/v1/searches/*/pause',async route=>{commands.push(route.request().postData()!);const response=await route.fetch();if(lost){lost=false;await route.abort('failed');}else await route.fulfill({response});});
 await control.click();await page.getByRole('button',{name:'Retry connection',exact:true}).click();await expect(control).toHaveText('Continue collection',{timeout:10000});expect(commands).toHaveLength(2);expect(commands[0]).toBe(commands[1]);releaseOld();await page.unroute('**/api/v1/searches/*/updates?*');await expect(control).toHaveText('Continue collection');
 const continueCommands:string[]=[];await page.route('**/api/v1/searches/*/continue',async route=>{continueCommands.push(route.request().postData()!);const response=await route.fetch();if(continueCommands.length===1)await route.abort('failed');else await route.fulfill({response});});
 await control.click();await page.getByRole('button',{name:'Retry connection',exact:true}).click();await expect(control).toHaveText('Pause collection');await expect.poll(()=>continueCommands.length).toBe(2);expect(continueCommands[0]).toBe(continueCommands[1]);
 const cancelCommands:string[]=[];await page.route('**/api/v1/searches/*/cancel',async route=>{cancelCommands.push(route.request().postData()!);const response=await route.fetch();if(cancelCommands.length===1)await route.abort('failed');else await route.fulfill({response});});
 await page.getByRole('button',{name:'Cancel calculation',exact:true}).click();await page.getByRole('button',{name:'Retry connection',exact:true}).click();await expect.poll(()=>cancelCommands.length).toBe(2);expect(cancelCommands[0]).toBe(cancelCommands[1]);await expect(page.getByText('Calculation cancelled.',{exact:true})).toBeVisible({timeout:10000});await expect(partial).toBeVisible();await expect(partial).not.toContainText('until collection finishes');
 await page.screenshot({path:test.info().outputPath('cancelled.png')});
 await expect(control).toHaveCount(0);await page.locator('.planning-search>.result-browser').getByTestId('result-details').first().locator('summary').click();await page.getByTestId('adopt-result').first().focus();await page.keyboard.press('Enter');await expect(page.getByTestId('assessment')).toContainText('Construction complies');
});

test('lost accepted creation retries its capability and expired sessions require explicit calculation',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await selectCategory(page,{id:'isu-adult-2026-27-silver'});for(const kind of ['T','S','Lz'])await setEnabled(page,`${kind}`,false);for(const kind of ['F','Lo','A'])await setMaximum(page,`${kind}`,1);await setEnabled(page,'W',false);
 const bodies:string[]=[];let owner:{id:string;accessToken:string}|undefined;
 await page.route('**/api/v1/searches',async route=>{bodies.push(route.request().postData()!);const response=await route.fetch();owner=await response.json();if(bodies.length===1)await route.abort('failed');else await route.fulfill({response});});
 await navigate(page,'suggestions');await page.getByTestId('calculate').click();await page.getByRole('button',{name:'Retry connection',exact:true}).click();await expect.poll(()=>bodies.length).toBe(2);expect(bodies[0]).toBe(bodies[1]);await expect(page.getByTestId('search-maximum')).toBeVisible({timeout:30000});await expect(page.getByTestId('adopt-result').first()).toBeEnabled();const maximum=await page.getByTestId('search-maximum').textContent();const first=await page.locator('[data-result-id]').first().getAttribute('data-result-id');
 await page.request.delete(`/api/v1/searches/${owner!.id}`,{headers:{Authorization:`Bearer ${owner!.accessToken}`}});
 await expect(page.getByRole('alert')).toContainText('This session is unavailable.',{timeout:10000});
 await expect(page.getByRole('button',{name:'Retry connection',exact:true})).toHaveCount(0);for(const [locale,message] of [['de','Diese Sitzung ist nicht verfügbar.'],['ru','Сессия недоступна.'],['en','This session is unavailable.']]){await page.getByLabel('Language').selectOption(locale);await expect(page.getByRole('alert')).toContainText(message);}
 await expect(page.getByTestId('calculate')).toBeEnabled();expect(bodies).toHaveLength(2);await expect(page.getByTestId('search-maximum')).toHaveText(maximum!);await expect(page.locator('[data-result-id]').first()).toHaveAttribute('data-result-id',first!);await expect(page.getByTestId('adopt-result').first()).toBeEnabled();
});


test('proof disconnection reconnects the page-held identity without another calculation',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 for(const code of ['CCSp1','CLSp1','ChSq1']){await openPicker(page);await page.getByTestId('element-query').fill(code);await page.getByTestId(`add-${code}`).click();await page.getByTestId('close-element-picker').click();await expect(page.getByTestId('program-entry').last().locator('input')).toBeChecked();}
 for(const kind of ['T','S','Lz'])await setEnabled(page,`${kind}`,false);await setEnabled(page,'W',false);
 let creates=0;page.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/api/v1/searches'))creates++;});
 const reads:string[]=[];await page.route('**/api/v1/searches/*/updates?*',async route=>{reads.push(route.request().url());const response=await route.fetch();if(reads.length===1)await route.abort('failed');else await route.fulfill({response});});
 const accepted=page.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/api/v1/searches'));await navigate(page,'suggestions');await page.getByTestId('calculate').click();const owner=await(await accepted).json();await page.getByRole('button',{name:'Retry connection',exact:true}).click();await expect(page.getByTestId('search-maximum')).toContainText('10.30',{timeout:30000});expect(creates).toBe(1);expect(reads[0]).toBe(reads[1]);
 const ids=await page.locator('[data-result-id]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-result-id')));expect(new Set(ids).size).toBe(ids.length);
 await page.reload();await expect(page.getByTestId('calculate')).toBeEnabled();await expect(page.getByTestId('search-maximum')).toHaveCount(0);expect(creates).toBe(1);
 await expect.poll(async()=>{const response=await page.request.get(`/api/v1/searches/${owner.id}/updates`,{headers:{Authorization:`Bearer ${owner.accessToken}`}});return response.status();}).toBe(404);
});

test('called Waltz stays in the program with an Axel Off conflict until undo',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');await selectCategory(page,{id:'isu-adult-2026-27-silver'});
 const repertoire=await(await page.request.post('/api/v1/repertoire',{data:{requestId:'waltz-browser',revision:0,context:(await(await page.request.get('/api/v1/profiles')).json())[1].context,personalLimits:{}}})).json();
 const w=repertoire.elements.find((e:{form:string})=>e.form==='W');expect(w).toBeTruthy();
 await openPicker(page);await page.getByTestId('element-query').fill('W');await page.getByTestId(`add-${w.code}`).click();await page.getByTestId('close-element-picker').click();
 const conflict=page.waitForResponse(async r=>r.url().endsWith('/api/v1/program-assessments')&&r.request().method()==='POST'&&(await r.json()).personalConflicts?.some((f:{setting:string[]})=>f.setting?.includes('A')));
 await setEnabled(page,'A',false);const assessed=await(await conflict).json();expect(assessed.personalConflicts[0].setting).toEqual(['A']);
 await openPicker(page);await page.getByTestId('element-query').fill('W');await expect(page.getByTestId(`add-${w.code}`)).toHaveCount(0);await page.keyboard.press('Escape');
 const restored=page.waitForResponse(async r=>r.url().endsWith('/api/v1/program-assessments')&&r.request().method()==='POST'&&(await r.json()).personalConflicts?.length===0);
 await expect(page.getByTestId('program-entry')).toContainText('Conflicts with your limits');
 await openAbility(page);
 await page.getByTestId('undo').click();await restored;
 await expect(page.getByTestId('program-entry')).toHaveCount(1);
 await openPicker(page);await page.getByTestId('element-query').fill('W');await expect(page.getByTestId(`add-${w.code}`)).toBeVisible();
});

async function startSilverCollection(page:import('@playwright/test').Page){
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await selectCategory(page,{id:'isu-adult-2026-27-silver'});
 // Use the larger Silver repertoire from collecting_owner_recovery in the HTTP tests.
 // The smaller same-direction search can finish before the cancel request arrives.
 await openAbility(page);
 await page.getByTestId('ability-jump').click();
 await page.getByRole('switch',{name:/mixed rotation/}).check();
 for(const kind of ['T','S','Lz'])await setEnabled(page,kind,false);
 for(const kind of ['F','Lo','A'])await setMaximum(page,kind,1);
 await setEnabled(page,'W',false);
 await navigate(page,'suggestions');await page.getByTestId('calculate').click();
}

test('a late Silver collection update cannot restore obsolete suggestions',async({page})=>{
 test.setTimeout(60000);
 let starts=0;
 page.on('request',req=>{if(req.method()==='POST'&&req.url().endsWith('/searches'))starts++;});
 await startSilverCollection(page);
 const control=page.getByTestId('collection-control');
 await expect(control).toBeVisible({timeout:30000});
 const first=page.getByTestId('adopt-result').first();
 await expect(first).toBeEnabled();
 await expect(page.getByTestId('result-filter')).toBeVisible({timeout:30000});
 let hold!:()=>void;
 const wait=new Promise<void>(resolve=>hold=resolve);
 let captured!:()=>void;
 const delayed=new Promise<void>(resolve=>captured=resolve);
 await page.route('**/api/v1/searches/*/updates?*',async route=>{
  const response=await route.fetch();
  captured();
  await wait;
  await route.fulfill({response});
 },{times:1});
 await delayed;
 const count=await page.locator('.confirmed').innerText();
 await page.getByTestId('result-filter').fill('1');
 await page.getByLabel('Language').selectOption('de');
 await expect(first).toHaveText('Vorschlag 1 übernehmen');
 await page.getByLabel('Language').selectOption('en');
 await setEnabled(page,'F',false);
 await navigate(page,'suggestions');
 await expect(page.getByTestId('search-stale')).toBeVisible();
 const late=page.waitForResponse('**/api/v1/searches/*/updates?*');
 hold();
 await (await late).finished();
 await expect(control).toHaveCount(0);
 await expect(first).toBeDisabled();
 await expect(page.locator('.confirmed')).toHaveText(count.split(' · ')[0]!);
 await page.getByTestId('result-details').first().locator('summary').click();
 await expect(page.getByTestId('save-result-variant').first()).toBeDisabled();
 expect(starts).toBe(1);
});

test('cancel before proof does not start collection or publish a maximum',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await navigate(page,'suggestions');
 let release!:()=>void;
 const wait=new Promise<void>(resolve=>release=resolve);
 await page.route('**/api/v1/searches/identity',async route=>{
  const response=await route.fetch();
  await wait;
  await route.fulfill({response});
 });
 await page.getByTestId('calculate').press('Enter');
 await expect(page.getByText('Proving the maximum…')).toBeVisible();
 await expect(page.getByTestId('collection-control')).toHaveCount(0);
 const cancel=page.getByRole('button',{name:'Cancel calculation'});
 await expect(cancel).toBeVisible();
 await cancel.click();
 release();
 await expect(page.getByText('Calculation cancelled.')).toBeVisible();
 await expect(page.getByTestId('search-maximum')).toHaveCount(0);
 await expect(page.getByTestId('calculate')).toBeEnabled();
});

test('cancel a running Senior proof through the service before any result',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await selectCategory(page,'Senior Men');
 await navigate(page,'suggestions');
 const first=page.waitForResponse('**/api/v1/searches/*/updates?*');
 await page.getByTestId('calculate').click();
 const snapshot=await (await first).json();
 expect(snapshot).toMatchObject({phase:'proving',status:'running',maximumBaseHundredths:null,confirmedCount:0});
 await expect(page.getByText('Proving the maximum…')).toBeVisible();
 await expect(page.getByTestId('collection-control')).toHaveCount(0);
 await page.screenshot({path:test.info().outputPath('proof.png')});
 const receipt=page.waitForResponse('**/api/v1/searches/'+snapshot.id+'/cancel');
 await page.getByRole('button',{name:'Cancel calculation'}).press('Enter');
 const response=await receipt;
 expect(response.request().method()).toBe('POST');
 expect(response.request().postDataJSON().commandId).toBeTruthy();
 expect(response.status()).toBe(200);
 await expect(page.getByText('Calculation cancelled.')).toBeVisible({timeout:15000});
 await expect(page.getByTestId('search-maximum')).toHaveCount(0);
 await expect(page.getByTestId('adopt-result')).toHaveCount(0);
 await expect(page.getByTestId('calculate')).toBeEnabled();
});
