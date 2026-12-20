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
 await panel.getByLabel('Loop',{exact:true}).selectOption('required');
 for(const foot of ['L','R']){
  await panel.getByLabel('Starting edge').selectOption(foot+'FO');
  await panel.getByText('Generate pattern').click();
  const svg=panel.getByRole('img',{name:'Step tracing'});
  await expect(svg.locator('text.code')).toHaveText([foot+'FO Loop',foot+'FO Rk',foot+'BO Loop',foot+'BO Rk']);
  const marks=await svg.locator('.step-mark').evaluateAll(paths=>paths.map(p=>
   (p as SVGPathElement).transform.baseVal.consolidate()!.matrix.e));
  const axis=await svg.locator('circle').first().evaluate(c=>Number(c.getAttribute('cx')));
  expect(marks.map(x=>Math.sign(x-axis))).toEqual(foot==='L'?[-1,0,1,0]:[1,0,-1,0]);
  await expect(panel.getByRole('button',{name:'Repeat',exact:true})).toHaveCount(0);
  await panel.getByText('Change settings').click();
 }
});

test('the tracing follows circular lobes and crosses the axis at right angles',async({page})=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await navigate(page,'steps');
 const panel=page.locator('#area-steps');
 await panel.getByLabel('Length').selectOption('8');
 for(const name of ['Three Turn','Bracket','Loop','Mohawk','Rocker','Counter','Choctaw'])await panel.getByLabel(name,{exact:true}).selectOption('required');
 await panel.getByText('Generate pattern').click();
 const svg=panel.getByRole('img',{name:'Step tracing'});
 const distances=await svg.evaluate(el=>{
  const path=el.querySelector('.blade') as SVGPathElement;
  const start=el.querySelector('circle')!;
  const axis=Number(start.getAttribute('cx'));
  const top=Number(start.getAttribute('cy'));
  const marks=Array.from(el.querySelectorAll('.step-mark'),p=>(p as SVGPathElement).transform.baseVal.getItem(0).matrix.f);
  const radius=(marks[1]-top)/2;
  const errors:number[]=[];
  // Sample the blade between turns and measure its distance from the lobe centre.
  for(let s=0;s<path.getTotalLength();s+=0.5){
   const {x,y}=path.getPointAtLength(s);
   const centre=top+radius*(1+2*Math.floor((y-top)/(2*radius)));
   errors.push(Math.abs(Math.hypot(x-axis,y-centre)-radius));
  }
  const angles=marks.filter((_,i)=>i%2===1).map(y=>{
   let lo=0,hi=path.getTotalLength();
   for(let i=0;i<24;i++){
    const mid=(lo+hi)/2;
    if(path.getPointAtLength(mid).y<y)lo=mid;else hi=mid;
   }
   const a=path.getPointAtLength(lo-0.5),b=path.getPointAtLength(hi+0.5);
   return Math.atan2(Math.abs(b.x-a.x),Math.abs(b.y-a.y))*180/Math.PI;
  });
  return {angles,error:Math.max(...errors)};
 });
 expect(distances.angles).toHaveLength(4);
 for(const angle of distances.angles)expect(angle).toBeGreaterThan(89);
 expect(distances.error).toBeLessThan(0.05);
});

test('a long free lobe keeps all turns on the same side and returns horizontally',async({page})=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await navigate(page,'steps');
 const panel=page.locator('#area-steps');
 await panel.getByLabel('Pattern type').selectOption('free');
 await panel.getByLabel('Length').selectOption('16');
 await panel.getByLabel('Repeat on').selectOption('same');
 for(const name of ['Three Turn','Bracket','Counter','Twizzle','Mohawk','Choctaw','Rocker']){
  await panel.getByLabel(name,{exact:true}).selectOption('off');
 }
 await panel.getByText('Generate pattern').click();
 const svg=panel.getByRole('img',{name:'Step tracing'});
 await expect(svg.locator('.step-mark')).toHaveCount(16);
 const result=await svg.locator('.blade').evaluate((p:SVGPathElement)=>{
  const start=p.getPointAtLength(0),last=p.getTotalLength(),end=p.getPointAtLength(last);
  const xs=Array.from({length:99},(_,i)=>p.getPointAtLength(last*(i+1)/100).x);
  return {axis:start.x,exit:end.x,furthest:Math.max(...xs),dy:end.y-p.getPointAtLength(last-0.5).y};
 });
 expect(result.exit).toBeCloseTo(result.axis);
 expect(result.furthest).toBeLessThan(result.axis);
 expect(Math.abs(result.dy)).toBeLessThan(0.01);
});

test('two axis steps draw two complete unnumbered glides',async({page})=>{
 await page.setViewportSize({width:320,height:780});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await navigate(page,'steps');
 const panel=page.locator('#area-steps');
 await panel.getByLabel('Length').selectOption('2');
 await panel.getByLabel('Repeat on').selectOption('same');
 await panel.getByLabel('Rocker',{exact:true}).selectOption('required');
 await panel.getByLabel('Counter',{exact:true}).selectOption('off');
 await panel.getByText('Generate pattern').click();
 const card=panel.getByRole('article');
 await expect(card.locator('.glide')).toHaveText(['GlideLFO','GlideLBO']);
 await expect(card.locator('.step-name small')).toHaveText(['1','2']);
 await expect(card.locator('text.code')).toHaveText(['LFO Rk','LBO Rk']);
 const geometry=await card.locator('.blade').evaluate((p:SVGPathElement)=>{
  const start=p.getPointAtLength(0);
  const radius=(p.getPointAtLength(p.getTotalLength()).y-start.y)/5;
  return [1,2,3,4].map(i=>{
   const point=p.getPointAtLength(i*Math.PI*radius/2);
   return [(point.x-start.x)/radius,(point.y-start.y)/radius];
  });
 });
 geometry.forEach(([x,y],i)=>{
  expect(x).toBeCloseTo([-1,0,1,0][i],2);
  expect(y).toBeCloseTo(i+1,2);
 });
});

test('S pattern alternates lobes and axis crossings on a phone',async({page})=>{
 await page.setViewportSize({width:320,height:780});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await navigate(page,'steps');
 const panel=page.locator('#area-steps');
 await expect(panel.getByLabel('Pattern type')).toHaveValue('serpentine');
 await expect(panel.getByLabel('Length').locator('option')).toHaveText(Array.from({length:15},(_,i)=>String(i+2)));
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
