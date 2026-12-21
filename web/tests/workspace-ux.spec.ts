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
  await expect(page.getByRole('heading', {name:'Vorschläge für Adult Bronze'})).toBeVisible();
  const defaults = page.getByText('Alle erlaubten Elemente · Gleiche Drehrichtung', {exact:true}).filter({visible:true});
  await expect(defaults).toBeVisible();
  // The 2026/27 Adult jump table permits 1A in Silver but excludes it in Bronze.
  const category = page.getByRole('combobox', {name:'Kategorie'});
  const change = page.getByRole('button', {name:'Kategorie ändern'});
  await change.press('Enter');
  await expect(category).toBeFocused();
  await category.selectOption({label:'Adult Silber'});
  await page.getByRole('button', {name:'Können anpassen'}).press('Enter');
  await expect(page.getByTestId('fader-A')).toBeEnabled();
  await page.getByTestId('fader-A').press('Home');
  await navigate(page,'program');
  const restricted = page.getByText('Meine Grenzen: 1 · Gleiche Drehrichtung', {exact:true}).filter({visible:true});
  await expect(restricted).toBeVisible();
  await category.selectOption({label:'Adult Bronze'});
  await expect(page.getByTestId('fader-A')).toBeDisabled();
  await expect(defaults).toBeVisible();
  await category.selectOption({label:'Adult Silber'});
  await expect(restricted).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', {name:'Vorschläge für Adult Silber'})).toBeVisible();
  await expect(restricted).toBeVisible();
  await page.getByTestId('start-ability').click();
  await expect(page.getByTestId('fader-A')).toHaveValue('0');
  await navigate(page,'program');
  await page.getByRole('button',{name:'Element hinzufügen'}).press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(searches).toEqual([]);
});

test.describe('entry controls', () => {
  test.use({hasTouch:true});
  for (const [width,height] of [[320,740],[360,800],[390,844],[1280,800]]) {
    test(`both entry paths explain the search at ${width}px`, async ({page},info) => {
      await page.setViewportSize({width,height});
      await openPlanner(page);
      for (const [locale, heading, manual, change, adjust, defaults, objective, disclaimer] of [
        ['de','Vorschläge für Adult Bronze','Element hinzufügen','Kategorie ändern','Können anpassen','Alle erlaubten Elemente','höchsten angerechneten Basiswert','offizielle Wertung'],
        ['ru','Варианты для Adult Бронза','Добавить элемент','Изменить категорию','Настроить навыки','Максимум категории','наибольшую зачтённую базовую стоимость','официальную оценку'],
        ['en','Suggestions for Adult Bronze','Add an element','Change category','Adjust ability','All permitted elements','highest credited base value','official score']
      ]) {
        await page.getByLabel('Language').selectOption(locale);
        await expect(page.getByRole('heading',{name:heading})).toBeVisible();
        for (const text of [defaults,objective,disclaimer]) {
          await expect(page.getByText(text).filter({visible:true})).toBeVisible();
        }
        await page.evaluate(()=>window.scrollTo(0,0));
        if (locale==='en' && (width===390 || width===1280)) await page.screenshot({path:info.outputPath('entry.png')});
        const bottom=width<1280 ? (await page.getByRole('navigation').boundingBox())!.y : height;
        for (const name of [manual,change,adjust]) {
          const button=page.getByRole('button',{name,exact:true});
          await expect(button).toBeVisible();
          const box=(await button.boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x+box.width).toBeLessThanOrEqual(width);
          expect(box.y+box.height).toBeLessThanOrEqual(bottom);
          expect(await button.evaluate(el=>{
            const bounds=el.getBoundingClientRect();
            const range=document.createRange();
            range.selectNodeContents(el);
            return Array.from(range.getClientRects()).every(line=>line.left>=bounds.left && line.right<=bounds.right);
          })).toBe(true);
        }
        await page.getByRole('button',{name:change}).tap();
        await expect(page.getByRole('combobox').first()).toBeFocused();
        await page.getByRole('button',{name:adjust}).tap();
        await expect(page.getByTestId('fader-T')).toBeVisible();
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
  await page.evaluate(() => window.scrollTo(0, 360));
  const panel = (name:string) => page.getByTestId('panel-' + name);
  await panel('program').click();
  await panel('program').click();
  await page.goBack();
  await expect(panel('more')).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(360);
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
    await expect.poll(() => starts).toBe(1);
    await page.goBack();
    await expect(panel('program')).toBeFocused();
    await page.goForward();
    await expect(panel('suggestions')).toBeFocused();
    await expect(page.getByTestId('calculate')).toBeDisabled();
    expect(starts).toBe(1);
  } finally {
    release();
  }
});

test('desktop starts with the plan and one search action, preserving access to limits', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  const summary = page.getByTestId('ability-summary');
  await expect(summary).toContainText('All permitted elements');
  await expect(page.getByTestId('fader-T')).toBeHidden();
  await expect(page.getByTestId('open-element-picker')).toBeInViewport();
  await expect(page.getByTestId('start-ability')).toBeInViewport();
  await expect(page.getByTestId('complete-program')).toBeHidden();
  await expect(page.getByTestId('discover-programs')).toBeHidden();
  await navigate(page,'ability');
  await expect(page.locator('.jump [data-testid=form-W]')).toBeVisible();
  await openAbility(page,'SSp');
  const groups = page.locator('.spin .form-group');
  await expect(groups).toHaveCount(4);
  for (const [i, id] of ['CSp', 'CCSp', 'FCSp', 'FCCSp'].entries()) {
    await expect(groups.nth(i).getByTestId('form-' + id)).toBeVisible();
    await expect(groups.nth(i).locator('[data-family=spin]')).toHaveCount(5);
  }
  await openAbility(page,'T');
  await page.getByTestId('fader-T').press('Home');
  await expect(summary).toContainText('My limits: 1');
  await summary.click();
  await page.reload();
  await expect(summary).toContainText('My limits: 1');
  await expect(page.getByTestId('workspace-storage')).toBeVisible();
});

test('phone offers both paths and a shortcut to edit limits before calculation', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('de');
  const summary = page.getByTestId('ability-summary');

  await expect(page.getByTestId('fader-T')).toBeHidden();
  await page.getByTestId('start-ability').click();
  await expect(page.getByTestId('discover-programs')).toHaveText('Höchsten Basiswert suchen');
  await expect(page.getByTestId('fader-T')).toBeVisible();
  await summary.click();
  await summary.click();
  await expect(summary).toBeFocused();
  await expect(page.getByTestId('fader-T')).toBeVisible();
});

test('phone Back closes comparison before leaving suggestions and Forward restores it', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  await navigate(page,'ability');
  await page.getByTestId('discover-programs').click();
  const list = page.locator('.planning-search>.result-browser');
  const select = list.getByRole('checkbox');
  await select.nth(1).waitFor({timeout:20000});
  await select.nth(0).check();
  await expect(page.getByTestId('open-comparison')).toHaveCount(0);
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
 await expect(page.getByRole('combobox').first()).toBeEnabled();
 for(const locale of ['de','ru','en']){
  await page.getByLabel('Language').selectOption(locale);
  const bottom=(await page.getByRole('navigation').boundingBox())!.y;
  for(const id of ['open-element-picker','start-ability']){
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
   for(const id of ['open-element-picker','start-ability']){
    const button=page.getByTestId(id);
    await button.evaluate(el=>el.scrollIntoView({block:'center'}));
    if(id==='start-ability')expect(await page.evaluate(()=>window.scrollY)).toBeGreaterThan(0);
    const box=(await button.boundingBox())!;
    expect(box.y+box.height).toBeLessThanOrEqual((await navigation.boundingBox())!.y);
    await tapUncovered(button);
    if(id==='open-element-picker'){
     await expect(page.getByRole('dialog')).toBeVisible();
     await page.goBack();
     await expect(page.getByRole('dialog')).toHaveCount(0);
    }else{
     await expect(page.locator('#area-ability')).toBeVisible();
    }
   }
  });
 }
});
