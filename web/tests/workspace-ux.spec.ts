import {selectCategory} from './category';
import {tapUncovered,useWideText} from './control-bounds';
import {openPlanner} from './picker';
import { openAbility, openPicker, navigate } from './picker';
import { test, expect } from '@playwright/test';

test('entry shows the selected category and current repertoire without starting a search', async ({page}) => {
  const searches:string[] = [];
  page.on('request', request => {
    if (request.url().includes('/api/v1/searches')) searches.push(request.url());
  });
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('de');
  await navigate(page,'ability');
  const axel = page.getByTestId('fader-A');
  await expect(axel).toHaveCount(0);
  // The 2026/27 Adult jump table permits 1A in Silver but excludes it in Bronze.
  const category = page.getByTestId('category');
  await category.focus();
  await expect(category).toBeFocused();
  await selectCategory(page,'Adult Silber');

  await expect(axel).toBeChecked();
  await axel.press('Home');
  await expect(axel).not.toBeChecked();
  await selectCategory(page,'Adult Bronze');
  await expect(axel).toHaveCount(0);
  await selectCategory(page,'Adult Silber');
  await expect(axel).toHaveValue('0');
  await page.reload();
  await expect(category).toContainText('Adult Silber');
  await expect(axel).toHaveValue('0');
  await navigate(page,'program');
  await page.getByRole('button',{name:'Element hinzufügen'}).press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(searches).toEqual([]);
});

test.describe('entry controls', () => {
  test.use({hasTouch:true});
  for (const [width,height] of [[320,568],[568,320],[390,844],[1280,800]]) {
    test(`both empty editor actions fit at ${width}px`, async ({page},info) => {
      await page.setViewportSize({width,height});
      await openPlanner(page);
      for (const [locale, empty, manual, find] of [
        ['de','Noch keine Elemente','Element hinzufügen','Vorschläge suchen'],
        ['ru','Пока нет элементов','Добавить элемент','Найти варианты'],
        ['en','No elements yet','Add an element','Find suggestions']
      ]) {
        await page.getByLabel('Language').selectOption(locale);
        await expect(page.getByText(empty)).toBeVisible();
        await page.evaluate(()=>window.scrollTo(0,0));
        if (locale==='en' && width===320) await page.screenshot({path:info.outputPath('planner-320.png')});
        if (locale==='en' && (width===390 || width===1280)) await page.screenshot({path:info.outputPath('entry.png')});
        const bottom=width<1280 ? (await page.getByRole('navigation').boundingBox())!.y : height;
        for (const name of [manual,find]) {
          const button=page.getByRole('button',{name,exact:true});
          await expect(button).toBeVisible();
          const box=(await button.boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x+box.width).toBeLessThanOrEqual(width);
          if(height>320)expect(box.y+box.height).toBeLessThanOrEqual(bottom);
          expect(await button.evaluate(el=>{
            const bounds=el.getBoundingClientRect();
            const range=document.createRange();
            range.selectNodeContents(el);
            return Array.from(range.getClientRects()).every(line=>line.left>=bounds.left && line.right<=bounds.right);
          })).toBe(true);
        }
        await page.getByRole('button',{name:find}).tap();
        await expect(page.getByTestId('calculate')).toBeVisible();
        await navigate(page,'program');
        await page.getByRole('button',{name:manual}).tap();
        await expect(page.getByRole('dialog')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('button',{name:manual})).toBeFocused();
      }
    });
  }
});

test('phone history restores focus and reading position without restarting the search', async ({page}) => {
  const phone = {width: 390, height: 844};
  await page.setViewportSize(phone);
  await openPlanner(page);
  await expect(page.getByTestId('fader-T')).toBeEnabled();
  await openAbility(page, 'SSp');
  const offset=await page.evaluate(() => {window.scrollTo(0, 360);return window.scrollY;});
  expect(offset).toBeGreaterThan(0);
  const panel = (name:string) => page.getByTestId('panel-' + name);
  await panel('program').click();
  await panel('program').click();
  await page.goBack();
  await expect(panel('ability')).toBeFocused();
  await expect(page.getByTestId('ability-spin')).toHaveAttribute('aria-pressed','true');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(offset);
  await page.goForward();
  await expect(panel('program')).toBeFocused();
  await page.reload();
  await expect(panel('program')).toHaveAttribute('aria-current', 'page');
  await page.setViewportSize({width: 1280, height: 800});
  await expect(page.getByTestId('open-element-picker')).toBeVisible();
  await page.setViewportSize(phone);
  await expect(page.getByTestId('calculate')).toBeHidden();

  await openPicker(page);
  await page.getByTestId('add-1Lz').click();
  await page.getByTestId('close-element-picker').click();
  let starts = 0;
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/v1/searches', async route => {
    starts++;
    await held;
    await route.abort();
  });
  try {
    await page.getByTestId('complete-program').click();
    await page.getByTestId('calculate').click();
    await expect.poll(() => starts).toBe(1);
    await page.goBack();
    await expect(page.getByTestId('show-results')).toBeFocused();
    await expect(page.getByTestId('calculate')).toBeDisabled();
    await page.goBack();
    await expect(page.getByTestId('complete-program')).toBeFocused();
    await page.goForward();
    await expect(panel('suggestions')).toBeFocused();
    await expect(page.getByTestId('calculate')).toBeDisabled();
    await page.goForward();
    await expect(page.getByTestId('search-settings')).toBeVisible();
    await expect(page.locator('#suggestions')).toBeFocused();
    expect(starts).toBe(1);
  } finally {
    release();
  }
});

test('desktop starts with the plan and one search action, preserving access to limits', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  const ability = page.locator('#area-ability');
  const toe = page.getByTestId('fader-T');
  await expect(page.getByTestId('fader-T')).toBeHidden();
  await expect(page.getByTestId('open-element-picker')).toBeInViewport();
  await expect(page.getByTestId('complete-program')).toBeInViewport();
  await expect(page.getByTestId('discover-programs')).toBeHidden();
  await navigate(page,'ability');
  await expect(page.locator('.jump [data-testid=form-W]')).toBeVisible();
  await openAbility(page,'SSp');
  const groups = page.locator('.spin .form-group');
  await expect(groups).toHaveCount(4);
  for (const [i, id] of ['USp', 'SSp', 'CSp', 'LSp'].entries()) {
    await expect(groups.nth(i).getByTestId('form-' + id)).toBeVisible();
    await expect(groups.nth(i).locator('[data-family=spin]')).toHaveCount(2);
  }
  await openAbility(page,'T');
  await expect(ability).not.toContainText('All permitted elements');
  await expect(toe).toBeChecked();
  await toe.press('Home');
  await expect(toe).not.toBeChecked();
  await expect(ability).not.toContainText('My limits:');
  await page.reload();
  await expect(toe).toHaveValue('0');
  await expect(page.getByTestId('workspace-storage')).toBeVisible();
});

test('phone offers both paths and a shortcut to edit limits before calculation', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('de');
  await navigate(page,'ability');
  const area=page.locator('#area-ability');
  await expect(area.locator('.group-selector button')).toHaveText(['Sprünge','Pirouetten','Schritte & Choreo','Ausschlüsse']);
  await expect(area.locator('details:visible')).toHaveCount(0);
  await expect(page.getByTestId('discover-programs')).toHaveCount(0);
  await expect(page.getByTestId('form-T')).toContainText('1-fach');
  await page.getByTestId('ability-exclusions').press('Enter');
  await expect(page.getByTestId('connection-exclusions')).toBeVisible();
  await page.goBack();
  await expect(page.getByTestId('fader-T')).toBeVisible();
});

test('phone Back closes comparison before leaving suggestions and Forward restores it', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  await navigate(page,'ability');
  await navigate(page,'suggestions');await page.getByTestId('calculate').click();
  const list = page.locator('.planning-search>.result-browser');
  const select = list.getByRole('checkbox');
  await select.nth(1).waitFor({timeout:20000});
  await select.nth(0).check();
  await expect(page.getByTestId('open-comparison')).toBeDisabled();
  await select.nth(1).check();
  const open = page.getByTestId('open-comparison');
  await open.click();
  const comparison = page.getByTestId('program-comparison');
  await expect(comparison).toBeVisible();
  await page.goBack();
  await expect(list).toBeVisible();
  await expect(open).toBeFocused();
  await page.goForward();
  await expect(comparison).toBeVisible();
  await page.getByTestId('close-comparison').click();
  await expect(open).toBeFocused();
  await expect(list.getByRole('checkbox',{checked:true})).toHaveCount(2);
});

test('both planner actions stay above navigation with wide text at 320px',async({page})=>{
 await page.setViewportSize({width:320,height:740});
 await openPlanner(page);
 await useWideText(page);
 await expect(page.getByTestId('category')).toBeEnabled();
 for(const locale of ['de','ru','en']){
  await page.getByLabel('Language').selectOption(locale);
  const bottom=(await page.getByRole('navigation').boundingBox())!.y;
  for(const id of ['open-element-picker','complete-program']){
   const action=(await page.getByTestId(id).boundingBox())!;
   expect(action.y+action.height,locale).toBeLessThanOrEqual(bottom);
  }
 }
});

test.describe('short phone planner',()=>{
 test.use({hasTouch:true,viewport:{width:320,height:568}});
 for(const locale of ['de','en','ru']){
  test(`reach both planner actions by touch at 320x568 in ${locale}`,async({page})=>{
   await openPlanner(page);
   await useWideText(page);
   await page.getByLabel('Language').selectOption(locale);
   await expect(page.getByTestId('open-element-picker')).toBeEnabled();
   const navigation=page.getByRole('navigation');
   for(const id of ['open-element-picker','complete-program']){
    const button=page.getByTestId(id);
    await button.evaluate(el=>el.scrollIntoView({block:'center'}));
    const box=(await button.boundingBox())!;
    expect(box.y+box.height).toBeLessThanOrEqual((await navigation.boundingBox())!.y);
    await tapUncovered(button);
    if(id==='open-element-picker'){
     await expect(page.getByRole('dialog')).toBeVisible();
     await page.goBack();
     await expect(page.getByRole('dialog')).toHaveCount(0);
    }else{
     await expect(page.getByTestId('calculate')).toBeVisible();
    }
   }
  });
 }
});
