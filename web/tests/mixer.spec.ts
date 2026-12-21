import {openPlanner} from './picker';
import { openAbility, openPicker } from './picker';
import {test,expect} from '@playwright/test';

test('expandable rotation preference is localized, persisted and reaches assessment',async({page})=>{
 await page.setViewportSize({width:390,height:844});await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await openAbility(page);await expect(page.getByRole('switch')).toBeHidden();await page.getByText('More options',{exact:true}).click();
 const assessment=page.waitForResponse(response=>response.url().endsWith('/program-assessments')&&response.request().postDataJSON().allowMixedDirections===true);
 await page.getByRole('switch',{name:'Allow mixed rotation directions within a connection'}).check();expect((await assessment).ok()).toBe(true);
 for(const [locale,label] of [['de','Verschiedene Drehrichtungen'],['ru','Разрешить разные направления'],['en','Allow mixed rotation directions']]){await page.getByLabel('Language').selectOption(locale!);await expect(page.getByRole('switch')).toHaveAccessibleName(new RegExp(label!));}
 await page.reload();await openAbility(page);await page.getByText('More options',{exact:true}).click();await expect(page.getByRole('switch')).toBeChecked();
});

test('one category-bounded slider provides Off, Basic and only eligible maxima',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await openAbility(page,'SSp');
 const sit=page.getByTestId('fader-SSp');await expect(sit).toBeEnabled();
 await expect(sit).toHaveAttribute('max','2'); // Bronze: Off, Basic, 1.
 await expect(page.locator('#mixer-controls .spin [data-testid=form-ChSp] input[type=checkbox]')).toHaveCount(1);
 await expect(page.locator('#mixer-controls .spin [data-family=spin] input[type=checkbox], #mixer-controls .spin select')).toHaveCount(0);
 await sit.press('Home');await expect(sit).toHaveAttribute('aria-valuetext','Off');
 await sit.press('ArrowUp');await expect(sit).toHaveAttribute('aria-valuetext','Maximum: Basic');
 await sit.press('End');await expect(sit).toHaveAttribute('aria-valuetext','Maximum: 1');
 await sit.press('ArrowUp');await expect(sit).toHaveAttribute('aria-valuetext','Maximum: 1');
 await page.getByLabel('Category').selectOption({label:'Adult Gold'});
 await expect(page.getByTestId('fader-T')).toHaveAttribute('max','2');
 await expect(page.getByTestId('fader-F')).toHaveAttribute('max','1');
 await expect(page.getByTestId('fader-StSq')).toHaveAttribute('max','3'); // Off, Basic, 1, 2.
 await openAbility(page,'ChSp');
 const choreo=page.getByTestId('fader-ChSp');await choreo.press('Home');await expect(choreo).not.toBeChecked();
 await choreo.press('End');await expect(choreo).toBeChecked();
});

test('category changes clamp the displayed ceiling without erasing saved personal maxima',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await page.getByLabel('Category').selectOption({label:'Adult Silver'});
 await openAbility(page,'CLSp');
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
