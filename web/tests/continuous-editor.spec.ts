import {test, expect, type Page} from '@playwright/test';
import {openPlanner} from './picker';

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
 await expect(page.locator('.work-title input')).toHaveValue('');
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
 const name=page.getByRole('textbox',{name:'Program name'});
 await name.fill('Winter');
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
 await expect(name).toHaveValue('Winter');
 await expect(page.getByText('No elements yet')).toBeVisible();
 const undo=page.getByTestId('undo');
 await undo.press('Enter');
 await expect(undo).toBeFocused();
 await expect(rows.locator('code')).toHaveText('1T');
 expect(await ids()).toEqual([first]);
 await expect(name).toHaveValue('Winter');
 await rows.first().locator('.entry-line').press('Enter');
 await expect(rows.first().getByRole('checkbox')).not.toBeChecked();
 await expect(page.getByTestId('assessment')).toContainText('0.40');
});

test('program menu copies the draft and starts a new program without losing the original',async({page})=>{
 await openPlanner(page);
 await page.getByRole('textbox',{name:'Program name'}).fill('Winter');
 await addElements(page,['1T']);
 const menu=page.getByTestId('program-menu');
 await menu.click();
 await page.getByRole('button',{name:'Make a copy'}).click();
 const dialog=page.getByRole('dialog',{name:'Make a copy'});
 await expect(dialog.getByRole('textbox')).toHaveValue('Winter · Copy');
 await dialog.getByRole('textbox').press('Enter');
 await expect(page.getByRole('textbox',{name:'Program name'})).toHaveAttribute('placeholder','Winter · Copy');
 await menu.click();
 await page.getByRole('button',{name:'New program'}).click();
 await page.getByRole('dialog',{name:'New program'}).getByRole('textbox').press('Enter');
 await expect(page.getByText('No elements yet')).toBeVisible();
 await page.getByTestId('panel-library').click();
 const rows=page.getByTestId('library-program');
 await expect(rows).toHaveCount(3);
 await expect(rows.filter({hasText:'Winter'}).filter({hasText:'1T'})).toHaveCount(2);
});

test('row help and required summary stay accessible together',async({page})=>{
 await openPlanner(page);
 await addElements(page,['1T']);
 await page.locator('.entry-line').press('Enter');
 const help=page.getByText('Which elements stay?',{exact:true});
 await expect(help).toBeVisible();
 await help.press('Enter');
 await expect(page.getByText('Clear a mark',{exact:false})).toBeVisible();
 await page.getByLabel('Keep for suggestions').uncheck();
 await expect(page.getByTestId('kept-summary')).toHaveText('All entries can change');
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
 const name=page.getByRole('textbox',{name:'Program name'});
 await name.fill('Winter');
 await addElements(page,['1T']);
 await page.getByTestId('program-menu').click();
 await page.getByTestId('save-version').click();
 await expect(name).toHaveAttribute('placeholder','Winter');
 await addElements(page,['1S']);
 await name.fill('Summer');
 await name.press('Enter');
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
