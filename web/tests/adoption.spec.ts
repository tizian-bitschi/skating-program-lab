import {renameProgram} from './picker';
import {selectCategory} from './category';
import {add,openPlanner} from './picker';
import {checkSearchBounds} from './search-fixture';
import {navigate} from './picker';
import {editProgram} from './picker';
import { entryAction } from './picker';
import {test,expect,type Page} from '@playwright/test';
import {setEnabled,configureSilver} from './picker';

async function showResult(page:Page,index=0){
 const details=page.getByTestId('result-details').nth(index);
 await details.waitFor({timeout:30000});
 if(await details.getAttribute('open')===null)await details.locator(':scope > summary').click();
}
async function silver(page:Page){
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await configureSilver(page);
}

test.describe('Outdated programs',()=>{
 test.use({hasTouch:true,viewport:{width:360,height:800}});
test('releasing and adding requirements invalidates adoption and submits the new occurrences',async({page})=>{
 test.setTimeout(90000);await silver(page);await entryAction(page,'specify-elements').click();
 await add(page,'1Lo');await add(page,'1Lo');
 const original=await program(page);let creates=0;
 page.on('request',request=>{if(new URL(request.url()).pathname==='/api/v1/searches'&&request.method()==='POST')creates++;});
 await entryAction(page,'complete-program').click();
 await page.getByTestId('calculate').click();await expect(page.getByTestId('adopt-result').first()).toBeEnabled({timeout:30000});
 await showResult(page);await page.getByTestId('adopt-result').first().click();
 await page.locator(`[data-entry-id="${original[0]!.id}"] .entry-line`).click();await page.locator(`[data-entry-id="${original[0]!.id}"]`).getByRole('checkbox').uncheck();
 await expect(page.getByTestId('undo-adoption')).toHaveCount(0);
 await expect(page.getByTestId('adoption-feedback')).toContainText('no longer available');
 await add(page,'1T');const changed=await program(page),required=changed.filter(e=>e.required);
 await navigate(page,'suggestions');await expect(page.getByTestId('search-stale')).toBeVisible();
 await expect(page.getByRole('checkbox',{name:'Compare my program'})).toBeDisabled();
 for(const button of await page.getByTestId('adopt-result').all())await expect(button).toBeDisabled();
 const stale=page.getByTestId('adopt-result').first();
 await stale.evaluate(el=>el.scrollIntoView({block:'center'}));
 await stale.focus();
 await expect(stale).not.toBeFocused();
 await page.keyboard.press('Enter');
 const box=(await stale.boundingBox())!;
 await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
 await expect(page.getByTestId('search-stale')).toBeVisible();
 expect(await program(page)).toEqual(changed);
 expect(creates).toBe(1);
 const submitted=page.waitForRequest(request=>new URL(request.url()).pathname==='/api/v1/searches'&&request.method()==='POST');
 await page.getByTestId('calculate').click();const input=(await submitted).postDataJSON();
 expect(input.requiredElements).toEqual(required.map(e=>({id:e.id,elementKey:expect.stringContaining(`:${e.code}:`)})));
 await expect(page.getByTestId('adopt-result').first()).toBeEnabled({timeout:30000});await showResult(page);await page.getByTestId('adopt-result').first().click();
 const adopted=await program(page);for(const occurrence of required)expect(adopted).toContainEqual(occurrence);
 expect(adopted.some(e=>e.id===original[0]!.id)).toBe(false);
 await page.getByTestId('undo-adoption').click();expect(await program(page)).toEqual(changed);expect(creates).toBe(2);
});

});

for(const edit of ['remove','reorder','ability','category','exclusion','rotation'] as const){
 test(`adoption undo cannot overwrite a later ${edit} edit`,async({page})=>{
  test.setTimeout(60000);await silver(page);await navigate(page,'suggestions');await page.getByTestId('calculate').click();
  await expect(page.getByTestId('adopt-result').first()).toBeEnabled({timeout:30000});await showResult(page);await page.getByTestId('adopt-result').first().click();
  await expect(page.getByTestId('undo-adoption')).toBeVisible();
  const first=page.getByTestId('program-entry').first(),id=await first.getAttribute('data-entry-id');
  if(edit==='remove'||edit==='reorder')await editProgram(page);
  if(edit==='remove')await first.getByRole('button',{name:'Remove · 1 · '+await first.locator('code').innerText(),exact:true}).click();
  if(edit==='reorder')await first.getByRole('button',{name:'Move down'}).click();
  if(edit==='ability')await setEnabled(page,'A',false);
  if(edit==='category')await selectCategory(page,'Adult Bronze');
  if(edit==='rotation'){await navigate(page,'ability');await page.getByTestId('ability-jump').click();await page.getByRole('switch',{name:/mixed rotation/}).check();}
  if(edit==='exclusion'){await navigate(page,'exclusions');
   const manager=page.getByTestId('connection-exclusions');await manager.getByText('Add exclusion',{exact:true}).click();
   await manager.getByRole('button',{name:'Next part: 1Lz',exact:true}).click();await manager.getByRole('button',{name:'Next part: 1Lo',exact:true}).click();
   await manager.getByRole('button',{name:'Exclude connection 1Lz+1Lo',exact:true}).click();
  }
  await expect(page.getByTestId('undo-adoption')).toHaveCount(0);await expect(page.getByTestId('adoption-feedback')).toContainText('no longer available');
  if(edit==='remove')await expect(page.locator(`[data-entry-id="${id}"]`)).toHaveCount(0);
  if(edit==='reorder')expect((await program(page))[1]!.id).toBe(id);
 });
}

test.describe('localized phone touch and keyboard adoption',()=>{
 test.use({hasTouch:true});
 for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]] as const)
 for(const [locale,adopt,undo,restored,assessed] of [
  ['en','Adopt suggestion 1','Undo adoption','Previous program restored.','Construction complies'],
  ['de','Vorschlag 1 übernehmen','Übernahme rückgängig machen','Vorherige Kür wiederhergestellt.','Regelkonform'],
  ['ru','Принять вариант 1','Отменить принятие','Предыдущая программа восстановлена.','Построение соответствует']
 ]){
  test(`${locale} labels, touch targets and keyboard focus at ${width}px`,async({page},info)=>{
   test.setTimeout(60000);await page.setViewportSize({width,height});await silver(page);await page.getByLabel('Language').selectOption(locale!);
   await navigate(page,'suggestions');await page.getByTestId('calculate').tap();const action=page.getByTestId('adopt-result').first();
   await expect(action).toBeEnabled({timeout:30000});await expect(action).toBeVisible();await expect(action).toHaveText(adopt!);await expect(action).toHaveAccessibleName(adopt!);
   const details=page.getByTestId('result-details').first();
   const summary=details.locator('summary');
   const bounds=(await summary.boundingBox())!;
   await summary.tap({position:{x:bounds.width-14,y:bounds.height/2}});
   await expect(details).toHaveJSProperty('open',true);
   await expect(page.getByTestId('program-entry')).toHaveCount(0);
   await summary.tap();
   await expect(details).toHaveJSProperty('open',false);
   const box=(await action.boundingBox())!;expect(box.height).toBeGreaterThanOrEqual(44);expect(box.width).toBeGreaterThanOrEqual(44);
   await action.tap();const restore=page.getByRole('button',{name:undo!,exact:true});await expect(restore).toBeVisible();
   await expect(page.getByTestId('assessment')).toContainText(assessed!);
   await expect(page.getByTestId('adoption-feedback').locator('small')).toHaveText(await page.getByTestId('workspace-storage').innerText());
   // Tab from the focused panel heading reaches the undo action.
   await page.keyboard.press('Tab');await expect(restore).toBeFocused();await expect(restore).toHaveCSS('outline-style','solid');
   await page.screenshot({path:info.outputPath(`undo-${locale}.png`)});
   const adopted=await program(page);
   await page.keyboard.press('Enter');await expect(page.getByTestId('program-entry')).toHaveCount(0);
   await expect(page.getByTestId('adoption-feedback')).toHaveText(restored!);await expect(page.getByTestId('open-element-picker')).toBeFocused();
   await expect(page.getByTestId('redo')).toBeEnabled();
   if(locale==='en'&&width===390)await page.screenshot({path:info.outputPath('empty-redo.png')});
   await page.getByTestId('redo').tap();
   await expect(page.getByTestId('assessment')).toContainText(assessed!);
   expect(await program(page)).toEqual(adopted);
   await page.goBack();
   await expect(action).toBeVisible();
  });
 }
});
async function program(page:Page){
 return page.getByTestId('program-entry').evaluateAll(nodes=>nodes.map(node=>({id:node.getAttribute('data-entry-id'),code:node.querySelector('code')!.textContent,required:node.querySelector<HTMLInputElement>('input')!.checked})));
}

for(const width of [1280,390,320]){
 test(`adopt A then B and undo preserves duplicate required occurrences at ${width}px`,async({page},info)=>{
  test.setTimeout(90000);await page.setViewportSize({width,height:width===1280?800:844});await silver(page);
  await entryAction(page,'specify-elements').click();
  await add(page,'1Lo');await add(page,'1Lo');await add(page,'1T');
  await editProgram(page,-1);await page.getByTestId('program-entry').last().getByRole('checkbox').uncheck();
  const original=await program(page),required=original.slice(0,2);
  await expect(page.getByTestId('assessment')).toContainText('Incomplete');
  await page.screenshot({path:info.outputPath('original.png')});
  await entryAction(page,'complete-program').click();
  await page.getByTestId('calculate').click();
  await expect(page.getByTestId('adopt-result').nth(1)).toBeEnabled({timeout:30000});
  await page.getByTestId('adopt-result').first().focus();await page.keyboard.press('Enter');
  const a=await program(page);for(const occurrence of required)expect(a).toContainEqual(occurrence);
  expect(a.filter(e=>e.required)).toEqual(required);expect(a).not.toContainEqual(original[2]);
  await expect(page.getByTestId('assessment')).toContainText('Construction complies');
  await page.getByTestId('undo-adoption').click();
  expect(await program(page)).toEqual(original);await expect(page.getByTestId('assessment')).toContainText('Incomplete');
  await navigate(page,'suggestions');await showResult(page);await page.getByTestId('adopt-result').first().click();
  const restoredA=await program(page);
  await navigate(page,'suggestions');
  await showResult(page,1);await expect(page.getByTestId('adopt-result').nth(1)).toHaveAccessibleDescription(/Replaces interchangeable entries/);
  await page.getByTestId('adopt-result').nth(1).scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('suggestions.png')});
  await page.getByTestId('adopt-result').nth(1).click();
  const b=await program(page);for(const occurrence of required)expect(b).toContainEqual(occurrence);
  await expect(page.getByTestId('assessment')).toContainText('Construction complies');
  expect(b.filter(e=>e.required)).toEqual(required);expect(b.length).toBe(restoredA.length);
  expect(b.map(e=>e.code)).not.toEqual(restoredA.map(e=>e.code));
  const undo=page.getByTestId('undo-adoption');await expect(undo).toBeVisible();await undo.focus();
  await expect(undo).toBeFocused();const box=(await undo.boundingBox())!;expect(box.height).toBeGreaterThanOrEqual(44);expect(box.width).toBeGreaterThanOrEqual(44);
  if(width<1100)expect(box.y+box.height).toBeLessThan((await page.getByRole('navigation').boundingBox())!.y);
  await page.screenshot({path:info.outputPath('adopted.png')});
  await page.keyboard.press('Enter');expect(await program(page)).toEqual(restoredA);
  await expect(page.getByTestId('assessment')).toContainText('Construction complies');
  await expect(page.getByTestId('adoption-feedback')).toContainText('Previous program restored');
  await page.screenshot({path:info.outputPath('restored.png')});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });
}

test.describe('Bronze summary adoption',()=>{
 test.use({hasTouch:true,viewport:{width:360,height:800}});
 test('undo and reload recover two required toe loops and one optional toe loop',async({page})=>{
  test.setTimeout(60000);
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  await selectCategory(page,'Adult Bronze');
  for(let i=0;i<3;i++)await add(page,'1T');
  await editProgram(page,-1);
  await page.getByTestId('program-entry').last().getByRole('checkbox').uncheck();
  const draft=await program(page);
  expect(draft.map(e=>e.required)).toEqual([true,true,false]);
  const credits=page.getByTestId('program-entry').locator('.entry-line strong');
  const draftValues=['0.40','0.40','0.00'];
  await expect(credits).toHaveText(draftValues);
  const search=page.waitForRequest(r=>r.url().endsWith('/api/v1/searches')&&r.method()==='POST');
  await entryAction(page,'complete-program').click();
  await page.getByTestId('calculate').click();
  expect((await search).postDataJSON().requiredElements.map((e:{id:string})=>e.id)).toEqual(draft.slice(0,2).map(e=>e.id));
  const adopt=page.getByRole('button',{name:'Adopt suggestion 1',exact:true});
  await expect(adopt).toBeVisible({timeout:30000});
  await adopt.tap();
  await expect(page.getByTestId('assessment')).toContainText('Construction complies');
  const adopted=await program(page);
  expect(adopted.filter(e=>e.required)).toEqual(draft.slice(0,2));
  expect(adopted.some(e=>!e.required)).toBe(true);
  expect(adopted.map(e=>e.id)).not.toContain(draft[2]!.id);
  // Bronze 2026/27. The two solo toe loops leave two jump slots and one combination.
  const values:Record<string,string>={'1T':'0.40','1Lz':'0.60','1Lz+1Lo':'1.10','CCSp1':'2.40','CLSp1':'2.40','ChSq1':'3.50'};
  const adoptedValues=adopted.map(e=>values[e.code!]!);
  await expect(credits).toHaveText(adoptedValues);
  await expect(page.getByTestId('assessment').locator('strong').first()).toHaveText('10.80');
  await page.getByRole('button',{name:'Undo adoption',exact:true}).tap();
  for(const undo of ['button','keyboard']){
   await expect(credits).toHaveText(draftValues);
   expect(await program(page)).toEqual(draft);
   if(undo==='button')await page.getByTestId('redo').tap();
   else await page.keyboard.press('Control+y');
   await expect(credits).toHaveText(adoptedValues);
   expect(await program(page)).toEqual(adopted);
   if(undo==='button')await page.getByTestId('undo').tap();
   else await page.keyboard.press('Control+z');
  }
  await expect(credits).toHaveText(draftValues);
  expect(await program(page)).toEqual(draft);
  await page.getByTestId('undo').tap();
  expect(await program(page)).toEqual(draft.map(row=>({...row,required:true})));
  await page.getByTestId('redo').tap();
  await editProgram(page,-1);
  const last=page.getByTestId('program-entry').last().getByRole('checkbox');
  await last.check();
  await expect(page.getByTestId('redo')).toBeDisabled();
  await last.uncheck();
  await expect(page.getByTestId('assessment')).toContainText('Construction breaks');
  expect(await program(page)).toEqual(draft);
  await page.reload();
  await expect(page.getByTestId('assessment')).toContainText('Construction breaks');
  expect(await program(page)).toEqual(draft);
 });
});

// #197, US 14–16: three draft occurrences minus one released occurrence leaves
// exactly the first two IDs. Equal codes do not make the IDs interchangeable.
for(const reorder of [false,true]){
 test(`release one Bronze toe loop in Suggestions (reordered: ${reorder})`,async({page})=>{
  test.setTimeout(90000);
  await openPlanner(page);await page.getByLabel('Language').selectOption('en');
  const searches:string[][]=[];
  page.on('request',request=>{
   if(new URL(request.url()).pathname==='/api/v1/searches'&&request.method()==='POST')
    searches.push(request.postDataJSON().requiredElements.map((entry:{id:string})=>entry.id));
  });
  for(let i=0;i<3;i++)await add(page,'1T');
  if(reorder){
   await editProgram(page,-1);
   await page.getByTestId('program-entry').last().getByRole('button',{name:'Move up'}).click();
  }
  const original=await program(page);
  const released=original.map((entry,index)=>({...entry,required:index<2}));
  await navigate(page,'suggestions');
  const release=page.getByRole('checkbox',{name:'Keep for suggestions · 3 · 1T',exact:true});
  await expect(release).toBeVisible();
  await release.click();
  expect(await program(page)).toEqual(released);
  await page.getByRole('checkbox',{name:'Keep for suggestions · 3 · 1T',exact:true}).click();
  expect(await program(page)).toEqual(original);
  await release.click();
  expect(searches).toEqual([]);
  await page.getByTestId('calculate').click();
  await showResult(page);
  expect(searches).toEqual([original.slice(0,2).map(e=>e.id)]);
  await page.getByTestId('adopt-result').first().click();
  expect((await program(page)).filter(e=>e.required)).toEqual(original.slice(0,2));
  await page.getByTestId('undo-adoption').click();
  expect(await program(page)).toEqual(released);
  await navigate(page,'suggestions');
  await page.getByTestId('search-settings').click();
  await page.getByRole('checkbox',{name:'Keep for suggestions · 1 · 1T'}).click();
  await page.getByTestId('show-results').click();
  await expect(page.getByTestId('search-stale')).toBeVisible();
  await expect(page.getByTestId('adopt-result').first()).toBeDisabled();
  await page.getByTestId('search-settings').click();
  await page.getByRole('checkbox',{name:'Keep for suggestions · 1 · 1T'}).click();
  expect(searches).toHaveLength(1);
  await page.reload();
  await expect(page.getByTestId('program-entry')).toHaveCount(3);
  expect(await program(page)).toEqual(released);
 });
}

test.describe('Suggestion requirements',()=>{
 test.use({hasTouch:true});
 for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]] as const)
 for(const [locale,jump,keep,excess,calculate] of [
  ['de','Toeloop','Für Vorschläge behalten','Überzähliger Sprung','Vorschläge berechnen'],
  ['ru','Тулуп','Оставить в вариантах','Лишний прыжок','Рассчитать варианты'],
  ['en','Toe loop','Keep for suggestions','Extra jump','Calculate suggestions']
 ] as const){
  test(`release keeps the draft assessment at ${width}px in ${locale}`,async({page},info)=>{
   await page.setViewportSize({width,height});
   await openPlanner(page);await page.getByLabel('Language').selectOption(locale);
   for(let i=0;i<3;i++)await add(page,'1T');
   const assessment=page.getByTestId('assessment');
   await expect(assessment.locator('strong')).toBeVisible();
   const before=await assessment.textContent();
   await navigate(page,'suggestions');
   const list=page.getByRole('region',{name:keep,exact:true});
   const box=list.getByRole('checkbox',{name:keep+' · 3 · 1T'});
   const row=list.getByRole('listitem').last().locator('label');
   await expect(page.getByTestId('calculate')).toBeDisabled();
   await expect(list.getByRole('button')).toHaveCount(2);
   await expect(row).toContainText(excess);
   await expect(page.getByTestId('calculate')).toHaveText(calculate);
   await expect(page.locator('.planning-search [role=alert]')).toContainText('3 · 1T');
   await expect(page.locator('.planning-search [role=alert]')).toContainText('1, 2, 3');
   const target=await checkSearchBounds(row,width,height);
   expect(Math.min(target.width,target.height)).toBeGreaterThanOrEqual(44);
   await page.screenshot({path:info.outputPath('conflict.png')});
   await expect(list.getByRole('listitem').last()).toContainText(jump);
   await expect(box).toBeChecked();
   await row.locator('span').tap();
   await expect(box).not.toBeChecked();
   expect(await assessment.textContent()).toBe(before);
   const restore=row;
   await restore.scrollIntoViewIfNeeded();
   const bounds=(await restore.boundingBox())!;
   expect(bounds.height).toBeGreaterThanOrEqual(44);
   expect(bounds.x).toBeGreaterThanOrEqual(0);
   expect(bounds.x+bounds.width).toBeLessThanOrEqual(width);
   await page.mouse.move(0,0);
   await expect(page.getByTestId('calculate')).toBeEnabled();
   await page.screenshot({path:info.outputPath('requirements.png')});
   await box.press('Space');
   await expect(box).toBeChecked();
  });
 }
});

// The Adult announcement (pp. 9–11) and Handbook (pp. 28–30) count a called
// Waltz as 1A. Rule 612 also counts all Axel rotations together.
for(const [category,codes] of [
 ['Adult Silver',['1A','1A','W']],
 ['Adult Silver',['W','1A','1A']],
 ['Adult Masters',['1A','1A','W(1A<<)']]
] as const){
 test(`called Waltz shares the Axel repetition in ${category} for ${codes}`,async({page})=>{
  await openPlanner(page);await page.getByLabel('Language').selectOption('en');
  await selectCategory(page,category);
  const response=page.waitForResponse(r=>r.url().endsWith('program-assessments')&&r.request().postDataJSON().entries.length===3);
  for(const code of codes)await add(page,code);
  const assessment=await (await response).json();
  expect(assessment.elements.map((e:{parts:{code:string}[]})=>e.parts[0].code)).toEqual(codes);
  expect(assessment.categoryFindings.some((f:{ruleId:string})=>f.ruleId.endsWith('jump-repetition'))).toBe(true);
  const result=page.getByTestId('assessment');
  await expect(result).toContainText('Axel (1A): 3 jumps, maximum 2. Replace 1.');
  await expect(result).toContainText('Rows 1, 2, 3');
  await expect(page.getByTestId('program-entry').getByText('Extra jump: maximum 2 × 1A')).toHaveCount(1);
  await navigate(page,'suggestions');
  await expect(page.getByRole('alert')).toContainText('Extra jump · 3 · 1A');
  await expect(page.getByRole('alert')).toContainText('1, 2, 3');
  const index=codes.findIndex(code=>code.startsWith('W'));
  await page.getByRole('checkbox',{name:'Keep for suggestions · '+(index+1)+' · '+codes[index]}).click();
  await expect(page.getByTestId('calculate')).toBeEnabled();
  expect((await program(page)).map(e=>e.code)).toEqual(codes);
 });
}

test('Bronze ignores standalone Waltz jumps for repetitions',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 const response=page.waitForResponse(r=>r.url().endsWith('program-assessments')&&r.request().postDataJSON().entries.length===3);
 for(let i=0;i<3;i++)await add(page,'W');
 const assessment=await (await response).json();
 expect(assessment.totalHundredths).toBe(0);
 expect(assessment.categoryFindings.filter((f:{ruleId:string})=>f.ruleId.endsWith('repetition'))).toEqual([]);
 await navigate(page,'suggestions');
 await expect(page.getByTestId('calculate')).toBeEnabled();
 await expect(page.getByRole('alert')).toHaveCount(0);
});

test('called Waltz shares the Axel kind across rotations',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await selectCategory(page,'Senior Women');
 for(const code of ['W(1A<<)','1A','2A','3A'])await add(page,code);
 const result=page.getByTestId('assessment');
 await expect(result).toContainText('Axel (all jump classes): 4 jumps, maximum 3. Replace 1.');
 await expect(result).toContainText('Rows 1, 2, 3, 4');
});

test('retry a failed subset check with a completed search',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 for(const code of ['1T','1S'])await add(page,code);
 await navigate(page,'suggestions');
 await page.getByRole('checkbox',{name:'Keep for suggestions · 2 · 1S'}).click();
 await page.getByTestId('calculate').click();
 await expect(page.getByText('All highest-value variants found.')).toBeVisible();
 await navigate(page,'program');
 await page.route('**/api/v1/program-assessments',route=>route.abort(),{times:1});
 await navigate(page,'suggestions');
 await page.getByTestId('search-settings').click();
 const retry=page.getByRole('button',{name:'Retry check'});
 await expect(retry).toBeVisible();
 await retry.click();
 await expect(retry).toHaveCount(0);
 await expect(page.getByTestId('calculate')).toBeEnabled();
 await expect(page.getByTestId('adopt-result').first()).toBeEnabled();
});

test('Senior singles do not trigger the Adult repetition check',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await selectCategory(page,'Senior Women');
 for(let i=0;i<3;i++)await add(page,'1T');
 await expect(page.getByTestId('assessment').locator('strong')).toBeVisible();
 await navigate(page,'suggestions');
 await expect(page.getByTestId('calculate')).toBeEnabled();
 await expect(page.locator('.planning-search [role=alert]')).toHaveCount(0);
});

test('the required subset counts three toe loops without the optional Lutz',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 for(const code of ['1T','1Lz','1T','1T'])await add(page,code);
 await editProgram(page,1);
 await page.getByTestId('program-entry').nth(1).getByRole('checkbox').uncheck();
 await navigate(page,'suggestions');
 await expect(page.getByRole('alert')).toContainText('1, 3, 4');
 await expect(page.locator('.requirements').getByRole('listitem').filter({hasText:'Extra jump'})).toContainText('4 · Toe loop');
 await page.getByRole('checkbox',{name:'Keep for suggestions · 4 · 1T'}).click();
 await expect(page.getByTestId('calculate')).toBeEnabled();
 expect((await program(page)).map(e=>e.required)).toEqual([true,false,true,false]);
});

test('a late subset check cannot clear a restored conflict',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 for(let i=0;i<3;i++)await add(page,'1T');
 await expect(page.getByTestId('assessment')).toContainText('3 jumps, maximum 2');
 await navigate(page,'suggestions');
 let resume!:()=>void;
 const wait=new Promise<void>(resolve=>resume=resolve);
 await page.route('**/api/v1/program-assessments',async route=>{
  const response=await route.fetch();
  await wait;
  await route.fulfill({response});
 },{times:1});
 const received=page.waitForResponse('**/api/v1/program-assessments');
 await page.getByRole('checkbox',{name:'Keep for suggestions · 1 · 1T'}).click();
 await expect(page.getByText('Checking required elements…')).toBeVisible();
 await page.getByRole('checkbox',{name:'Keep for suggestions · 1 · 1T'}).click();
 resume();await received;
 await expect(page.getByRole('alert')).toContainText('1, 2, 3');
 await expect(page.getByTestId('calculate')).toBeDisabled();
});

test('retry a failed subset check or start normal service validation',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 for(let i=0;i<3;i++)await add(page,'1T');
 await expect(page.getByTestId('assessment')).toContainText('3 jumps, maximum 2');
 await navigate(page,'suggestions');
 await page.route('**/api/v1/program-assessments',route=>route.abort(),{times:2});
 await page.getByRole('checkbox',{name:'Keep for suggestions · 1 · 1T'}).click();
 const retry=page.getByRole('button',{name:'Retry check'});
 const second=page.waitForEvent('requestfailed');
 await retry.click();await second;await expect(retry).toBeVisible();
 await page.getByTestId('calculate').click();
 await expect(page.getByTestId('adopt-result').first()).toBeEnabled({timeout:15000});
});

test('adopting an identical complete program requests a fresh assessment',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 const adopt=async()=>{
  await showResult(page);
  await page.getByTestId('adopt-result').first().click();
  await expect(page.getByTestId('assessment')).toContainText('Construction complies');
 };
 await adopt();
 for(const [index,row] of (await page.getByTestId('program-entry').all()).entries()){
  await editProgram(page,index);
  await row.getByRole('checkbox').check();
 }
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 await expect(page.getByTestId('adopt-result').first()).toBeEnabled();
 await adopt();
 const complete=await program(page);
 expect(complete.every(e=>e.required)).toBe(true);
 await navigate(page,'suggestions');
 const fresh=page.waitForRequest(request=>request.url().endsWith('/api/v1/program-assessments')
  &&request.postDataJSON().submission==='complete',{timeout:5000});
 await Promise.all([fresh,adopt()]);
 expect(await program(page)).toEqual(complete);
 await page.getByTestId('undo-adoption').click();
 expect(await program(page)).toEqual(complete);
 await expect(page.getByTestId('redo')).toBeEnabled();
});

test('optional suggestions keep one checkbox after release and reload',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 await showResult(page);
 await page.getByTestId('adopt-result').first().click();
 await navigate(page,'suggestions');
 await page.getByTestId('search-settings').click();
 const undo=page.getByRole('button',{name:/^Undo release/});
 const box=page.getByRole('checkbox',{name:/^Keep for suggestions · 1 ·/});
 await expect(box).not.toBeChecked();
 await expect(undo).toHaveCount(0);
 await box.check();
 await box.uncheck();
 await expect(undo).toHaveCount(0);
 await page.reload();
 await navigate(page,'suggestions');
 await expect(box).not.toBeChecked();
 await expect(undo).toHaveCount(0);
});

test('adoption keeps the two required Bronze entries and checks the result',async({page},info)=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 for(const code of ['1Lz','SSp1'])await add(page,code);
 await renameProgram(page,'Winter');
 await page.getByTestId('program-menu').click();
 await page.getByTestId('save-version').click();
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 await showResult(page);
 await page.getByTestId('adopt-result').first().click();
 await expect(page.getByTestId('assessment')).toContainText('Construction complies');
 const kept=page.getByTestId('program-entry').filter({has:page.locator('input:checked')});
 expect((await kept.locator('code').allTextContents()).sort()).toEqual(['1Lz','SSp1']);
 await expect(page.getByTestId('workspace-storage')).toContainText('Changed since the last version');
 await page.mouse.move(0,0);
 for(const [width,height,file] of [[1440,1000,'adoption.png'],[390,1080,'phone-adoption.png']] as const){
  await page.setViewportSize({width,height});
  await page.screenshot({path:info.outputPath(file),fullPage:true});
  const connections=page.getByTestId('program-entry').locator('code').filter({hasText:'+'});
  expect(await connections.count()).toBeGreaterThan(0);
  for(const code of await connections.all()){
   const split=await code.evaluate(el=>{
    const range=document.createRange();
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    const broken:string[]=[];
    while(walker.nextNode()){
     const text=walker.currentNode;
     for(const part of text.textContent!.matchAll(/[^+]+/g)){
      range.setStart(text,part.index!);
      range.setEnd(text,part.index!+part[0].length);
      if(range.getClientRects().length>1)broken.push(part[0]);
     }
    }
    return broken;
   });
   expect(split).toEqual([]);
  }
 }
});
