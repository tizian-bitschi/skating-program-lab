import {openPlanner} from './picker';
import {navigate} from './picker';
import { openAbility } from './picker';
import {openPicker} from './picker';
import {test,expect} from '@playwright/test';

test('desktop gives the program, suggestions and exclusions separate pages with one scroll',async({page})=>{
 await page.setViewportSize({width:1280,height:800});await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 for(const code of ['1Lz','SSp1','ChSq1']){await openPicker(page);await page.getByTestId('element-query').fill(code);await page.getByTestId(`add-${code}`).click();}
 await page.getByText('Check as a complete program',{exact:true}).click();await expect(page.getByTestId('assessment')).toContainText('Construction complies');
 for(const locale of ['en','de','ru']){
  await page.getByLabel('Language').selectOption(locale);
  await navigate(page,'program');
  await expect(page.locator('#area-program')).toBeVisible();
  await expect(page.locator('#area-suggestions')).toBeHidden();
  for(const selector of ['.program-list','[data-testid=assessment]'])expect(await page.locator(selector).evaluate(el=>el.scrollHeight<=el.clientHeight)).toBe(true);
  await navigate(page,'suggestions');
  await expect(page.locator('#area-suggestions')).toBeVisible();
  await expect(page.locator('#area-program')).toBeHidden();
  await navigate(page,'exclusions');
  const exclusions=page.getByTestId('connection-exclusions');
  await expect(exclusions).toBeVisible();
  expect(await exclusions.evaluate(el=>el.scrollHeight<=el.clientHeight)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});

test('fader pointer preview stays local and keyboard preserves Off versus Basic',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await openAbility(page,'SSp');
 const slider=page.getByTestId('fader-SSp');await expect(slider).toBeEnabled();
 let requests=0;page.on('request',request=>{if(request.method()==='POST'&&/repertoire|assessments/.test(request.url()))requests++;});
 await page.waitForTimeout(200);requests=0;
 await slider.scrollIntoViewIfNeeded();const rect=(await slider.boundingBox())!;
 await page.mouse.move(rect.x+rect.width-5,rect.y+rect.height/2);await page.mouse.down();await page.mouse.move(rect.x+20,rect.y+rect.height/2,{steps:4});
 await page.waitForTimeout(150);expect(requests).toBe(0);
 await page.mouse.up();await expect.poll(()=>requests).toBeGreaterThan(0);
 await slider.focus();await page.keyboard.press('Home');await expect(page.getByTestId('fader-SSp')).toHaveValue('0');
 await page.keyboard.press('ArrowUp');await expect(page.getByTestId('fader-SSp')).not.toHaveValue('0');await expect(page.getByTestId('fader-SSp')).toHaveAttribute('aria-valuetext','Maximum: Basic');
 await expect(slider).toHaveAttribute('aria-valuetext','Maximum: Basic');
});

test('phone navigation exposes full panels with keyboard focus and bottom clearance',async({page})=>{
 await page.setViewportSize({width:390,height:844});await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await expect(page.getByTestId('open-element-picker')).toBeInViewport();await expect(page.getByTestId('start-ability')).toBeInViewport();
 await expect(page.locator('[data-family=spin]')).toHaveCount(20);
 for(const panel of ['program','suggestions','exclusions','ability']){
  const button=page.getByTestId(`panel-${panel}`);if(!await button.isVisible())await page.getByTestId('panel-more').click();await button.focus();await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-current','page');const focused=await button.isVisible()?button:page.getByTestId('panel-more');await expect(focused).toBeFocused();
  await expect(page.locator(`#area-${panel}`)).toBeVisible();
  expect(await focused.evaluate(el=>getComputedStyle(el).outlineStyle)).toBe('solid');
 }
});

test('Escape closes the picker even while a search query is filled and restores focus',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');await openPicker(page);await page.getByTestId('element-query').fill('Lutz');await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.getByTestId('open-element-picker')).toBeFocused();
});
