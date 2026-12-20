import {navigate} from './picker';
import {editProgram} from './picker';
import { openAbility } from './picker';
import type { Page } from '@playwright/test';
import { test, expect } from './search-fixture';
import { openPicker, setEnabled } from './picker';

async function add(page: Page, code: string) {
  await openPicker(page);
  await page.getByTestId('element-query').fill(code);
  await page.getByTestId('add-' + code).click();
  // The dialog close handler restores focus before the next keyboard action.
  await expect(page.getByTestId('open-element-picker')).toBeFocused();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Language').selectOption('en');
});

test('Senior credit follows the second solo 4T after a move', async ({ page }) => {
  await page.getByLabel('Category').selectOption({ label: 'Senior Women' });
  await add(page, '4T');
  await add(page, '4T');
  const rows = page.getByTestId('program-entry');
  const firstId = await rows.first().getAttribute('data-entry-id');
  expect(firstId).toBeTruthy();

  // Rule 612 and Communication 2786. A second solo 4T earns 80% of 9.50.
  async function checkCredit() {
    await expect(page.getByTestId('assessment')).toContainText('17.10');
    await expect(rows.nth(0).getByText('9.50', { exact: true })).toBeVisible();
    await expect(rows.nth(1).getByText('7.60', { exact: true })).toBeVisible();
  }
  await checkCredit();
  await editProgram(page);
  await rows.first().getByRole('button', { name: 'Move down' }).click();
  await expect(rows.last()).toHaveAttribute('data-entry-id', firstId!);
  await checkCredit();
});

test('Bronze explains a duplicate spin and clears the finding after removal', async ({ page }) => {
  await page.getByLabel('Category').selectOption({ label: 'Adult Bronze' });
  for (const code of ['1Lz', 'SSp1', 'ChSq1']) await add(page, code);
  await page.getByLabel('Check as a complete program', { exact: true }).check();
  const verdict = page.getByTestId('assessment');
  await expect(verdict).toContainText('Construction complies');
  await expect(verdict).toContainText('5.70');

  await add(page, 'SSp1');
  await expect(verdict).toContainText('Construction breaks');
  await expect(verdict).toContainText('7.30');
  const findings = verdict.getByText(/Category findings/);
  await findings.click({ timeout: 5000 });
  await expect(verdict.getByText(/This spin occurs twice/)).toBeVisible();
  await verdict.getByText('spin-distinct-abbreviation', { exact: true }).click();
  await expect(verdict.getByText('SSp1', { exact: true })).toBeVisible();
  await expect(verdict.getByRole('link', { name: /Open original source/ })).toBeVisible();

  await editProgram(page);
  await page.getByTestId('program-entry').last().getByRole('button', { name: 'Remove' }).click();
  await expect(verdict).toContainText('Construction complies');
  await expect(verdict).toContainText('5.70');
  await expect(findings).toHaveCount(0);
});

test('Bronze mixed directions add two compositions at the same maximum', async ({ page }) => {
  test.setTimeout(90000);
  await page.getByLabel('Category').selectOption({ label: 'Adult Bronze' });
  for (const code of ['CCSp1', 'CLSp1', 'ChSq1']) await add(page, code);
  await page.locator('.work-title input').fill('Winter');
  await expect(page.getByTestId('assessment')).toContainText('Credited BV: 8.30');
  for (const form of ['T', 'S', 'Lz', 'W']) await setEnabled(page, form, false);

  const ids = await page.getByTestId('program-entry').evaluateAll(rows => rows.map(row=>row.dataset.entryId));
  expect(ids).toHaveLength(3);
  // Adult Bronze 2026/27 and Communication 2786. 2 × 2.40 + 3.50 = 8.30.
  // Only 1F and 1Lo remain, each at most twice. 4 × 0.50 adds 2.00.
  // A second jump must be a Loop unless mixed directions are enabled.
  // Two Flips and two Loops, with at most one two-jump combination.
  // Compare whole elements independent of delivery order and skating order.
  const same = ['1F 1F 1Lo 1Lo', '1F 1F+1Lo 1Lo', '1F 1F 1Lo+1Lo'];
  const mixed = [...same, '1F+1F 1Lo 1Lo', '1F 1Lo 1Lo+1F'];
  async function checkPrograms(expected: string[]) {
    await navigate(page,'suggestions');await page.getByTestId('calculate').click();
    const area = page.locator('.planning-search');
    await expect(area).toContainText('All highest-value variants found.', { timeout: 30000 });
    await expect(page.getByTestId('search-maximum')).toContainText('10.30');
    await expect(area.getByText('Confirmed programs: ' + expected.length, {exact:true})).toBeVisible();
    await expect(area.getByText('Numbered in order of arrival. All have the same BV.')).toBeVisible();
    await expect(page.getByTestId('search-maximum')).toContainText('+2.00 BV vs. Winter (8.30 BV)');
    const cards = area.locator('[data-result-id]');
    await expect(cards).toHaveCount(expected.length);
    const jumps = await cards.evaluateAll(nodes => nodes.map(node =>
      Array.from(node.querySelectorAll('code'), code => code.textContent!.trim())
        .filter(code => code.startsWith('1')).sort().join(' ')
    ));
    expect(jumps.sort()).toEqual([...expected].sort());
  }
  await checkPrograms(same);
  await openAbility(page);
  await page.getByText('More options', { exact: true }).click();
  await page.getByRole('switch').check();
  await navigate(page,'suggestions');await expect(page.getByTestId('search-stale')).toBeVisible();
  await checkPrograms(mixed);
  const chosen = page.locator('[data-result-id]').filter({has:page.getByText('1F+1F',{exact:true})});
  await chosen.locator('summary').click();
  const assessment = page.waitForResponse(r=>r.url().endsWith('/api/v1/program-assessments') &&
    r.request().postDataJSON().submission==='complete');
  await chosen.getByTestId('adopt-result').click();
  expect(await (await assessment).json()).toMatchObject({construction:'compliant', totalHundredths:1030});
  for (const id of ids) await expect(page.locator('[data-entry-id="'+id+'"]')).toBeVisible();
});

test('a named spin search respects the level limit and preserves reduced values', async ({ page }) => {
  await page.getByLabel('Category').selectOption({ label: 'Adult Gold' });
  await openAbility(page,'CCoSp');
  const limit = page.getByTestId('fader-CCoSp');
  await expect(limit).toHaveAttribute('aria-valuetext', 'Maximum: 3');
  await openPicker(page);
  const query = page.getByTestId('element-query');
  await query.fill('combination spin');
  const choices = page.getByTestId('repertoire').getByRole('listitem');
  for (const [code, bv] of [['CCoSp3', '3.60'], ['CCoSp3V', '2.70']]) {
    const row = choices.filter({ has: page.getByTestId('add-' + code) });
    await expect(row.getByText(bv, { exact: true })).toBeVisible();
  }
  await page.getByTestId('close-element-picker').click();
  await expect(page.getByTestId('program-entry')).toHaveCount(0);
  await openAbility(page,'CCoSp');await limit.press('ArrowLeft');
  await openPicker(page);
  await expect(page.getByTestId('add-CCoSp3')).toHaveCount(0);
  await expect(page.getByTestId('add-CCoSp3V')).toHaveCount(0);
  await page.getByTestId('add-CCoSp2V').click();
  await expect(page.getByTestId('assessment')).toContainText('2.25');
});

test('a Silver draft keeps its credit when a missing role becomes a violation', async ({ page }) => {
  await page.getByLabel('Category').selectOption({ label: 'Adult Silver' });
  await add(page, '1Lz');
  const verdict = page.getByTestId('assessment');
  await expect(verdict).toContainText('Draft · Credited BV: 0.60');
  await page.getByLabel('Check as a complete program').check();
  await expect(verdict).toContainText('Construction breaks category rules · Credited BV: 0.60');
  await add(page, 'SSpB');
  await expect(verdict).toContainText('Construction complies with category rules · Credited BV: 1.90');
  await page.getByLabel('Language').selectOption('de');
  await expect(verdict).toContainText('Basiswert: 1,90');
  await expect(page.getByTestId('program-entry').locator('code')).toHaveText(['1Lz', 'SSpB']);
});

test('reset a connection and save an Axel sequence as one required entry', async ({ page }) => {
  await page.getByLabel('Category').selectOption({ label: 'Adult Gold' });
  await openPicker(page);
  const builder = page.getByTestId('program-connection-builder');
  await builder.locator('summary').click();
  const next = (code: string) => builder.getByRole('button', { name: 'Next part: ' + code, exact: true });
  await next('1F').click();
  await builder.getByRole('button', { name: 'Start again' }).click();
  await builder.getByRole('searchbox').fill('Lutz');
  await expect(next('1F')).toHaveCount(0);
  await next('1Lz').click();
  await next('1A').click();
  await expect(builder.getByText('Direct step into Axel assumed').first()).toBeVisible();
  await builder.getByRole('button', { name: 'Add connection 1Lz+1A+SEQ', exact: true }).click();
  const row = page.getByTestId('program-entry');
  await expect(row).toHaveCount(1);
  await editProgram(page);
  await expect(row.getByRole('checkbox')).toBeChecked();
  await expect(page.getByTestId('assessment')).toContainText('1.70');
  await page.reload();
  await expect(row.locator('code')).toHaveText('1Lz+1A+SEQ');
  await expect(page.getByTestId('assessment')).toContainText('1.70');
});

test('assessment errors preserve the plan and retry restores the credited value', async ({ page }) => {
  const assessment = page.getByTestId('assessment');
  await expect(assessment).toHaveCount(0);
  const endpoint = '**/api/v1/program-assessments';
  // An empty assessment can still be in flight when the editor opens.
  const rejectFirstEntry = (route: import('@playwright/test').Route) =>
    route.request().postDataJSON().entries.length === 1
      ? route.fulfill({ status: 422, json: { code: 'assessment_input_unavailable' } })
      : route.continue();
  await page.route(endpoint, rejectFirstEntry);
  await add(page, '1Lz');
  await expect(assessment).toContainText('Input cannot be assessed');
  await page.unroute(endpoint, rejectFirstEntry);
  await expect(assessment).not.toContainText('Construction breaks');
  await page.route(endpoint, route => route.abort(), { times: 1 });
  const retry = assessment.getByRole('button', { name: 'Try again' });
  await retry.click();
  await expect(assessment).toContainText('Assessment unavailable');
  await expect(page.getByTestId('program-entry').locator('code')).toHaveText('1Lz');
  await retry.click();
  await expect(assessment).toContainText('Draft · Credited BV: 0.60');
});

// The examples in docs/guide/categories.md use the published table values.
// Check every row as well as the total. Equal totals can hide incorrect credit.
const senior = {
  codes: ['3A', '3A', 'CCoSp4', 'FSSp2', 'StSq4', 'ChSq1', 'ChSp1'],
  credit: ['8.00', '6.40', '4.20', '2.80', '4.10', '3.50', '3.50'],
  total: '32.50',
};
const examples = [
  { category: 'Adult Bronze', codes: ['1Lz', 'SSpB', 'ChSq1'],
    credit: ['0.60', '1.30', '3.50'], total: '5.40' },
  { category: 'Adult Silver', codes: ['1A', 'CCoSp2', 'SSpB', 'ChSq1'],
    credit: ['1.10', '3.00', '1.30', '3.50'], total: '8.90' },
  { category: 'Adult Gold', codes: ['2Lo', 'CCoSp3', 'FSSp2', 'StSq2', 'ChSp1'],
    credit: ['1.70', '3.60', '2.80', '2.70', '3.50'], total: '14.30' },
  { category: 'Adult Masters', codes: ['1A', 'CCoSp4', 'FSSp2', 'StSq4', 'ChSp1'],
    credit: ['1.10', '4.20', '2.80', '4.10', '3.50'], total: '15.70' },
  { category: 'Senior Women', ...senior },
  { category: 'Senior Men', ...senior },
];

for (const { category, codes, credit, total } of examples) {
  test(`${category} shows the guide example with the correct credit for each entry`, async ({ page }) => {
    await page.getByLabel('Category').selectOption({ label: category });
    for (const code of codes) await add(page, code);
    await page.getByLabel('Check as a complete program').check();
    const verdict = page.getByTestId('assessment');
    await expect(verdict).toContainText('Construction complies with category rules');
    await expect(verdict.locator('strong')).toHaveText(total);
    await expect(verdict.getByText(/Personal conflicts/)).toHaveCount(0);
    const rows = page.getByTestId('program-entry');
    await expect(rows.locator('code')).toHaveText(codes);
    for (const [index, value] of credit.entries()) {
      await expect(rows.nth(index).getByText(value, { exact: true })).toBeVisible();
    }
  });
}
