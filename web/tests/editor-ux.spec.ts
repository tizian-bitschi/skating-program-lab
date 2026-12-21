import {openPlanner} from './picker';
import {checkTarget,checkText} from './control-bounds';
import {test, expect} from '@playwright/test';
import {openPicker} from './picker';

test.beforeEach(async ({page}) => {
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
});

test('pasting a combination uses the connection service and Back closes only the catalogue', async ({page}) => {
  await page.getByTestId('open-element-picker').click();
  const search=page.getByTestId('element-query');
  await search.fill('1lz + 1lo');
  await expect(page.getByTestId('repertoire')).toBeHidden();
  const add=page.getByRole('button',{name:'Add connection 1Lz+1Lo',exact:true});
  await expect(page.getByRole('dialog')).toContainText('Table value 1.10');
  await expect(add).toHaveText('');
  await expect(page.getByRole('dialog').getByText('1Lz+1Lo',{exact:true})).toBeVisible();
  await add.hover();
  await expect(page.getByRole('tooltip',{name:'Add connection 1Lz+1Lo'})).toBeVisible();
  await add.locator('svg').click();
  await expect(search).toHaveValue('');
  await page.getByLabel('Element type').selectOption('spin');
  await search.fill('Lutz');
  await page.getByRole('button',{name:'Reset filters'}).click();
  await expect(search).toHaveValue('');
  await expect(page.getByLabel('Element type')).toHaveValue('all');
  await page.goBack();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByTestId('program-entry').locator('code')).toHaveText('1Lz+1Lo');
  await expect(page.locator('#area-program')).toBeVisible();
  const entry=page.getByTestId('program-entry');
  await entry.getByRole('button').first().click();
  await entry.getByRole('button',{name:'Replace'}).click();
  await search.fill('1Lz+1T');
  await page.getByRole('button',{name:'Replace 1Lz+1T',exact:true}).click();
  await expect(entry.locator('code')).toHaveText(['1Lz+1T']);
});

test('row controls change level, replace in place, reorder and reset the empty plan', async ({page}) => {
  for(const code of ['SSp1','1Lz']){
    await openPicker(page);
    await page.getByTestId('add-'+code).click();
  }
  const rows=page.getByTestId('program-entry');
  const id=await rows.first().getAttribute('data-entry-id');
  await rows.first().locator('.entry-line').click();
  await rows.first().getByLabel('Keep for suggestions').uncheck();
  await rows.first().getByLabel('Level').selectOption({label:'SSpB'});
  await expect(rows.first().locator('code')).toHaveText('SSpB');
  await rows.first().getByRole('button',{name:'Replace'}).click();
  await page.getByTestId('add-1F').click();
  await expect(rows.first().locator('code')).toHaveText('1F');
  await expect(rows.first().getByLabel('Keep for suggestions')).not.toBeChecked();
  await rows.first().dragTo(rows.last());
  await expect(rows.last()).toHaveAttribute('data-entry-id',id!);
  await page.getByLabel('Check as a complete program').check();
  await rows.last().getByRole('button',{name:'Remove'}).click();
  await rows.first().getByRole('button',{name:'Remove'}).click();
  await expect(rows).toHaveCount(0);
  await openPicker(page);
  await page.getByTestId('add-1Lz').click();
  await expect(page.getByLabel('Check as a complete program')).not.toBeChecked();
});

test('checking the required Silver spin leaves the draft unchanged and resets after edits', async ({page}) => {
  await page.getByLabel('Category').selectOption({label:'Adult Silver'});
  const preview = page.getByTestId('requirements-preview');
  const draft = page.getByTestId('assessment');
  const checks:string[] = [];
  page.on('request', request => {
    if (request.url().endsWith('/api/v1/program-assessments')) checks.push(request.postDataJSON().submission);
  });
  for (const code of ['1Lz','ChSq1']) {
    await openPicker(page);
    await page.getByTestId('add-'+code).click();
  }
  await expect(draft).toContainText('Draft');
  const statusBox = await draft.boundingBox();
  const addBox = await page.getByTestId('open-element-picker').boundingBox();
  expect(statusBox!.y + statusBox!.height).toBeLessThanOrEqual(addBox!.y);
  expect(checks).not.toContain('complete');
  await preview.click();
  await expect(draft.getByText('Add a spin in one position without a flying entry.',{exact:false})).toBeVisible();
  await expect(draft).toContainText('One-time complete check');
  await expect(draft).not.toContainText('No additional findings.');
  expect(checks).toContain('complete');
  await expect(page.getByLabel('Check as a complete program')).not.toBeChecked();
  await expect(draft).toContainText('Construction breaks');
  await draft.getByRole('button',{name:'Choose a spin'}).click();
  await expect(page.getByLabel('Element type')).toHaveValue('spin');
  await page.getByTestId('add-SSp1').click();
  await page.getByTestId('close-element-picker').click();
  await expect(draft).toContainText('Draft');
  await preview.click();
  await expect(draft).toContainText('Construction complies');
  await expect(draft).not.toContainText('Draft');
});

test('filter and paste several codes without reopening the picker', async ({page}) => {
  await page.getByTestId('open-element-picker').click();
  await expect(page.getByTestId('continuous-entry')).toBeChecked();
  const query = page.getByTestId('element-query');
  const filter = page.getByLabel('Element type');
  await filter.selectOption('spin');
  await query.fill('  1lz  ');
  await expect(page.getByTestId('add-1Lz')).toHaveCount(0);
  await expect(page.getByText('No match. Check the filter or search term.')).toBeVisible();
  await filter.selectOption('all');
  await expect(page.getByLabel('Keep picker open')).toBeChecked();
  for (const code of ['1Lz','SSp1','ChSq1','SSp1']) {
    await query.fill(' '+code.toLowerCase()+' ');
    await page.getByTestId('add-'+code).click();
    await expect(query).toBeFocused();
    await expect(query).toHaveValue('');
  }
  await page.getByTestId('close-element-picker').click();
  await page.getByLabel('Check as a complete program').check();
  const rows = page.getByTestId('program-entry');
  await expect(rows.locator('code')).toHaveText(['1Lz','SSp1','ChSq1','SSp1']);
  await expect(rows.last()).toContainText('Check this category rule');
  await expect(rows.nth(1)).toContainText('Check this category rule');
  await expect(page.getByTestId('assessment')).toContainText('7.30');
});

test('reading the plan hides row actions and single entry clears only a successful query', async ({page}) => {
  await expect(page.getByTestId('assessment')).toHaveCount(0);
  await expect(page.getByTestId('requirements-preview')).toHaveCount(0);
  const query = page.getByTestId('element-query');
  await openPicker(page);
  await query.fill('Lutz');
  await page.keyboard.press('Escape');
  await openPicker(page);
  await expect(query).toHaveValue('Lutz');
  const add = page.getByTestId('add-1Lz');
  await expect(add).toHaveAccessibleName('Add 1Lz');
  await expect(add).toHaveText('');
  await add.click();
  await expect(query).toBeHidden();
  await expect(query).toHaveValue('');
  const row = page.getByTestId('program-entry');
  await expect(row.locator('code')).toHaveText('1Lz');
  await expect(row.locator('.entry-controls')).toBeHidden();
  await page.getByTestId('edit-program').click();
  const keep = row.getByLabel('Keep for suggestions');
  await expect(keep).toBeChecked();
  await keep.uncheck();
  await page.getByTestId('edit-program').click();
  await expect(row.locator('.entry-controls')).toBeHidden();
  await page.getByTestId('edit-program').click();
  await expect(keep).not.toBeChecked();
});

test('pasted connection parts accept surrounding spaces and explain no match', async ({page}) => {
  await page.getByTestId('open-element-picker').click();
  const builder = page.getByTestId('program-connection-builder');
  await builder.locator('summary').click();
  const query = page.getByTestId('element-query');
  await query.fill('xyz');
  await expect(builder.getByText('No match for this part.')).toBeVisible();
  await query.fill('  1lz ');
  await expect(builder.getByRole('button',{name:'Next part: 1Lz'})).toBeEnabled();
  await builder.getByRole('button',{name:'Next part: 1Lz'}).click();
  await builder.getByRole('button',{name:'Next part: 1Lo'}).click();
  await builder.getByRole('button',{name:'Add connection 1Lz+1Lo',exact:true}).click();
  await expect(page.getByTestId('element-query')).toBeFocused();
  await expect(builder.locator('details')).not.toHaveAttribute('open','');
  await builder.locator('summary').click();
  await expect(builder.locator('[data-prefix]')).toHaveCount(0);
  await expect(query).toHaveValue('');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('program-entry').locator('code')).toHaveText('1Lz+1Lo');
});

test('editing shows which occurrences the next search keeps', async ({page}) => {
  for (const code of ['1Lz','SSp1']) {
    await openPicker(page);
    await page.getByTestId('add-'+code).click();
  }
  const summary=page.getByTestId('kept-summary');
  const edit=page.getByTestId('edit-program');
  const boxes=page.getByLabel('Keep for suggestions');
  await expect(summary).toHaveText('All entries stay');
  await edit.click();
  await boxes.first().uncheck();
  await edit.click();
  await expect(summary).toHaveText('Keep · SSp1');
  await edit.click();
  await boxes.last().uncheck();
  await edit.click();
  await expect(summary).toHaveText('All entries can change');
});

test('undo keeps earlier occurrences and removes one whole connection per step',async({page})=>{
  const open=page.getByTestId('open-element-picker');
  const dialog=page.getByRole('dialog');
  const query=page.getByTestId('element-query');
  const undo=dialog.getByRole('button',{name:'Undo last addition'});
  const rows=page.getByTestId('program-entry');
  await openPicker(page);
  await page.getByTestId('add-1T').click();
  await expect(open).toBeFocused();
  const first=await rows.first().getAttribute('data-entry-id');
  await open.press('Enter');
  await page.getByTestId('add-1T').click();
  await expect(dialog.getByRole('status')).toHaveText('2 elements · 1T → 1T');
  await query.fill('1Lz+1Lo');
  await dialog.getByRole('button',{name:'Add connection 1Lz+1Lo'}).click();
  await expect(dialog.getByRole('status')).toHaveText('3 elements · 1T → 1T → 1Lz+1Lo');
  await undo.press('Enter');
  await expect(dialog.getByRole('status')).toHaveText('2 elements · 1T → 1T');
  await undo.press('Enter');
  await expect(dialog.getByRole('status')).toHaveText('1 element · 1T');
  await expect(undo).toBeDisabled();
  await expect(query).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await expect(rows).toHaveAttribute('data-entry-id',first!);
  await page.reload();
  await expect(rows).toHaveAttribute('data-entry-id',first!);
  await expect(rows.locator('code')).toHaveText(['1T']);
});

test.describe('multiple entry',()=>{
  test.use({hasTouch:true});
  for(const [locale,summary,undoName,returnName,clearName,resetName] of [
    ['de','2 Elemente · 1T → 1T','Letztes zurücknehmen','Zur Kür (2)','Suchfeld leeren','Filter löschen'],
    ['en','2 elements · 1T → 1T','Undo last addition','Back to program (2)','Clear search','Reset filters'],
    ['ru','2 элемента · 1T → 1T','Отменить последнее добавление','К программе (2)','Очистить поиск','Сбросить фильтры']
  ] as const){
    for(const [width,height] of [[320,800],[360,800],[390,844],[1280,800]] as const){
      test(`clear only the query and keep both toe loops ${locale} ${width}`,async({page})=>{
        await page.setViewportSize({width,height});
        await page.getByLabel('Language').selectOption(locale);
        const open=page.getByTestId('open-element-picker');
        await open.tap();
        const dialog=page.getByRole('dialog');
        const query=page.getByTestId('element-query');
        const filter=dialog.getByRole('combobox');
        await filter.selectOption('jump');
        const add=page.getByTestId('add-1T');
        await add.tap();
        await add.tap();
        const order=dialog.getByRole('status');
        await expect(order).toHaveText(summary);
        await checkText(order);
        await query.fill(locale==='ru'?'Лутц':'Lutz');
        await expect(page.getByTestId('add-1Lz')).toBeVisible();
        const button=(name:string)=>dialog.getByRole('button',{name,exact:true});
        const undo=button(undoName),back=button(returnName),clear=button(clearName),reset=button(resetName);
        for(const target of [undo,back,clear,reset]){
          await expect(target).toBeVisible();
          await checkTarget(target);
          await checkText(target);
        }
        await clear.tap();
        await expect(query).toBeFocused();
        await expect(query).toHaveValue('');
        await expect(filter).toHaveValue('jump');
        await reset.press('Enter');
        await expect(filter).toHaveValue('all');
        await expect(order).toHaveText(summary);
        await back.tap();
        await expect(open).toBeFocused();
        await open.press('Enter');
        await expect(undo).toBeDisabled();
        await page.goBack();
        await expect(open).toBeFocused();
        await expect(page.getByTestId('program-entry').locator('code')).toHaveText(['1T','1T']);
      });
    }
  }
});

test('long picker order scrolls to the latest code and back to the first',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.getByTestId('open-element-picker').click();
  const order=page.getByRole('dialog').getByRole('status');
  const codes=['1Lz',...Array<string>(18).fill('SSp1'),'1T'];
  for(const code of codes)await page.getByTestId('add-'+code).click();
  await expect(order).toHaveText('20 elements · '+codes.join(' → '));
  const edge=()=>order.evaluate(e=>e.scrollHeight-e.clientHeight-e.scrollTop);
  expect(await edge()).toBeLessThanOrEqual(1);
  await order.press('Home');
  await expect.poll(()=>order.evaluate(e=>e.scrollTop)).toBe(0);
  expect(await edge()).toBeGreaterThan(0);
  await page.getByRole('button',{name:'Undo last addition'}).click();
  await expect(order).toHaveText('19 elements · '+codes.slice(0,-1).join(' → '));
  expect(await edge()).toBeLessThanOrEqual(1);
});
