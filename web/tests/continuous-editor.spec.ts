import {checkText} from './control-bounds';
import {test, expect, type Page} from '@playwright/test';
import {openPlanner,renameProgram} from './picker';

async function addElements(page:Page,codes:string[]){
 await page.getByTestId('open-element-picker').click();
 for(const code of codes)await page.getByTestId('add-'+code).click();
 await page.getByTestId('close-element-picker').click();
}

test('continuous editor keeps the title and returns focus after Back and Rename',async({page},info)=>{
 await openPlanner(page);
 await page.setViewportSize({width:390,height:844});
 await expect(page.getByText('No elements yet')).toBeVisible();
 const menu=page.getByRole('button',{name:'Program menu'});
 await menu.press('Enter');
 await page.screenshot({path:info.outputPath('program-menu.png')});
 await page.goBack();
 await expect(menu).toBeFocused();
 await menu.press('Enter');
 await page.getByRole('button',{name:'Rename',exact:true}).press('Enter');
 const dialog=page.getByRole('dialog',{name:'Rename'});
 await expect(dialog.getByLabel('Program name')).toBeFocused();
 await dialog.getByLabel('Program name').fill('Winter');
 await dialog.getByRole('button',{name:'Cancel'}).click();
 await expect(menu).toBeFocused();
 const title=page.getByRole('heading',{level:1});
 await expect(title).toHaveText('New program');
 await page.setViewportSize({width:320,height:568});
 await expect(page.getByTestId('home')).toHaveAccessibleName('Program planner · Start page');
 await checkText(title);
 await renameProgram(page,'Winter'.repeat(16));
 await checkText(title);
 await page.setViewportSize({width:390,height:844});
 await checkText(title);
 const heading=(await title.boundingBox())!;
 for(const control of [page.getByTestId('undo'),page.getByTestId('redo'),menu]){
  const box=(await control.boundingBox())!;
  expect(heading.x+heading.width).toBeLessThanOrEqual(box.x);
  expect(Math.abs(box.y+box.height/2-heading.y-heading.height/2)).toBeLessThan(2);
 }
 await renameProgram(page,'Winter at the Lake · Free Skating');
 await title.click();
 await checkText(title);
 expect((await title.boundingBox())!.height).toBeGreaterThan(44);
 await page.mouse.move(1,1);
 await page.screenshot({path:info.outputPath('long-title.png')});
 await page.setViewportSize({width:320,height:568});
 await addElements(page,Array(8).fill('1T'));
 await page.getByTestId('program-entry').last().scrollIntoViewIfNeeded();
 await expect(page.getByTestId('undo')).toBeInViewport({ratio:1});
});

test('Bronze 2026/27 checks the selected spin level only',async({page},info)=>{
 await openPlanner(page);
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:info.outputPath('empty.png')});
 await addElements(page,['1Lz','SSp1','ChSq1']);
 const rows=page.getByTestId('program-entry');
 await expect(rows.locator('strong')).toHaveText(['0.60','1.60','3.50']);
 const status=page.getByTestId('assessment');
 await expect(status).toContainText('5.70');
 await rows.nth(1).locator('.entry-line').press('Enter');
 await expect(rows.nth(1).getByText('Level',{exact:true})).toBeVisible();
 await expect(page.getByTestId('edit-program')).toHaveCount(0);
 await page.screenshot({path:info.outputPath('spin.png')});
 await rows.nth(1).getByLabel('Level').selectOption({label:'SSpB'});
 await expect(rows.locator('code')).toHaveText(['1Lz','SSpB','ChSq1']);
 await expect(status).toContainText('5.40');
 await rows.last().locator('.entry-line').press('Enter');
 await expect(rows.locator('[aria-expanded=true]')).toHaveCount(1);
 await expect(rows.last().getByLabel('Level')).toHaveCount(0);
});

test('keyboard moves keep the same direction until the first or last row',async({page})=>{
 await openPlanner(page);
 await addElements(page,['1T','1S','1Lo']);
 const rows=page.getByTestId('program-entry');
 const toe=rows.filter({has:page.getByText('1T',{exact:true})});
 await toe.locator('.entry-line').press('Enter');
 const down=toe.getByRole('button',{name:'Move down'});
 const up=toe.getByRole('button',{name:'Move up'});
 await down.focus();
 for(const [index,focus] of [[1,down],[2,up],[1,up],[0,down]] as const){
  await page.keyboard.press('Enter');
  await expect(rows.nth(index).locator('code')).toHaveText('1T');
  await expect(focus).toBeFocused();
 }
});

test('moving one toe loop preserves its flag and undo restores the last removed row',async({page})=>{
 await openPlanner(page);
 const name=page.getByRole('heading',{level:1});
 await renameProgram(page,'Winter');
 const add=page.getByTestId('open-element-picker');
 await add.press('Enter');
 for(let i=0;i<2;i++)await page.getByTestId('add-1T').click();
 await page.getByTestId('close-element-picker').click();
 const rows=page.getByTestId('program-entry');
 const ids=()=>rows.evaluateAll(items=>items.map(item=>item.getAttribute('data-entry-id')));
 const [first,second]=await ids();
 expect(first).not.toEqual(second);
 await rows.first().locator('.entry-line').press('Enter');
 await rows.first().getByRole('checkbox').uncheck();
 await rows.first().getByRole('button',{name:'Move down'}).press('Enter');
 await expect(rows.last().getByRole('button',{name:'Move up'})).toBeFocused();
 expect(await ids()).toEqual([second,first]);
 await expect(rows.last().getByRole('checkbox')).not.toBeChecked();
 await rows.first().locator('.entry-line').press('Enter');
 await expect(rows.first().getByRole('checkbox')).toBeChecked();
 for(let i=0;i<2;i++)await rows.first().getByRole('button',{name:'Remove'}).press('Enter');
 await expect(add).toBeFocused();
 await expect(name).toHaveText('Winter');
 await expect(page.getByText('No elements yet')).toBeVisible();
 const undo=page.getByTestId('undo');
 await undo.press('Enter');
 await expect(undo).toBeFocused();
 await expect(rows.locator('code')).toHaveText('1T');
 expect(await ids()).toEqual([first]);
 await expect(name).toHaveText('Winter');
 await rows.first().locator('.entry-line').press('Enter');
 await expect(rows.first().getByRole('checkbox')).not.toBeChecked();
 await expect(page.getByTestId('assessment')).toContainText('0.40');
});

test('program menu copies the draft and starts a new program without losing the original',async({page})=>{
 await openPlanner(page);
 await renameProgram(page,'Winter');
 await addElements(page,['1T']);
 const menu=page.getByTestId('program-menu');
 await menu.click();
 await page.getByRole('button',{name:'Make a copy'}).click();
 const dialog=page.getByRole('dialog',{name:'Make a copy'});
 await expect(dialog.getByRole('textbox')).toHaveValue('Winter · Copy');
 await dialog.getByRole('textbox').press('Enter');
 await expect(page.getByRole('heading',{level:1})).toHaveText('Winter · Copy');
 await menu.click();
 await page.getByRole('button',{name:'New program'}).click();
 await page.getByRole('dialog',{name:'New program'}).getByRole('textbox').press('Enter');
 await expect(page.getByText('No elements yet')).toBeVisible();
 await page.getByTestId('panel-library').click();
 const rows=page.getByTestId('library-program');
 await expect(rows).toHaveCount(3);
 await expect(rows.filter({hasText:'Winter'}).filter({hasText:'1T'})).toHaveCount(2);
});

test('row requirement changes the search conditions',async({page})=>{
 await openPlanner(page);
 await addElements(page,['1T']);
 await page.locator('.entry-line').press('Enter');
 await expect(page.getByText('Which elements stay?',{exact:true})).toHaveCount(0);
 await page.getByLabel('Keep for suggestions').uncheck();
 await page.getByTestId('complete-program').click();
 await expect(page.locator('.requirements h2')).toHaveText('All entries can change');
});

test('program menu label is visible on hover and keyboard focus in all languages',async({page},info)=>{
 await openPlanner(page);
 for(const width of [320,390,568,1280]){
  await page.setViewportSize({width,height:width===568?320:568});
  for(const [locale,label] of [['de','Kürmenü'],['ru','Меню программы'],['en','Program menu']]){
   await page.getByLabel('Language').selectOption(locale);
   const button=page.getByRole('button',{name:label,exact:true});
   const tip=page.getByRole('tooltip',{name:label,exact:true});
   await button.hover();
   await expect(tip).toBeInViewport({ratio:1});
   if(width===390&&locale==='en')await page.screenshot({path:info.outputPath('menu-label.png')});
   await page.mouse.move(0,0);
   await page.getByTestId('open-element-picker').press('Shift+Tab');
   await expect(button).toBeFocused();
   await expect(tip).toBeInViewport({ratio:1});
  }
 }
});

test('Enter renames an active program without saving a changed draft as a version',async({page})=>{
 await openPlanner(page);
 const name=page.getByRole('heading',{level:1});
 await renameProgram(page,'Winter');
 await addElements(page,['1T']);
 await page.getByTestId('program-menu').click();
 await page.getByTestId('save-version').click();
 await expect(name).toHaveText('Winter');
 await addElements(page,['1S']);
 await renameProgram(page,'Summer');
 await page.reload();
 await page.getByTestId('panel-library').click();
 const program=page.getByTestId('library-program');
 await expect(program).toContainText('Summer');
 await expect(program.getByTestId('library-versions')).toHaveText('Versions (1)');
 await expect(program).toContainText('1T · 1S');
});

test('history stays visible and leaves the last row accessible on long programs',async({page},info)=>{
 await openPlanner(page);
 await addElements(page,Array(16).fill('1T'));
 const last=page.getByTestId('program-entry').last();
 await last.locator('.entry-line').click();
 await expect(page.getByTestId('assessment')).toContainText('Construction breaks');
 for(const [width,height] of [[1280,720],[320,568],[390,844],[568,320]]){
  await page.setViewportSize({width,height});
  const keep=last.getByRole('checkbox');
  await last.evaluate(el=>el.scrollIntoView({block:'start'}));
  await keep.press('Space');
  await expect(page.getByTestId('undo')).toBeInViewport({ratio:1});
  await expect(page.getByTestId('redo')).toBeInViewport({ratio:1});
  const bar=await page.locator('.workbar').boundingBox();
  const line=await last.locator('.entry-line').boundingBox();
  expect(line!.y).toBeGreaterThanOrEqual(bar!.y+bar!.height);
  if(width===320){
   await page.getByTestId('undo').hover();
   await expect(page.getByRole('tooltip',{name:'Undo'})).toBeInViewport({ratio:1});
   await page.screenshot({path:info.outputPath('editor-history.png')});
  }
  await keep.click({trial:true});
  await last.getByRole('button',{name:'Remove'}).click({trial:true});
  await expect(page.getByTestId('undo')).toBeInViewport({ratio:1});
 }
});

async function checkConfirmation(page:Page){
 const message=page.getByText('Version saved.',{exact:true});
 await expect(message).toBeInViewport({ratio:1});
 expect(await message.evaluate(el=>{
  const m=el.getBoundingClientRect();
  return [...document.querySelectorAll('button,input,select,summary')].filter(control=>{
   const b=control.getBoundingClientRect();
   return b.width && b.height && m.left<b.right && m.right>b.left && m.top<b.bottom && m.bottom>b.top;
  }).map(c=>c.textContent);
 })).toEqual([]);
}

test('saving from the sticky menu keeps the confirmation clear of controls',async({page},info)=>{
 await page.setViewportSize({width:320,height:568});
 await openPlanner(page);
 await renameProgram(page,'Winter');
 await addElements(page,Array(16).fill('1T'));
 await expect(page.getByTestId('assessment')).toContainText('Construction breaks');
 const last=page.getByTestId('program-entry').last();
 await last.evaluate(el=>el.scrollIntoView({block:'center'}));
 await expect(last).toBeInViewport({ratio:1});

 const menu=page.getByTestId('program-menu');
 await expect(menu).toBeInViewport({ratio:1});
 const button=(await menu.boundingBox())!;
 await page.mouse.click(button.x+button.width/2,button.y+button.height/2);
 await page.getByTestId('save-version').click();
 await expect(menu).toBeFocused();
 await expect(page.getByText('Version saved.',{exact:true})).toBeVisible();
 await page.screenshot({path:info.outputPath('save-scrolled.png')});
 await checkConfirmation(page);
 await expect(page.getByText('Version saved.',{exact:true})).toBeHidden();
 await expect(menu).toBeFocused();
 // With only findings in view, the confirmation can scroll into view above them.
 await page.getByTestId('undo').click();
 await expect(page.getByTestId('program-entry')).toHaveCount(15);
 await expect(page.getByTestId('assessment')).toContainText('Construction breaks');
 await page.getByTestId('assessment').evaluate(el=>el.scrollIntoView({block:'center'}));
 await menu.click();
 await page.getByTestId('save-version').click();
 await expect(menu).toBeFocused();
 await checkConfirmation(page);
});

test('Winter shows one title, credited points and ordered actions clear of confirmation',async({page},info)=>{
 await page.setViewportSize({width:320,height:568});
 await openPlanner(page);
 await expect(page.getByTestId('category')).toContainText('Adult Bronze');
 await renameProgram(page,'Winter');
 await addElements(page,['1Lz','SSp1','ChSq1']);
 const rows=page.getByTestId('program-entry');
 await expect(rows.locator('strong')).toHaveText(['0.60','1.60','3.50']);
 const total=page.getByTestId('assessment').locator('strong');
 await expect(total).toHaveText('5.70');
 const menu=page.getByTestId('program-menu');
 await menu.click();
 await page.getByTestId('save-version').click();
 const message=page.getByText('Version saved.',{exact:true});
 for(const [width,height] of [[320,568],[390,844]]){
  await page.setViewportSize({width,height});
  await expect(message).toBeInViewport({ratio:1});
  await page.screenshot({path:info.outputPath(`save-${width}.png`)});
  await checkConfirmation(page);
 }
 await expect(message).toBeHidden();
 // Return to the saved plan with both history actions available.
 await addElements(page,['1T']);
 await page.getByTestId('undo').click();
 await expect(page.getByTestId('redo')).toBeEnabled();
 await expect(rows.locator('code')).toHaveText(['1Lz','SSp1','ChSq1']);
 await page.setViewportSize({width:390,height:844});
 await page.getByLabel('Language').selectOption('de');
 await page.mouse.move(1,1);
 await expect(total).toHaveText('5,70');
 await expect(page.getByTestId('category')).toContainText('Adult Bronze');
 await page.screenshot({path:info.outputPath('winter.png'),animations:'disabled'});
 const summary=page.getByTestId('assessment').getByRole('status');
 await expect(summary).toHaveCSS('background-color','rgb(226, 245, 239)');
 await expect(summary).toContainText('Regelkonform');
 const digits=(await total.boundingBox())!,status=(await summary.getByText('Regelkonform').boundingBox())!;
 expect(digits.x+digits.width).toBeLessThan(status.x);
 expect(digits.height).toBeGreaterThan(status.height);
 expect(digits.height).toBeGreaterThan((await rows.first().locator('strong').boundingBox())!.height);
 await expect(rows.getByText('Lutz',{exact:true})).toBeVisible({timeout:500});
 await expect(rows.getByText('Sitzpirouette',{exact:true})).toBeVisible({timeout:500});
 const title=page.getByRole('heading',{level:1});
 await expect(title).toHaveText(['Winter']);
 await expect(page.getByRole('textbox')).toHaveCount(0);
 const add=page.getByTestId('open-element-picker');
 const search=page.getByTestId('complete-program');
 await expect(add).toHaveCSS('background-color','rgb(0, 105, 86)');
 await expect(add).toHaveCSS('color','rgb(255, 255, 255)');
 await expect(search).toHaveCSS('background-color','rgb(255, 255, 255)');
 await expect(page.getByText('Alle Elemente bleiben')).toHaveCount(0);
 await expect(page.getByText('Welche Elemente bleiben?')).toHaveCount(0);
 for(const locale of ['de','ru','en']){
  await page.getByLabel('Language').selectOption(locale);
  for(const [width,height] of [[390,844],[320,568],[844,390],[1280,800]]){
   await page.setViewportSize({width,height});
   await checkText(page.getByTestId('home'));
   await checkText(page.getByTestId('category'));
   const list=(await rows.first().boundingBox())!;
   const a=(await add.boundingBox())!,b=(await search.boundingBox())!;
   expect([a.width,b.width]).toEqual([list.width,list.width]);
   expect(b.y).toBeGreaterThan(a.y+a.height);
   const h=(await title.boundingBox())!;
   for(const control of [menu,page.getByTestId('undo'),page.getByTestId('redo')]){
    const box=(await control.boundingBox())!;
    expect(Math.abs(box.y+box.height/2-h.y-h.height/2)).toBeLessThan(2);
    expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44);
   }
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
 }
 await menu.click();
 await page.getByRole('button',{name:'Rename',exact:true}).click();
 await page.getByRole('dialog').getByRole('textbox').fill('Summer');
 await page.keyboard.press('Escape');
 await expect(title).toHaveText('Winter');
 await page.getByTestId('panel-library').click();
 await expect(page.getByTestId('library-versions')).toHaveText('Versions (1)');
});
