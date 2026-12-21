import {selectCategory} from './category';
import {openPlanner} from './picker';
import {navigate} from './picker';
import { openAbility, entryAction, editProgram } from './picker';
import type { Page } from '@playwright/test';
import { openPicker, setEnabled } from './picker';
import { expect, test } from './search-fixture';

const suggestions = (page: Page) => page.locator('.planning-search');
const impossible = 'No compliant program exists for these constraints.';

async function add(page: Page, code: string) {
  await openPicker(page);
  await page.getByTestId('element-query').fill(code);
  await page.getByTestId('add-' + code).click();
  await page.getByTestId('close-element-picker').click();
}

test.beforeEach(async ({ page }) => {
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  await selectCategory(page,'Adult Bronze');
  for (const kind of ['T', 'S', 'Lz', 'W']) await setEnabled(page, kind, false);
  await navigate(page,'suggestions');await expect(suggestions(page)).toHaveText('Calculate suggestions');
});

// Communication 2786. Two different change-foot spins at 2.40 each,
// ChSq1 at 3.50 and four jumps at 0.50 give 10.30.
async function calculateMaximum(page: Page) {
  await navigate(page,'suggestions');await page.getByTestId('calculate').click();
  await expect(suggestions(page)).toContainText('All highest-value variants found.', { timeout: 20000 });
  await expect(page.getByTestId('search-maximum')).toContainText('10.30');
  await expect(page.getByTestId('adopt-result').first()).toBeEnabled();
}

test('Suggestions shows the conflict after a comparison and a visit to Ability', async ({page}) => {
  await page.setViewportSize({width:360,height:800});
  await calculateMaximum(page);
  const cards = suggestions(page).locator('>.result-browser');
  await cards.getByRole('checkbox').first().check();
  await cards.getByRole('checkbox').nth(1).check();
  await page.getByTestId('open-comparison').click();
  const comparison = page.getByTestId('program-comparison');
  await expect(comparison).toBeVisible();
  let creates = 0;
  page.on('request', request => {
    if (new URL(request.url()).pathname === '/api/v1/searches' && request.method() === 'POST') creates++;
  });
  await setEnabled(page,'T',true);
  for (let i=0;i<3;i++) await add(page,'1T');
  const release = page.getByRole('checkbox',{name:'Keep for suggestions · 3 · 1T'});
  for (const panel of ['program','ability'] as const) {
    await navigate(page,panel);
    if(panel==='program')await entryAction(page,'complete-program').click();
    else await navigate(page,'suggestions');
    await expect(release).toBeVisible();
    await expect(comparison).toBeHidden();
    await page.goBack();
    await expect(page.getByTestId('panel-'+panel)).toHaveAttribute('aria-current','page');
    await page.goForward();
    await expect(release).toBeVisible();
  }
  await release.click();
  await expect(release).not.toBeChecked();
  expect(creates).toBe(0);
});

test('three required Bronze spins have no solution until the duplicate requirements are released', async ({ page },info) => {
  for (const code of ['CCSp1', 'CCSp1', 'CCSp1']) await add(page, code);
  await entryAction(page,'complete-program').click();
  await page.getByTestId('calculate').click();
  await expect(suggestions(page)).toContainText(impossible, { timeout: 15000 });
  await expect(suggestions(page)).toContainText('Too many required spins');
  await expect(suggestions(page)).toContainText('The spin type repeats');
  await expect(suggestions(page)).not.toContainText(/spin-count|spin-distinct-abbreviation/);
  await expect(suggestions(page)).toContainText('3 · CCSp1');
  await expect(suggestions(page).getByRole('button',{name:'Review exclusions'})).toBeVisible();
  await expect(suggestions(page).getByRole('alert')).toHaveCount(0);
  await expect(page.getByTestId('search-maximum')).toHaveCount(0);
  await expect(page.getByTestId('adopt-result')).toHaveCount(0);

  await page.screenshot({path:info.outputPath('diagnostics.png'),fullPage:true});
  const rows = page.getByTestId('program-entry');
  const retained = await rows.first().getAttribute('data-entry-id');
  for (const index of [1, 2]) {await editProgram(page,index);await rows.nth(index).getByRole('checkbox').uncheck();}
  await calculateMaximum(page);
  await page.getByTestId('result-details').first().locator('summary').click();
  await page.getByTestId('adopt-result').first().click();
  await expect(rows.locator('code').filter({hasText:/^CCSp1$/})).toHaveCount(1);
  await page.locator(`[data-entry-id="${retained}"] .entry-line`).click();
  await expect(page.locator(`[data-entry-id="${retained}"]`).getByRole('checkbox')).toBeChecked();
  await expect(page.getByTestId('assessment')).toContainText('Construction complies');
});

test('infeasibility without diagnostics offers review and keeps the requirements',async({page})=>{
  for(let i=0;i<3;i++)await add(page,'CCSp1');
  await page.route('**/api/v1/searches/*/updates?*',async route=>{
    const response=await route.fetch();
    await route.fulfill({response,json:{...await response.json(),diagnostics:[]}});
  });
  await entryAction(page,'complete-program').click();
  await page.getByTestId('calculate').click();
  const area=suggestions(page);
  await expect(area).toContainText(impossible);
  await expect(area).not.toContainText('spin-count');
  await area.getByRole('button',{name:'Review exclusions'}).click();
  await expect(page.locator('#area-exclusions')).toBeVisible();
  await page.goBack();
  await expect(area.getByRole('button',{name:'Review exclusions'})).toBeFocused();
  await area.getByRole('button',{name:'Review ability'}).click();
  await expect(page.getByTestId('ability-jump')).toBeVisible();
  await page.goBack();
  await expect(area.getByRole('button',{name:'Review ability'})).toBeFocused();
  await expect(area).toContainText(impossible);
  await page.getByTestId('search-settings').click();
  await expect(page.getByRole('region',{name:'Keep for suggestions'}).getByRole('checkbox',{checked:true})).toHaveCount(3);
});

test('a rotation conflict identifies the required connection and permits correction', async ({ page }) => {
  await openAbility(page);
  await page.getByTestId('ability-jump').click();
  const mixed = page.getByRole('switch',{name:/mixed rotation/});
  await mixed.check();
  await openPicker(page);
  const builder = page.getByTestId('program-connection-builder');
  await builder.locator('summary').click();
  for (const code of ['1Lo', '1F']) {
    await builder.getByRole('button', { name: 'Next part: ' + code, exact: true }).click();
  }
  await builder.getByRole('button', { name: 'Add connection 1Lo+1F', exact: true }).click();
  await page.getByTestId('close-element-picker').click();
  await openAbility(page);await mixed.uncheck();
  await expect(page.getByTestId('assessment')).toContainText('Personal conflicts');
  await navigate(page,'program');
  await page.reload();
  for(const [lang,reason] of [['de','Verschiedene Drehrichtungen sind ausgeschaltet.'],['ru','Разные направления вращения отключены.'],['en','Mixed rotation directions are off.']] as const){
    await page.getByLabel('Language').selectOption(lang);
    await expect(page.getByTestId('assessment')).toContainText('1Lo+1F: '+reason);
    await expect(page.getByTestId('assessment')).not.toContainText('rotationPreference');
  }
  await navigate(page,'suggestions');
  await expect(page.getByTestId('calculate')).toBeDisabled();
  const area = suggestions(page);
  await expect(area.getByRole('alert')).toContainText('Check the retained elements and planning restrictions.');
  await expect(area).toContainText('1 · 1Lo+1F');
  await expect(area).toContainText('Mixed rotation directions are off.');
  await expect(area).not.toContainText(impossible);
  await expect(page.getByTestId('adopt-result')).toHaveCount(0);
  await openAbility(page);await page.getByTestId('ability-jump').click();await mixed.check();
  await calculateMaximum(page);
  await expect(area.getByRole('alert')).toHaveCount(0);
  await area.getByTestId('result-details').first().locator('summary').click();
  await expect(area.locator('details[open] ol').getByText('1Lo+1F', { exact: true })).toBeVisible();
});

test('a compared program preserves element values and requirements through adoption', async ({ page }) => {
  for (const code of ['CCSp1', 'CLSp1', 'ChSq1', '1F']) await add(page, code);
  await editProgram(page,3);
  await page.getByRole('button', { name: 'Remove · 4 · 1F', exact: true }).click();
  await calculateMaximum(page);
  const cards = suggestions(page).locator('[data-result-id]');
  const card = cards.filter({ has: page.getByText('1F+1Lo', { exact: true }) });
  await expect(page.getByTestId('search-maximum')).toContainText('10.30');
  await card.locator('summary').click();
  for (const [code, value, origin] of [
    ['CCSp1', '2.40', 'Retained'], ['CLSp1', '2.40', 'Retained'], ['ChSq1', '3.50', 'Retained'],
    ['1F+1Lo', '1.00', 'Added'], ['1F', '0.50', 'Added'], ['1Lo', '0.50', 'Added'],
  ]) {
    const row = card.getByRole('listitem').filter({ has: page.getByText(code, { exact: true }) });
    await expect(row.getByText(value, { exact: true })).toBeVisible();
    await expect(row.getByText(origin, { exact: true })).toBeVisible();
  }
  const order = await card.locator('code').allTextContents();
  await card.getByRole('checkbox').check();
  await cards.getByRole('checkbox',{checked:false}).first().check();
  await page.getByTestId('open-comparison').click();
  const comparison = page.getByTestId('program-comparison').locator('[data-result-id]').filter({has:page.getByText('1F+1Lo',{exact:true})});
  await comparison.locator('summary').click();
  await expect(comparison.locator('details code')).toHaveText(order);
  await comparison.locator('summary').click();
  await expect(comparison.locator('details')).toHaveJSProperty('open', false);
  const assessment = page.waitForResponse(r => r.url().endsWith('/api/v1/program-assessments') &&
    r.request().postDataJSON().submission === 'complete');
  await comparison.getByTestId('adopt-comparison').click();
  expect(await (await assessment).json()).toMatchObject({construction:'compliant', totalHundredths:1030});
  await expect(page.getByTestId('program-entry').locator('code')).toHaveText(order);
  await expect(page.getByTestId('assessment')).toContainText('10.30');
  await editProgram(page,order.indexOf('1F'));
  await page.getByRole('button', { name: 'Remove · '+(order.indexOf('1F')+1)+' · 1F', exact: true }).click();
  await expect(page.getByTestId('assessment')).toContainText('9.80');
  await expect(comparison.getByTestId('adopt-comparison')).toBeEnabled();
  await selectCategory(page,'Adult Silver');
  await expect(comparison.getByTestId('adopt-comparison')).toBeDisabled();
  await navigate(page,'suggestions');await expect(page.getByTestId('search-maximum')).toContainText('Outdated');
});

test('service errors explain why a new calculation is necessary and preserve the plan', async ({ page }) => {
  await add(page, 'CCSp1');
  const area = suggestions(page);
  // Inject transport replies only. The final calculation uses the real service.
  for (const [status, code, message] of [
    [503, 'search_capacity', 'The service is busy. This calculation has not started.'],
    [422, 'unsupported_search', 'This planning context does not support calculation.'],
    [503, 'service_unavailable', 'The service is unavailable.'],
    [500, 'internal_failure', 'The program could not be verified.'],
  ] as const) {
    await page.route('**/api/v1/searches', route => route.fulfill({ status, json: { code } }), { times: 1 });
    await navigate(page,'suggestions');await page.getByTestId('calculate').click();
    await expect(area.getByRole('alert')).toContainText(message);
    await expect(area).not.toContainText(impossible);
    await expect(page.getByTestId('adopt-result')).toHaveCount(0);
    await expect(page.getByTestId('program-entry')).toContainText('CCSp1');
    await expect(page.getByTestId('calculate')).toBeEnabled();
  }
  await calculateMaximum(page);
  await expect(area.getByRole('alert')).toHaveCount(0);
});

test('a rejected command keeps the confirmed program and permits a fresh calculation', async ({ page }) => {
  // Hold a real Bronze result in the collection phase. Simulate a command
  // that arrives after the service has already finished collecting.
  const updates = '**/api/v1/searches/*/updates?*';
  await page.route(updates, async route => {
    const response = await route.fetch();
    const update = await response.json();
    if (update.confirmedCount > 0) {
      update.status = 'running';
      update.phase = 'collecting';
    }
    await route.fulfill({ response, json: update });
  });
  await page.route('**/api/v1/searches/*/pause', route =>
    route.fulfill({ status: 409, json: { code: 'invalid_transition' } }), { times: 1 });
  await navigate(page,'suggestions');await page.getByTestId('calculate').click();
  const area = suggestions(page);
  await expect(area).toContainText('Maximum proved. Collecting alternatives', { timeout: 20000 });
  await expect(area).toContainText('Total unknown until collection finishes.');
  await page.getByTestId('collection-control').click();
  await expect(area.getByRole('alert')).toContainText('This action is unavailable');
  await expect(page.getByTestId('collection-control')).toHaveCount(0);
  await page.getByTestId('result-details').first().locator('summary').click();
  await page.getByTestId('adopt-result').first().click();
  await expect(page.getByTestId('assessment')).toContainText('10.30');
  await page.unroute(updates);
  await calculateMaximum(page);
  await expect(area.getByRole('alert')).toHaveCount(0);
});

test('Find suggestions opens conditions without starting a calculation for a populated program',async({page})=>{
  await add(page,'1F');
  const starts:string[]=[];
  page.on('request',req=>{
    if(req.url().endsWith('/searches/identity')||req.url().endsWith('/searches'))starts.push(req.method());
  });
  await entryAction(page,'complete-program').click();
  await expect(page.getByTestId('calculate')).toBeEnabled();
  expect(starts).toEqual([]);
  await page.goBack();
  await expect(page.getByTestId('complete-program')).toBeFocused();
  expect(starts).toEqual([]);
  await entryAction(page,'complete-program').click();
  await page.getByTestId('calculate').click();
  await expect(page.getByTestId('search-maximum')).toContainText('10.30');
  expect(starts).toEqual(['GET','POST']);
});
