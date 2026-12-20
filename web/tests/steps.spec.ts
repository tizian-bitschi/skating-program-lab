import {test,expect} from '@playwright/test';
import {navigate} from './picker';

test('S pattern alternates lobes and axis crossings on a phone',async({page})=>{
 await page.setViewportSize({width:320,height:780});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await navigate(page,'steps');
 const panel=page.locator('#area-steps');
 await expect(panel.getByLabel('Pattern type')).toHaveValue('serpentine');
 await expect(panel.getByLabel('Length').locator('option')).toHaveText(['4','8','12','16']);
 for(const name of ['Three Turn','Choctaw','Loop','Rocker']){
  await panel.getByLabel(name,{exact:true}).selectOption('required');
 }
 await panel.getByText('Generate pattern').click();
 const card=panel.getByRole('article');
 for(let pass=0;pass<2;pass++){
  await expect(card.locator('.placement')).toHaveText(['Lobe','Axis','Lobe','Axis']);
  await expect(card.locator('.row').last()).toContainText('RBOLFO');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  if(pass===0)await Promise.all([page.waitForResponse('**/api/v1/step-patterns'),panel.getByRole('button',{name:'Next pattern'}).click()]);
 }
 await panel.getByText('Change settings').click();
 await panel.getByLabel('Twizzle',{exact:true}).selectOption('required');
 await panel.getByText('Generate pattern').click();
 await expect(panel.getByRole('alert')).toContainText('No pattern');
});

test('swipe a repeatable step pattern and correct impossible settings',async({page})=>{
 await page.setViewportSize({width:360,height:800});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await navigate(page,'steps');
 const panel=page.locator('#area-steps');
 await panel.getByLabel('Pattern type').selectOption('free');
 await panel.getByLabel('Length').selectOption('1');
 await panel.getByLabel('Mohawk').selectOption('required');
 await panel.getByLabel('Repeat on').selectOption('same');
 await panel.getByText('Generate pattern').click();
 await expect(panel.getByRole('alert')).toContainText('No pattern');
 await panel.getByLabel('Repeat on').selectOption('alternate');
 await panel.getByText('Generate pattern').click();
 const card=panel.getByRole('article');
 await expect(card).toContainText('Mohawk');
 await expect(card).toContainText('RBO');
 const box=(await card.boundingBox())!;
 const next=page.waitForResponse('**/api/v1/step-patterns');
 await page.mouse.move(box.x+200,box.y+55);
 await page.mouse.down();
 await page.mouse.move(box.x+50,box.y+55,{steps:5});
 await page.mouse.up();
 expect((await next).ok()).toBeTruthy();
 await panel.getByText('Change settings').click();
 await expect(panel.getByLabel('Mohawk')).toHaveValue('required');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
