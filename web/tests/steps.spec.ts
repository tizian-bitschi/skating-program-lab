import {test,expect} from '@playwright/test';
import {navigate} from './picker';
import {readFile} from 'node:fs/promises';

test('tracing labels use the entry edge of the selected pass and export as SVG',async({page})=>{
 await page.setViewportSize({width:320,height:780});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await navigate(page,'steps');
 const panel=page.locator('#area-steps');
 await panel.getByLabel('Length').selectOption('16');
 const codes:Record<string,string>={ThreeTurn:'3',Bracket:'Br',Rocker:'Rk',Counter:'Ctr',Loop:'Loop',Twizzle:'Tw',Mohawk:'Mo',Choctaw:'Cho'};
 for(const name of Object.keys(codes))await panel.getByLabel(name==='ThreeTurn'?'Three Turn':name,{exact:true}).selectOption('required');
 const [response]=await Promise.all([page.waitForResponse('**/api/v1/step-patterns'),panel.getByText('Generate pattern').click()]);
 const data=await response.json();
 const svg=panel.getByRole('img',{name:'Step tracing'});
 const labels=(edges:string[])=>data.steps.map((s:string,i:number)=>edges[i]+' '+codes[s]);
 await expect(svg.locator('text.code')).toHaveText(labels(data.states));
 await panel.getByRole('button',{name:'Repeat',exact:true}).click();
 await expect(svg.locator('text.code')).toHaveText(labels(data.repeat));
 const [file]=await Promise.all([page.waitForEvent('download'),panel.getByText('Download SVG').click()]);
 const source=await readFile(await file.path(),'utf8');
 expect(file.suggestedFilename()).toMatch(/\.svg$/);
 const exported=await page.evaluate(xml=>{
  const doc=new DOMParser().parseFromString(xml,'image/svg+xml');
  return [doc.documentElement.namespaceURI,...Array.from(doc.querySelectorAll('text.code'),el=>el.textContent)];
 },source);
 expect(exported).toEqual(['http://www.w3.org/2000/svg',...labels(data.repeat)]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('opposite starting feet mirror the lobes and keep both crossings on the axis',async({page})=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await navigate(page,'steps');
 const panel=page.locator('#area-steps');
 await panel.getByLabel('Repeat on').selectOption('same');
 for(const name of ['Three Turn','Bracket','Counter','Twizzle','Mohawk','Choctaw']){
  await panel.getByLabel(name,{exact:true}).selectOption('off');
 }
 for(const foot of ['L','R']){
  await panel.getByLabel('Starting edge').selectOption(foot+'FO');
  await panel.getByText('Generate pattern').click();
  const svg=panel.getByRole('img',{name:'Step tracing'});
  await expect(svg.locator('text.code')).toHaveText([foot+'FO Loop',foot+'FO Rk',foot+'BO Loop',foot+'BO Rk']);
  const marks=await svg.locator('path[transform]').evaluateAll(paths=>paths.map(p=>
   (p as SVGPathElement).transform.baseVal.consolidate()!.matrix.e));
  const axis=await svg.locator('circle').first().evaluate(c=>Number(c.getAttribute('cx')));
  expect(marks.map(x=>Math.sign(x-axis))).toEqual(foot==='L'?[-1,0,1,0]:[1,0,-1,0]);
  await expect(panel.getByRole('button',{name:'Repeat',exact:true})).toHaveCount(0);
  await panel.getByText('Change settings').click();
 }
});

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
 await expect(card.locator('text.code')).toHaveText(['LFO Mo']);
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
