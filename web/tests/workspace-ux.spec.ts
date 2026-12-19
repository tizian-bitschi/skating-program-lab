import { openAbility, openPicker, navigate } from './picker';
import { test, expect } from '@playwright/test';

test('phone history restores focus and reading position without restarting the search', async ({page}) => {
  const phone = {width: 390, height: 844};
  await page.setViewportSize(phone);
  await page.goto('/');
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
  await page.goto('/');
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
  await page.goto('/');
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
  await page.goto('/');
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
