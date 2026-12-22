import {renameProgram,saveVersion} from './picker';
import {selectCategory} from './category';
import {openPlanner} from './picker';
import {readFile} from 'node:fs/promises';
import {navigate} from './picker';
import {editProgram} from './picker';
import { openAbility } from './picker';
import type { Page } from '@playwright/test';
import { test, expect } from './search-fixture';
import { openPicker, setEnabled } from './picker';

async function add(page: Page, code: string) {
  await openPicker(page);
  await page.getByTestId('element-query').fill(code);
  if(code.includes('+'))await page.getByRole('button',{name:'Add connection '+code,exact:true}).click();
  else await page.getByTestId('add-' + code).click();
  await page.getByTestId('close-element-picker').click();
  // The dialog close handler restores focus before the next keyboard action.
  await expect(page.getByTestId('open-element-picker')).toBeFocused();
}

test.beforeEach(async ({ page }) => {
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
});

test('Senior credit follows the second solo 4T after a move', async ({ page }) => {
  await selectCategory(page,'Senior Women');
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

for(const category of ['Senior Women','Senior Men']){
 test(`${category} explains the 80 percent credit only on the second solo 3A`,async({page},info)=>{
  await selectCategory(page,category);
  const codes=['3A','3A','CCoSp4','FSSp2','StSq4','ChSq1','ChSp1'];
  for(const code of codes)await add(page,code);
  const rows=page.getByTestId('program-entry');
  const note=page.locator('.credit-note');
  // Communication 2786. 8.00 + 6.40 + 4.20 + 2.80 + 4.10 + 3.50 + 3.50 = 32.50. Rule 612 gives 80% for the second solo.
  await expect(page.getByTestId('assessment')).toContainText('32.50');
  for(const [index,value] of ['8.00','6.40','4.20','2.80','4.10','3.50','3.50'].entries())
   await expect(rows.nth(index).locator('.entry-line strong')).toHaveText(value);
  for(const [locale,text] of [
   ['de','Zweiter Solo-3A · 80 % von 8,00 = 6,40'],['ru','Второй сольный 3A · 80 % от 8,00 = 6,40'],['en','Second solo 3A · 80% of 8.00 = 6.40']
  ]){
   await page.getByLabel('Language').selectOption(locale);
   await expect(note).toHaveText([text]);
   await expect(rows.nth(1).locator('.credit-note')).toHaveText(text);
  }
  if(category==='Senior Women')await page.screenshot({path:info.outputPath('second-solo.png')});
  // A connection with 3A does not use the rule for two solos, in either order.
  await editProgram(page,1);
  await rows.nth(1).getByRole('button',{name:/^Replace/}).click();
  await page.getByTestId('element-query').fill('3A+1Lo');
  await page.getByRole('button',{name:'Replace 3A+1Lo',exact:true}).click();
  // 3A with 8.00 and 1Lo with 0.50.
  await expect(page.getByTestId('assessment')).toContainText('34.60');
  await expect(note).toHaveCount(0);
  await editProgram(page,1);
  await rows.nth(1).getByRole('button',{name:/^Move up/}).click();
  await expect(rows.first().locator('.entry-line strong')).toHaveText('8.50');
  await expect(rows.nth(1).locator('.entry-line strong')).toHaveText('8.00');
  await expect(note).toHaveCount(0);
 });
}

test('Bronze explains a duplicate spin and clears the finding after removal', async ({ page }) => {
  await selectCategory(page,'Adult Bronze');
  for (const code of ['1Lz', 'SSpB', 'ChSq1']) await add(page, code);
  await expect(page.getByTestId('assessment')).toContainText('5.40');
  await editProgram(page,1);
  await page.getByTestId('program-entry').nth(1).getByLabel('Level').selectOption({label:'SSp1'});
  await expect(page.getByTestId('assessment')).toContainText('5.70');
  await page.mouse.move(0,0);
  await page.screenshot({path:test.info().outputPath('edit.png'),fullPage:true});
  await page.locator('.entry-line').nth(1).click();
  const verdict = page.getByTestId('assessment');
  await expect(verdict).toContainText('Construction complies');
  await expect(verdict).toContainText('5.70');

  await page.mouse.move(0,0);
  await page.screenshot({path:test.info().outputPath('bronze.png')});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:test.info().outputPath('phone-plan.png')});
  await page.setViewportSize({width:1280,height:900});
  const spinRow=page.getByTestId('program-entry').nth(1).locator('.entry-line');
  await spinRow.click();
  await page.mouse.move(0,0);
  await page.screenshot({path:test.info().outputPath('row.png'),fullPage:true});
  await spinRow.click();
  await add(page, 'SSp1');
  await expect(verdict).toContainText('Construction breaks');
  await expect(verdict).toContainText('7.30');
  const findings = verdict.getByText(/Category findings/);
  await expect(verdict.getByText(/This spin type repeats/)).toBeVisible();
  await page.screenshot({path:test.info().outputPath('error.png')});
  await verdict.getByText('Rule and source').click();
  await expect(verdict).not.toContainText('spin-distinct-abbreviation');
  await expect(verdict).toContainText('p. 11 · Spin types and levels');
  await expect(verdict.getByRole('link', { name: /Open original source/ })).toBeVisible();

  await page.screenshot({path:test.info().outputPath('findings.png')});
  // Adult Bronze requires distinct spin abbreviations, regardless of level.
  const rows=page.getByTestId('program-entry');
  const replace=rows.last().getByRole('button',{name:'Replace · 4 · SSp1',exact:true});
  await expect(replace).toBeVisible();
  await replace.press('Enter');
  await page.keyboard.press('Escape');
  await expect(replace).toBeFocused();
  await expect(rows.locator('code')).toHaveText(['1Lz','SSp1','ChSq1','SSp1']);
  await replace.click();
  await page.getByRole('button',{name:'Replace SSpB',exact:true}).click();
  await expect(rows.last().locator('code')).toHaveText('SSpB');
  await expect(verdict.getByText(/This spin type repeats/)).toBeVisible();
  await editProgram(page,-1);
  await rows.last().getByRole('button',{name:'Remove · 4 · SSpB',exact:true}).click();
  await expect(verdict).toContainText('Construction complies');
  await expect(verdict).toContainText('5.70');
  await expect(findings).toHaveCount(0);
  await page.getByTestId('undo').click();
  await expect(rows.locator('code')).toHaveText(['1Lz','SSp1','ChSq1','SSpB']);
  await expect(verdict.getByText(/This spin type repeats/)).toBeVisible();
});

test('Bronze mixed directions add two compositions at the same maximum', async ({ page }) => {
  test.setTimeout(90000);
  await selectCategory(page,'Adult Bronze');
  for (const code of ['CCSp1', 'CLSp1', 'ChSq1']) await add(page, code);
  await renameProgram(page,'Winter');
  await expect(page.getByTestId('assessment')).toContainText('Credited BV 8.30');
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
    await expect(area.getByText('Numbered in order of arrival. All have the same BV.')).toHaveCount(0);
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
  await page.getByTestId('ability-jump').click();
  await page.getByRole('switch',{name:/mixed rotation/}).check();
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
  await selectCategory(page,'Adult Gold');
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
  await page.getByTestId('close-element-picker').click();
  await expect(page.getByTestId('assessment')).toContainText('2.25');
});

test('Silver automatically reports a missing spin without losing credit', async ({ page }) => {
  await selectCategory(page,'Adult Silver');
  await add(page, '1Lz');
  const verdict = page.getByTestId('assessment');
  await expect(verdict).toContainText('Incomplete');
  await expect(verdict).toContainText('Credited BV 0.60');
  await page.screenshot({path:test.info().outputPath('draft.png')});
  await expect(verdict).toContainText('Add a spin in one position without a flying entry.');
  await expect(page.getByTestId('program-entry').getByRole('button',{name:/Replace/})).toHaveCount(0);
  await add(page, 'SSpB');
  await expect(verdict).toContainText('Construction complies with category rules');
  await expect(verdict).toContainText('Credited BV 1.90');
  await page.getByLabel('Language').selectOption('de');
  await expect(verdict).toContainText('Basiswert 1,90');
  await expect(page.getByTestId('program-entry').locator('code')).toHaveText(['1Lz', 'SSpB']);
});

test('reset a connection and save an Axel sequence as one required entry', async ({ page }) => {
  await selectCategory(page,'Adult Gold');
  await openPicker(page);
  const builder = page.getByTestId('program-connection-builder');
  await builder.locator('summary').click();
  const next = (code: string) => builder.getByRole('button', { name: 'Next part: ' + code, exact: true });
  await next('1F').click();
  await builder.getByRole('button', { name: 'Undo last part' }).click();
  await page.getByTestId('element-query').fill('Lutz');
  await expect(next('1F')).toHaveCount(0);
  await next('1Lz').click();
  await next('1A').click();
  await expect(builder.getByText('Direct step into Axel assumed').first()).toBeVisible();
  await builder.getByRole('button', { name: 'Add connection 1Lz+1A+SEQ', exact: true }).click();
  await page.getByTestId('close-element-picker').click();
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
  await expect(page.getByTestId('program-entry').locator('strong')).toHaveText('—');
  await page.unroute(endpoint, rejectFirstEntry);
  await expect(assessment).not.toContainText('Construction breaks');
  await page.route(endpoint, route => route.abort(), { times: 1 });
  const retry = assessment.getByRole('button', { name: 'Try again' });
  await retry.click();
  await expect(assessment).toContainText('Assessment unavailable');
  await expect(page.getByTestId('program-entry').locator('code')).toHaveText('1Lz');
  await retry.click();
  await expect(assessment).toContainText('Construction complies with category rules');
  await expect(assessment).toContainText('Credited BV 0.60');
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
    await selectCategory(page,category);
    if(category.startsWith('Senior')){
      const id=category==='Senior Women'?'women':'men';
      await expect(page.getByTestId('category')).toHaveAttribute('value','isu-senior-2026-27-'+id+'-free');
    }
    for (const code of codes) await add(page, code);
    const verdict = page.getByTestId('assessment');
    await expect(verdict).toContainText('Construction complies with category rules');
    await expect(verdict.locator('strong')).toHaveText(total);
    await expect(verdict.getByText(/Personal conflicts/)).toHaveCount(0);
    const rows = page.getByTestId('program-entry');
    await expect(rows.locator('code')).toHaveText(codes);
    for (const [index, value] of credit.entries()) {
      await expect(rows.nth(index).getByText(value, { exact: true })).toBeVisible();
    }
    await saveVersion(page,'Example');
    await page.getByTestId('library-new').click();
    await page.getByRole('dialog',{name:'New program'}).getByRole('textbox').press('Enter');
    await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
    await navigate(page,'library');
    const saved=page.getByTestId('library-program').filter({hasText:'Example'});
    await expect(saved).toContainText(category);
    await expect(saved).toContainText('Credited BV: '+total);
    await expect(saved).not.toContainText('Category findings');
    await expect(saved).not.toContainText('Personal conflicts');
  });
}
test('Bronze excess follows the component in skating order',async({page})=>{
  // Adult July 16 pp. 4, 11. Rule 612 p. 71 deletes only the extra jump.
  // Communication 2786 p. 2 gives 1T .40, 1Lz .60 and 1Lo .50.
  const rows=page.getByTestId('program-entry');
  const result=page.getByTestId('assessment');
  for(const code of ['1T','1Lz+1T','1T'])await add(page,code);
  await expect(result).toContainText('1.40');
  await expect(rows.locator('strong')).toHaveText(['0.40','1.00','0.00']);
  await expect(rows.locator('.entry-finding')).toHaveCount(1);
  await expect(rows.last().locator('mark')).toHaveText('1T');
  await rows.nth(1).locator('.entry-line').press('Enter');
  await rows.nth(1).getByRole('button',{name:/Move down/}).press('Enter');
  await expect(rows.locator('code')).toHaveText(['1T','1T','1Lz+1T']);
  await expect(rows.locator('strong')).toHaveText(['0.40','0.40','0.60']);
  await expect(result).toContainText('1.40');
  await expect(rows.locator('.entry-finding')).toHaveCount(1);
  await expect(rows.last().locator('mark')).toHaveText('1T');
  const source=result.getByText('Rule and source');
  await source.press('Enter');
  await expect(source).toBeFocused();
  expect(await source.evaluate(summary=>{
    const style=getComputedStyle(summary);
    const outline=summary.getBoundingClientRect().bottom+parseFloat(style.outlineOffset)+parseFloat(style.outlineWidth);
    return summary.nextElementSibling!.getBoundingClientRect().top-outline;
  })).toBeGreaterThan(0);
  await expect(result).toContainText('Extra jump · 3 · 1T');
  await expect(result).toContainText('Rule 612');
  await expect(result).toContainText('16 July 2026');
  await expect(result.getByRole('link').last()).toHaveAttribute('href',/2026-FS/);
  await page.screenshot({path:'test-results/connection-repetition.png',fullPage:true});
  const replace=rows.last().getByRole('button',{name:/Replace/});
  await replace.press('Enter');
  await page.goBack();
  await expect(replace).toBeFocused();
  await replace.click();
  await page.getByTestId('element-query').fill('1Lz+1Lo');
  await page.getByRole('button',{name:'Replace 1Lz+1Lo',exact:true}).click();
  await expect(rows.locator('code')).toHaveText(['1T','1T','1Lz+1Lo']);
  await expect(rows.locator('strong')).toHaveText(['0.40','0.40','1.10']);
  await expect(result).toContainText('1.90');
  await expect(result).not.toContainText('Category findings');
  await expect(rows.locator('mark,.entry-finding')).toHaveCount(0);
});

test('Bronze reports one repetition for three toe loops after navigation', async ({page})=>{
  // ISU Adult 2026/27 Bronze permits two occurrences of the same listed jump.
  const result=page.getByTestId('assessment');
  await add(page,'1T');
  await add(page,'1T');
  await expect(result).toContainText('0.80');
  await expect(result).not.toContainText('Category findings');
  await add(page,'1T');
  await expect(result).toContainText('Category findings (1)');
  const explanation=page.getByText('Toe loop (1T) occurs 3 times. Replace a repeated jump.');
  await expect(explanation).toBeVisible();
  const rows=page.getByTestId('program-entry');
  await expect(rows.locator('mark')).toHaveCount(1);
  await expect(rows.last().locator('mark')).toHaveText('1T');
  await expect(rows.locator('strong')).toHaveText(['0.40','0.40','0.00']);
  await expect(result).toContainText('0.80');
  await page.screenshot({path:'test-results/toe-repetition.png',fullPage:true});
  await expect(result).toContainText('Construction breaks');
  await expect(result).not.toContainText(/Draft|complies|No additional/);
  await navigate(page,'library');
  await expect(page.getByTestId('library-draft').getByText('Adult Bronze')).toBeVisible();
  await navigate(page,'program');
  await expect(explanation).toBeVisible();
  await expect(page.getByLabel('Check as a complete program')).toHaveCount(0);
  await result.getByText('Rule and source').click();
  await expect(result).not.toContainText('jump-repetition');
  await expect(result).toContainText('Maximum 2');
  const reference=result.locator('details');
  for(const [lang,date,location,creditDate,credit] of [
    ['en','16 July 2026','p. 11 · Each listed jump can occur at most twice.','12 June 2026','Rule 612, p. 71'],
    ['de','16. Juli 2026','S. 11 · Jeder gelistete Sprung ist höchstens zweimal erlaubt.','12. Juni 2026','Regel 612, S. 71'],
    ['ru','16 июля 2026','с. 11 · Каждый прыжок из списка разрешён не более двух раз.','12 июня 2026','Правило 612, с. 71']
  ]){
    await page.getByLabel('Language').selectOption(lang);
    for(const text of ['International Adult Figure Skating Competitions Technical Announcement',date,location,'ISU Sports Rules — Figure Skating',creditDate,credit])
      await expect(reference).toContainText(text);
    await expect(reference.getByRole('link').first()).toHaveAttribute('href','https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Fansite/Figure-Skating/2026-2027/Events/Adult-Skating/Documents/IAFSC-Technical-Announcement---2026-27--1--1786956273-6936.pdf');
    await expect(reference.getByRole('link').last()).toHaveAttribute('href','https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Governance/Isu-Regulations/2026-FS---Pair-Sports-Rules-FINAL-20260513-1778685370-9916.pdf');
  }
});

test('a late complete response cannot replace the edited draft',async({page})=>{
  let release!:()=>void;
  const gate=new Promise<void>(resolve=>release=resolve);
  await page.route('**/api/v1/program-assessments',async route=>{
    if(route.request().postDataJSON().entries.length!==1)return route.continue();
    const response=await route.fetch();
    await gate;
    await route.fulfill({response});
  });
  const result=page.getByTestId('assessment');
  const first=page.waitForRequest(r=>r.url().endsWith('program-assessments')&&r.postDataJSON().entries.length===1);
  await add(page,'1T');
  await first;
  await expect(result).toContainText('Assessing');
  await add(page,'1T');
  await expect(result).toContainText('Construction complies with category rules');
  await expect(result).toContainText('Credited BV 0.80');
  const late=page.waitForResponse(r=>r.url().endsWith('program-assessments')&&r.request().postDataJSON().submission==='complete');
  release();
  await (await late).finished();
  await expect(result).toContainText('Construction complies with category rules');
  await expect(result).toContainText('Credited BV 0.80');
});

test('a restored personal conflict preserves Bronze compliance and credit',async({page})=>{
  for(const code of ['1Lz','SSp1','ChSq1'])await add(page,code);
  await expect(page.getByTestId('assessment')).toContainText('5.70');
  await page.evaluate(()=>{
    const key='skating-c2-workspace';
    const saved=JSON.parse(localStorage.getItem(key)!);
    saved.personalLimits.jumps.Lz={enabled:false};
    localStorage.setItem(key,JSON.stringify(saved));
  });
  await page.reload();
  await navigate(page,'program');
  const result=page.getByTestId('assessment');
  await expect(result).toContainText('Personal conflicts (1)');
  await expect(result).toContainText('Construction complies with category rules');
  await expect(result).toContainText('Credited BV 5.70');
  await expect(result).not.toContainText('Category findings');
  await navigate(page,'library');
  await expect(page.getByText('Personal conflicts: 1',{exact:true})).toBeVisible();
  await expect(page.getByTestId('library-draft')).not.toContainText('Category findings');
  await expect(page.getByText('Credited BV: 5.70',{exact:true})).toBeVisible();
});

test.describe('phone checks',()=>{
  test.use({hasTouch:true});
  test('localized check results and original links stay readable',async({page})=>{
    for(const code of ['1T','1T','1T','1T'])await add(page,code);
    const result=page.getByTestId('assessment');
    // Four 1T entries also exceed Rule 612 (pp. 70–71): three jumps of one kind.
    await expect(result).toContainText('Category findings (2)');
    await navigate(page,'library');
    await expect(page.getByText('Category findings: 2',{exact:true})).toBeVisible();
    await navigate(page,'program');
    await expect(result).toContainText('Maximum 3');
    await expect(result.getByText(/Toe loop .* occurs 4 times/)).toBeVisible();
    await page.getByLabel('Language').selectOption('de');
    await page.setViewportSize({width:360,height:800});
    for(const [lang,mode,details,label,jump] of [
      ['de','Regelverstoß','Regel und Quelle','Originalquelle öffnen','Toeloop'],
      ['en','Construction breaks','Rule and source','Open original source','Toe loop'],
      ['ru','Построение нарушает','Правило и источник','Открыть оригинал источника','Тулуп']
    ] as const){
      await page.getByLabel('Language').selectOption(lang);
      await expect(result).toContainText(mode);
      for(const maximum of [2,3]){
        const label={en:'Maximum',de:'Maximal',ru:'Максимум'}[lang];
        await expect(result.getByText(label+' '+maximum,{exact:true})).toBeVisible();
      }
      await expect(result).toContainText(jump+' (1T)');
      const source=result.getByText(details,{exact:true}).first();
      await source.tap();
      const link=result.getByRole('link',{name:new RegExp('^'+label+': ')}).first();
      await expect(link).toBeVisible();
      for(const [width,height] of [[320,568],[360,800],[390,844],[844,390],[1280,800]] as const){
        await page.setViewportSize({width,height});
        await link.evaluate(el=>el.scrollIntoView({block:'center'}));
        expect(await result.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
        for(const target of [source,link,page.locator('.entry-line').first()]){
          const box=(await target.boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x+box.width).toBeLessThanOrEqual(width);
          await target.tap({trial:true});
        }
      }
      await source.press('Enter');
    }
  });
});
test('Gold counts three jumps of one kind across rotation classes',async({page})=>{
  // Rule 612 p. 71 and SOV 2786 p. 2. Only the fourth toe loop loses credit.
  await selectCategory(page,'Adult Gold');
  for(const code of ['1T','1T','2T','2T'])await add(page,code);
  const rows=page.getByTestId('program-entry');
  await expect(rows.locator('strong')).toHaveText(['0.40','0.40','1.30','0.00']);
  await expect(rows.locator('mark')).toHaveCount(1);
  await expect(rows.last().locator('mark')).toHaveText('2T');
  const result=page.getByTestId('assessment');
  await expect(result).toContainText('Maximum 3');
  await expect(result).toContainText('Extra jump · 4 · 2T');
  const rule=result.getByRole('listitem').filter({hasText:'Maximum 3'});
  await rule.getByText('Rule and source').click();
  await expect(rule).toContainText('Rule 612');
  await expect(rule).not.toContainText('isu-sports');
  await page.screenshot({path:'test-results/gold-repetition.png',fullPage:true});
});

test('Senior marks the second execution of the third repeated triple',async({page})=>{
  // Sports Rules 2026 Rule 612 p. 71. A and T already use both repeats.
  await selectCategory(page,'Senior Women');
  for(const code of ['3A','3A','3T','3T','3S','3S'])await add(page,code);
  const rows=page.getByTestId('program-entry');
  await expect(rows.locator('mark')).toHaveCount(1);
  await expect(rows.last().locator('mark')).toHaveText('3S');
  const result=page.getByTestId('assessment');
  await expect(result).toContainText('Extra jump · 6 · 3S');
  await expect(result).toContainText('Only two different triples, quads or quints can repeat');
  await expect(result).not.toContainText('occurs 2 times');
  await page.screenshot({path:'test-results/senior-repetition.png',fullPage:true});
});

test('Senior keeps exact and same-kind repetitions on the same jump distinct',async({page})=>{
  // Rule 612, pp. 70–71. The third 3T and the fourth toe loop are both row 4.
  await selectCategory(page,'Senior Women');
  const response=page.waitForResponse(r=>r.url().endsWith('program-assessments')&&r.request().postDataJSON().entries.length===4);
  for(const code of ['2T','3T','3T','3T'])await add(page,code);
  const assessment=await (await response).json();
  const repetitions=assessment.categoryFindings.filter((f:{ruleId:string})=>f.ruleId==='senior-repetition');
  expect(repetitions).toHaveLength(2);
  expect(repetitions[0].entryId).toBe(repetitions[1].entryId);
  const result=page.getByTestId('assessment');
  await expect(result.getByText('Toe loop (3T) occurs 3 times. Replace a repeated jump.')).toBeVisible();
  await expect(result.getByText('Rows 2, 3, 4',{exact:true})).toBeVisible();
  await expect(result.getByText('Replace one jump of this kind (Toe loop). All rotation counts contribute to this limit.')).toBeVisible();
  await expect(result.getByText('Rows 1, 2, 3, 4',{exact:true})).toBeVisible();
  await expect(result).toContainText('Construction breaks');
  await expect(result).toContainText('Axel-type jump');
  await expect(result.getByText('Add ChSp1.',{exact:true})).toHaveCount(1);
  await expect(result.getByRole('button',{name:'Choose ChSp1'})).toHaveCount(1);
  await expect(result).toContainText('Add a combination spin.');
  await expect(result).toContainText('Add a flying spin.');
  await expect(result.getByRole('listitem').first()).toContainText('Toe loop');
  await expect(result.getByRole('listitem').filter({hasText:'Rows 2, 3, 4'})).toContainText('Maximum 2');
  await expect(result).not.toContainText('senior-repetition');
  const kind=result.getByRole('listitem').filter({hasText:'Maximum 3'});
  await kind.getByText('Rule and source').click();
  await expect(kind.getByRole('link')).toHaveAttribute('href',/2026-FS/);
  await expect(result).toContainText('compounds, Euler and repetitions');
});

test('replacing one affected connection keeps the other finding and all occurrence identities',async({page})=>{
  // Adult Bronze counts listed jumps in combinations toward the two-jump repetition limit.
  for(const code of ['1T','1Lz+1T','1T','SSp1','SSp1'])await add(page,code);
  const rows=page.getByTestId('program-entry');
  const ids=()=>rows.evaluateAll(items=>items.map(row=>row.dataset.entryId));
  const before=await ids();
  const result=page.getByTestId('assessment');
  await expect(result).toContainText('Toe loop (1T) occurs 3 times');
  await expect(result).toContainText('This spin type repeats');
  await editProgram(page,1);
  await rows.nth(1).getByRole('checkbox').uncheck();
  await rows.nth(1).locator('.entry-line').click();
  await rows.nth(1).getByRole('button',{name:'Replace · 2 · 1Lz+1T',exact:true}).click();
  await page.getByTestId('element-query').fill('1Lz+1Lo');
  await page.getByRole('button',{name:'Replace 1Lz+1Lo',exact:true}).click();
  await expect(rows.locator('code')).toHaveText(['1T','1Lz+1Lo','1T','SSp1','SSp1']);
  await expect(result).toContainText('This spin type repeats');
  await expect(result).not.toContainText('Toe loop (1T) occurs');
  await expect(rows.getByRole('button',{name:/^Replace/})).toHaveCount(2);
  expect(await ids()).toEqual(before);
  await editProgram(page);
  for(let i=0;i<5;i++)await expect(rows.nth(i).getByRole('checkbox',{includeHidden:true})).toBeChecked({checked:i!==1});
});

// Adult announcement (16 July 2026), Senior Rule 612 (12 June 2026).
// The second Senior Axel still satisfies the requirement after the first removal.
for(const {category,codes,total} of examples){
  test(`${category} checks the jump limit and each missing role`,async({page})=>{
    await selectCategory(page,category);
    for(const code of codes)await add(page,code);
    const verdict=page.getByTestId('assessment');
    const rows=page.getByTestId('program-entry');
    await expect(verdict.locator('strong')).toHaveText(total);
    const roles:Record<string,string>={
      CCoSp3:'combination spin',CCoSp4:'combination spin',FSSp2:'flying spin',
      ChSp1:'ChSp1',SSpB:'spin in one position',StSq4:'step sequence',ChSq1:'ChSq1',
      '1A':'Axel-type jump','3A':'Axel-type jump'
    };
    const senior=category.startsWith('Senior');
    const four=category==='Adult Silver'||category==='Adult Bronze';
    for(const code of new Set(codes)){
      if(four && !(category==='Adult Silver' && code==='SSpB'))continue;
      if(!senior && ['StSq4','ChSq1'].includes(code))continue;
      if(!roles[code])continue;
      const count=codes.filter(c=>c===code).length;
      for(let i=0;i<count;i++){
        const line=rows.filter({has:page.getByText(code,{exact:true})}).first().locator('.entry-line');
        if(await line.getAttribute('aria-expanded')!=='true')await line.click();
        await rows.filter({has:page.getByText(code,{exact:true})}).first().getByRole('button',{name:/Remove/}).click();
        if(i+1<count)await expect(verdict).toContainText('Construction complies');
      }
      await expect(verdict).toContainText('Incomplete');
      await expect(verdict).toContainText(roles[code]!);
      for(let i=0;i<count;i++)await page.getByTestId('undo').click();
      await expect(rows.locator('code')).toHaveText(codes);
      await expect(verdict).toContainText('Construction complies');
    }
    const extra=four?['1T','1S','1F']:['1T','1S','1F','1Lo'];
    for(const code of extra)await add(page,code);
    await expect(verdict).toContainText('Construction complies');
    await add(page,'1Lz');
    await expect(verdict).toContainText('Construction breaks');
    await expect(verdict).toContainText('Reduce the number of elements');
  });
}
for(const complete of [false,true]){
  test(`legacy complete=${complete} checks the draft and version without writing`,async({page})=>{
    await selectCategory(page,'Adult Silver');
    await add(page,'1Lz');
    await expect(page.getByTestId('assessment')).toContainText('0.60');
    await saveVersion(page,'Winter');
    await expect(page.getByTestId('library-program')).toContainText('Winter');
    await page.evaluate(complete=>{
      const w=JSON.parse(localStorage['skating-c2-workspace']);
      const library=JSON.parse(localStorage['skating-c2-library']);
      w.complete=complete;
      library.programs[0].versions[0].workspace.complete=complete;
      library.activeId=null;
      localStorage['skating-c2-workspace']=JSON.stringify(w,null,2);
      localStorage['skating-c2-library']=JSON.stringify(library,null,2);
    },complete);
    const saved=()=>page.evaluate(()=>[localStorage['skating-c2-workspace'],localStorage['skating-c2-library']]);
    const original=await saved();
    await page.reload();
    await expect(page.getByTestId('library-program')).toContainText('Credited BV: 0.60');
    await navigate(page,'program');
    await expect(page.getByTestId('assessment')).toContainText('Incomplete');
    expect(await saved()).toEqual(original);
    await add(page,'SSpB');
    await page.getByTestId('undo').click();
    await expect(page.getByTestId('assessment')).toContainText('Incomplete');
  });
}

test('an ignored Bronze Waltz has known zero credit',async({page})=>{
  await add(page,'W');
  await expect(page.getByTestId('assessment').locator('strong')).toHaveText('0.00');
  await expect(page.getByTestId('program-entry').locator('strong')).toHaveText('0.00');
});

test('training and text export distinguish pending and failed checks',async({page})=>{
  let release!:()=>void;
  const gate=new Promise<void>(resolve=>release=resolve);
  await page.route('**/api/v1/program-assessments',async route=>{
    if(!route.request().postDataJSON().entries.length)return route.continue();
    await gate;
    await route.abort();
  });
  await add(page,'1Lz');
  await page.getByTestId('program-menu').click();
  await page.getByTestId('open-training').click();
  async function check(status:string){
    await expect(page.locator('.sheet')).toContainText(status);
    await expect(page.locator('.sheet .total strong')).toHaveText('—');
    const file=page.waitForEvent('download');
    await page.getByTestId('download-plan').click();
    const text=await readFile(await (await file).path(),'utf8');
    expect(text).toContain(status);
    expect(text).toMatch(/1Lz  Lutz  —\n\nBase value —$/);
    await page.emulateMedia({media:'print'});
    await expect(page.locator('.sheet li')).toContainText('Lutz');
    await expect(page.locator('.sheet li strong')).toHaveText('—');
    await expect(page.locator('.sheet .total strong')).toHaveText('—');
    await page.emulateMedia({media:'screen'});
  }
  try{await check('Assessing…');}finally{release();}
  await check('Assessment unavailable');
});
