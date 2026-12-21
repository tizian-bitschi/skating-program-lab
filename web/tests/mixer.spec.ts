import {openPlanner} from './picker';
import { navigate, openAbility, openPicker } from './picker';
import {test,expect} from '@playwright/test';

test('direct rotation preference is localized, persisted and reaches assessment',async({page})=>{
 await page.setViewportSize({width:390,height:844});await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await openAbility(page);const mixed=page.locator('.jump').getByRole('switch',{name:/mixed rotation/});await expect(mixed).toBeVisible();await expect(mixed).not.toBeChecked();
 const assessment=page.waitForResponse(response=>response.url().endsWith('/program-assessments')&&response.request().postDataJSON().allowMixedDirections===true);
 await page.getByRole('switch',{name:'Allow mixed rotation directions within a connection'}).check();expect((await assessment).ok()).toBe(true);
 for(const [locale,label] of [['de','Gemischte Drehrichtungen'],['ru','Разрешить разные направления'],['en','Allow mixed rotation directions']]){await page.getByLabel('Language').selectOption(locale!);await expect(page.locator('.rotation-preference input')).toHaveAccessibleName(new RegExp(label!));}
 await page.reload();await openAbility(page);await expect(mixed).toBeChecked();
});

test('one category-bounded slider provides Off, Basic and only eligible maxima',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await openAbility(page,'SSp');
 const sit=page.getByTestId('fader-SSp');await expect(sit).toBeEnabled();
 await page.mouse.move(0,0);
 await page.locator('#area-ability').screenshot({path:test.info().outputPath('bronze-levels.png'),animations:'disabled'});
 await expect(sit).toHaveAttribute('max','2'); // Bronze: Off, Basic, 1.
 await expect(page.locator('#mixer-controls .spin [data-testid=form-ChSp] input[type=checkbox]')).toHaveCount(0);
 await expect(page.locator('#mixer-controls .spin [data-family=spin] input[type=checkbox], #mixer-controls .spin select')).toHaveCount(0);
 await sit.press('Home');await expect(sit).toHaveAttribute('aria-valuetext','Off');
 await sit.press('ArrowUp');await expect(sit).toHaveAttribute('aria-valuetext','Maximum: Basic');
 await sit.press('End');await expect(sit).toHaveAttribute('aria-valuetext','Maximum: 1');
 await sit.press('ArrowUp');await expect(sit).toHaveAttribute('aria-valuetext','Maximum: 1');
 await page.getByLabel('Category').selectOption({label:'Adult Gold'});
 await expect(page.getByTestId('fader-T')).toHaveAttribute('max','2');
 await expect(page.getByTestId('fader-F')).toHaveRole('switch');
 await expect(page.getByTestId('fader-StSq')).toHaveAttribute('max','3'); // Off, Basic, 1, 2.
 await openAbility(page,'ChSp');
 const choreo=page.getByTestId('fader-ChSp');await choreo.press('Home');await expect(choreo).not.toBeChecked();
 await choreo.press('End');await expect(choreo).toBeChecked();
});

test('category changes clamp the displayed ceiling without erasing saved personal maxima',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await page.getByLabel('Category').selectOption({label:'Adult Silver'});
 await openAbility(page,'CLSp');
 await expect(page.locator('.spin').getByRole('heading')).toHaveText(['Upright spin','Sit spin','Camel spin','Layback spin','Combination spin']);
 const spin=page.getByTestId('fader-CLSp');await expect(spin).toHaveAttribute('max','3');await spin.press('Home');await spin.press('End');
 await expect(spin).toHaveAttribute('aria-valuetext','Maximum: 2');
 await page.getByLabel('Category').selectOption({label:'Adult Bronze'});
 await expect(spin).toHaveAttribute('max','2');await expect(spin).toHaveAttribute('aria-valuetext','Maximum: 1');
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('skating-c2-workspace')!).personalLimits.spins.CLSp?.maximum)).toBe(2);
 await page.reload();await expect(spin).toHaveAttribute('aria-valuetext','Maximum: 1');
 await page.getByLabel('Category').selectOption({label:'Adult Silver'});
 await expect(spin).toHaveAttribute('aria-valuetext','Maximum: 2');
});

test('group controls preserve maxima, undo restores individual settings with existing entries',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await page.getByLabel('Category').selectOption({label:'Adult Silver'});
 await openAbility(page,'SSp');
 const sit=page.getByTestId('fader-SSp');
 await expect(sit).toBeEnabled();
 await sit.press('Home');
 await sit.press('ArrowUp');
 const batches=page.locator('.batch-actions');
 await batches.getByText('Disable all').click();
 await expect(sit).toHaveValue('0');
 await batches.getByText('Enable all').click();
 await expect(sit).toHaveAttribute('aria-valuetext','Maximum: Basic');
 await expect(page.getByTestId('undo-ability')).toHaveText('Undo ability change');
 await page.getByTestId('undo-ability').click();
 await expect(sit).toHaveValue('0');
 await openPicker(page);
 await page.getByTestId('add-1Lz').click();
 await page.getByTestId('close-element-picker').click();
 await openAbility(page,'SSp');
 await expect(batches).toBeVisible();
 await batches.getByText('Enable all').click();
 await expect(sit).toHaveAttribute('aria-valuetext','Maximum: Basic');
 await expect(page.getByTestId('program-entry').locator('code')).toHaveText('1Lz');
});

// #208 test 4, Adult Bronze 2026/27. Only Basic and level 1, no flying entry.
test('Bronze sit spin variants have independent limits in the catalog and search',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await openAbility(page,'SSp');
 const spins=page.locator('#area-ability .spin');
 await expect(spins.getByRole('heading')).toHaveText(['Upright spin','Sit spin','Camel spin','Layback spin' ]);
 await expect(spins.locator('[data-testid^="form-F"]')).toHaveCount(0);
 await expect(spins.locator('.form-group').nth(1).getByRole('slider')).toHaveCount(2);
 for(const id of ['SSp','CSSp']){
  await openPicker(page);
  await page.getByTestId('element-query').fill(id+'1');
  await page.getByTestId('add-'+id+'1').click();
 }
 await page.getByTestId('close-element-picker').click();
 for(const [off,on] of [['CSSp','SSp'],['SSp','CSSp']] as const){
  await openAbility(page,'SSp');
  await page.getByTestId('fader-'+off).press('Home');
  await page.getByTestId('fader-'+on).press('End');
  await expect(page.getByTestId('fader-'+off)).toHaveAttribute('aria-valuetext','Off');
  await expect(page.getByTestId('fader-'+on)).toHaveAttribute('aria-valuetext','Maximum: 1');
  if(off==='CSSp'){
   await page.mouse.move(0,0);
   await page.locator('#area-ability').screenshot({path:test.info().outputPath('bronze-spins.png'),animations:'disabled'});
  }
  await openPicker(page);
  await page.getByTestId('element-query').fill('SSp');
  for(const level of ['B','1']){
   await expect(page.getByTestId('add-'+on+level)).toBeVisible();
   await expect(page.getByTestId('add-'+off+level)).toHaveCount(0);
  }
  await page.keyboard.press('Escape');
  const rows=page.getByTestId('program-entry');
  await expect(rows.locator('code')).toHaveText(['SSp1','CSSp1']);
  await expect(rows.filter({hasText:'Conflicts with your limits'}).locator('code')).toHaveText(off+'1');
  await navigate(page,'suggestions');
  const keep=page.getByRole('checkbox',{name:new RegExp(' · '+off+'1$')});
  await expect(keep).toBeChecked();
  await expect(page.getByTestId('calculate')).toBeDisabled();
  await keep.uncheck();
  await expect(page.getByTestId('calculate')).toBeEnabled();
  await page.getByTestId('calculate').click();
  const codes=page.locator('[data-result-id]').first().locator('ol code');
  await expect(codes.filter({hasText:new RegExp('^'+on+'1$')})).toHaveCount(1,{timeout:20000});
  await expect(codes.filter({hasText:new RegExp('^'+off+'[B1]$')})).toHaveCount(0);
  await keep.check();
 }
});
