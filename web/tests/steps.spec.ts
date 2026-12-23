import {openPatternTools} from './pattern-tools';
import {startPlanner} from './picker';
import {selectStepCondition} from './step-condition';
import {checkText} from './control-bounds';
import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';

test('phone practice shows the entire pass from the bottom and keeps both actions in reach',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('de');
 await page.locator('#open-steps').click();
 const panel=page.locator('#area-steps');
 await expect(page.getByLabel('Kategorie')).toHaveCount(0);
 const checkFit=async()=>{
  await expect.poll(()=>page.evaluate(()=>{
   const controls=Array.from(document.querySelectorAll('#area-steps :is(button,select,.clip)'));
   return document.documentElement.scrollHeight<=innerHeight&&document.documentElement.scrollWidth<=innerWidth&&
    controls.every(el=>{
     const r=el.getBoundingClientRect();
     return el.closest("form")||!r.width||(r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth);
    });
  })).toBe(true);
 };
 for(const [width,height] of [[320,568],[844,390],[390,844]]){
  await page.setViewportSize({width,height});
  await checkFit();
 }
 await panel.getByText(/Folge erzeugen/).click();
 const card=panel.getByRole('article');
 const steps=card.locator('.step-name small').filter({hasText:/\d/});
 await expect(steps).toHaveText(['1','2','3','4']);
 const positions=await steps.evaluateAll(el=>el.map(e=>e.getBoundingClientRect().top));
 expect(positions).toEqual([...positions].sort((a,b)=>b-a));
 await expect(panel.getByRole('button',{name:'Nächste Folge'})).toBeInViewport({ratio:1});
 await checkFit();
 await panel.getByRole('button',{name:'Wiederholung',exact:true}).click();
 await expect(card.locator('.boundary').first()).toContainText('RFO');
 await openPatternTools(page);
 await panel.getByRole('button',{name:'Nur Spurenbild'}).click();
 await expect(card.locator('text.code').first()).toBeVisible();
 await expect(card.locator('.mobile-table')).toBeHidden();
 await openPatternTools(page);
 await panel.getByRole('button',{name:'Spur und Schritte'}).click();
 await page.getByRole('button',{name:'Hilfe'}).click();
 await expect(panel.getByRole('dialog')).toBeVisible();
 await panel.getByRole('button',{name:'Schließen'}).click();
 const edit=panel.getByRole('button',{name:'Einstellungen ändern'});
 const length=panel.getByLabel('Schritte am Stück');
 const original=await card.locator('text.code').allTextContents();
 await edit.click();
 await length.fill('16');
 await panel.getByText('Abbrechen').click();
 await expect(card.locator('text.code')).toHaveText(original);
 await edit.click();
 await expect(length).toHaveValue('4');
 await length.fill('16');
 await panel.getByText(/Folge erzeugen/).click();
 await expect(steps).toHaveCount(16);
 for(const [width,height] of [[320,568],[844,390],[390,844]]){
  await page.setViewportSize({width,height});
  await checkFit();
  await steps.first().scrollIntoViewIfNeeded();
  await expect(steps.first()).toBeInViewport({ratio:1});
  await steps.last().scrollIntoViewIfNeeded();
  await expect(steps.last()).toBeInViewport({ratio:1});
 }
 await page.getByTestId('practice-home').click();
 await startPlanner(page);
 await expect(page.getByLabel('Kategorie')).toBeVisible();
});

test('tracing labels use the entry edge of the selected pass and export as SVG',async({page})=>{
 await page.setViewportSize({width:320,height:780});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await selectStepCondition(page,'Change of foot','Off');
 const panel=page.locator('#area-steps');
 await panel.getByRole('spinbutton',{name:'Length'}).fill('16');
 const codes:Record<string,string>={ThreeTurn:'3',Bracket:'Br',Rocker:'Rk',Counter:'Ctr',Loop:'Loop',Twizzle:'Tw',Mohawk:'Mo',Choctaw:'Cho'};
 for(const name of Object.keys(codes))await selectStepCondition(panel,name==='ThreeTurn'?'Three Turn':name,'Required');
 const [response]=await Promise.all([page.waitForResponse('**/api/v1/step-patterns'),panel.getByRole('button',{name:/Generate .*pattern/}).click()]);
 const data=await response.json();
 const svg=panel.getByRole('img',{name:'Step tracing'});
 const labels=(edges:string[])=>data.steps.map((s:string,i:number)=>edges[i]+' '+codes[s]);
 await expect(svg.locator('text.code')).toHaveText(labels(data.states));
 await panel.getByRole('button',{name:'Repeat',exact:true}).click();
 await expect(svg.locator('text.code')).toHaveText(labels(data.repeat));
 await openPatternTools(page);
 const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('button',{name:'Download SVG'}).click()]);
 const source=await readFile(await file.path(),'utf8');
 expect(file.suggestedFilename()).toMatch(/\.svg$/);
 const exported=await page.evaluate(xml=>{
  const doc=new DOMParser().parseFromString(xml,'image/svg+xml');
  return [doc.documentElement.namespaceURI,...Array.from(doc.querySelectorAll('text.code'),el=>el.textContent)];
 },source);
 expect(exported).toEqual(['http://www.w3.org/2000/svg',...labels(data.repeat)]);
 const preview=await page.context().newPage();
 await preview.setContent(source);
 const positions=await preview.locator('text.code').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().y));
 expect(positions).toEqual([...positions].sort((a,b)=>b-a));
 await expect(preview.locator('svg')).toHaveAttribute('viewBox',/^0 0 340 /);
 await preview.close();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('opposite starting feet mirror the lobes and keep both crossings on the axis',async({page})=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 const panel=page.locator('#area-steps');
 await panel.getByRole('button',{name:'Same side',exact:true}).click();
 for(const name of ['Three Turn','Bracket','Counter','Twizzle','Mohawk','Choctaw']){
  await selectStepCondition(panel,name,'Off');
 }
 await selectStepCondition(panel,'Loop','Required');
 for(const foot of ['L','R']){
  await panel.getByLabel('Starting edge').selectOption(foot+'FO');
  await panel.getByRole('button',{name:/Generate .*pattern/}).click();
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

test('rockers point into the entry lobe, counters point out and choctaws have two tracks',async({page})=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 const panel=page.locator('#area-steps');
 await panel.getByRole('button',{name:'Same side',exact:true}).click();
 await panel.getByRole('spinbutton',{name:'Length'}).fill('2');
 for(const name of ['Three Turn','Bracket','Twizzle','Loop','Mohawk']){
  await selectStepCondition(panel,name,'Off');
 }
 for(const mode of ['serpentine','free']){
  await panel.getByRole('button',{name:mode==='free'?'Free pattern':'S pattern',exact:true}).click();
  for(const step of ['Rocker','Counter','Choctaw']){
   for(const name of ['Rocker','Counter','Choctaw']){
    await selectStepCondition(panel,name,name===step?'Required':'Off');
   }
   await panel.getByRole('button',{name:/Generate .*pattern/}).click();
   const svg=panel.getByRole('img',{name:'Step tracing'});
   await expect(svg.locator('.step-mark')).toHaveCount(2);
   const shapes=await svg.evaluate(el=>{
    const blade=el.querySelector('.blade') as SVGPathElement;
    return Array.from(el.querySelectorAll<SVGPathElement>('.step-mark'),mark=>{
     const transform=mark.transform.baseVal.consolidate()!.matrix;
     const entry=mark.getPointAtLength(0).matrixTransform(transform);
     const exit=mark.getPointAtLength(mark.getTotalLength()).matrixTransform(transform);
     const {y,height}=mark.getBBox();
     return {leftToRight:entry.x<exit.x,box:{y,height},
      underneath:blade.isPointInStroke(new DOMPoint(transform.e,transform.f)),
      strokes:mark.getAttribute('d')!.match(/M/gi)?.length};
    });
   });
   expect(shapes.map(s=>s.leftToRight)).toEqual([true,false]);
   for(const shape of shapes){
    expect(shape.underneath).toBe(false);
    expect(shape.strokes).toBe(step==='Choctaw'?2:1);
    if(step==='Rocker')expect(shape.box.y).toBeLessThan(-6);
    if(step==='Counter')expect(shape.box.y+shape.box.height).toBeGreaterThan(6);
   }
   await panel.getByText('Change settings').click();
  }
 }
});

test('the tracing follows circular lobes and crosses the axis at right angles',async({page})=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 const panel=page.locator('#area-steps');
 await panel.getByRole('spinbutton',{name:'Length'}).fill('8');
 await panel.getByRole('button',{name:'Same side',exact:true}).click();
 for(const name of ['Three Turn','Bracket','Loop','Twizzle','Rocker','Counter','Choctaw'])await selectStepCondition(panel,name,'Required');
 await panel.getByRole('button',{name:/Generate .*pattern/}).click();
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
   // The step replaces the middle of the crossing. Project each circular
   // tangent through the remaining angle to the axis.
   return [lo-0.1,hi+0.1].map(s=>{
    const a=path.getPointAtLength(s-0.05),b=path.getPointAtLength(s+0.05);
    const angle=Math.atan2(Math.abs(b.x-a.x),Math.abs(b.y-a.y));
    const remaining=Math.asin(Math.abs(path.getPointAtLength(s).x-axis)/radius);
    return (angle+remaining)*180/Math.PI;
   });
  });
  return {angles,error:Math.max(...errors)};
 });
 expect(distances.angles).toHaveLength(4);
 for(const angle of distances.angles.flat())expect(Math.abs(angle-90)).toBeLessThan(1);
 expect(distances.error).toBeLessThan(0.05);
});

test('a long free lobe keeps all turns on the same side and returns horizontally',async({page})=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 const panel=page.locator('#area-steps');
 await panel.getByRole('button',{name:'Free pattern',exact:true}).click();
 await panel.getByRole('spinbutton',{name:'Length'}).fill('16');
 await panel.getByRole('button',{name:'Same side',exact:true}).click();
 for(const name of ['Three Turn','Bracket','Counter','Twizzle','Mohawk','Choctaw','Rocker']){
  await selectStepCondition(panel,name,'Off');
 }
 await panel.getByRole('button',{name:/Generate .*pattern/}).click();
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
 await page.locator('#open-steps').click();
 const panel=page.locator('#area-steps');
 await panel.getByRole('spinbutton',{name:'Length'}).fill('2');
 await panel.getByRole('button',{name:'Same side',exact:true}).click();
 await selectStepCondition(panel,'Rocker','Required');
 await selectStepCondition(panel,'Counter','Off');
 await panel.getByRole('button',{name:/Generate .*pattern/}).click();
 const card=panel.getByRole('article');
 await expect(card.locator('.glide .edge-pair')).toHaveText(['LFO','LBO']);
 await expect(card.locator('.step-name small')).toHaveText(['1','2']);
 await expect(card.locator('text.code')).toHaveText(['LFO Rk','LBO Rk']);
 await page.screenshot({path:test.info().outputPath('glides.png')});
 const geometry=await card.locator('.blade').evaluate((p:SVGPathElement)=>{
  const start=p.getPointAtLength(0);
  const radius=(p.getPointAtLength(p.getTotalLength()).y-start.y)/5;
  // Measure each crown by height. The blade path excludes the two turn marks.
  return [1,3].map(i=>{
   let lo=0,hi=p.getTotalLength();
   for(let j=0;j<24;j++){
    const mid=(lo+hi)/2;
    if(p.getPointAtLength(mid).y<start.y+i*radius)lo=mid;else hi=mid;
   }
   return (p.getPointAtLength(lo).x-start.x)/radius;
  });
 });
 expect(geometry[0]).toBeCloseTo(-1,2);
 expect(geometry[1]).toBeCloseTo(1,2);
});

test('the mirrored repeat of glide, Choctaw and Three Turn starts on the other foot',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await selectStepCondition(page,'Change of foot','Off');
 const panel=page.locator('#area-steps');
 await panel.getByRole('spinbutton',{name:'Length'}).fill('2');
 for(const name of ['Three Turn','Choctaw'])await selectStepCondition(panel,name,'Required');
 await panel.getByRole('button',{name:/Generate .*pattern/}).click();
 const card=panel.getByRole('article');
 await expect(card).toBeVisible();
 // The generator can also select the Three Turn for the first lobe.
 await expect(async()=>{
  if(await card.locator('.glide').count()===0){
   await Promise.all([page.waitForResponse('**/api/v1/step-patterns'),panel.getByRole('button',{name:'Next pattern'}).click()]);
  }
  await expect(card.locator('.glide')).toHaveCount(1,{timeout:300});
 }).toPass();
 await expect(card.locator('.placement')).toHaveText(['Axis','Lobe']);
 const sides=()=>card.locator('.step-mark').evaluateAll(paths=>paths.map(p=>
  Math.sign((p as SVGPathElement).transform.baseVal.getItem(0).matrix.e-170)));
 await expect(card.locator('text.code')).toHaveText(['LFO Cho','RBI 3']);
 await expect(card.locator('.boundary').last()).toContainText('RFO');
 expect(await sides()).toEqual([0,1]);
 await page.screenshot({path:info.outputPath('mirrored.png'),animations:'disabled'});
 await panel.getByRole('button',{name:'Repeat',exact:true}).click();
 await expect(card.locator('text.code')).toHaveText(['RFO Cho','LBI 3']);
 await expect(card.locator('.boundary').last()).toContainText('LFO');
 expect(await sides()).toEqual([0,-1]);
 await page.screenshot({path:info.outputPath('mirrored-repeat.png'),animations:'disabled'});
});

test('S pattern alternates lobes and axis crossings on a phone',async({page})=>{
 await page.setViewportSize({width:320,height:780});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await selectStepCondition(page,'Change of foot','Off');
 const panel=page.locator('#area-steps');
 await expect(panel.getByRole('button',{name:'S pattern',pressed:true})).toBeVisible();
 await expect(panel.getByRole('spinbutton',{name:'Length'})).toHaveAttribute('min','2');
 await panel.getByRole('spinbutton',{name:'Length'}).fill('5');
 for(const name of ['Three Turn','Choctaw','Loop','Rocker']){
  await selectStepCondition(panel,name,'Required');
 }
 await panel.getByRole('button',{name:/Generate .*pattern/}).click();
 const card=panel.getByRole('article');
 for(let pass=0;pass<2;pass++){
  await expect(card.locator('.placement')).toHaveCount(5);
  const places=await card.locator('.placement').allTextContents();
  expect(places.filter(place=>place==='Axis')).toHaveLength(3);
  expect(places.join(' ')).not.toContain('Lobe Lobe');
  await expect(card.locator('.boundary').last()).toContainText('RFO');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  if(pass===0)await Promise.all([page.waitForResponse('**/api/v1/step-patterns'),panel.getByRole('button',{name:'Next pattern'}).click()]);
 }
 await panel.getByRole('button',{name:'Change settings'}).click();
 await selectStepCondition(panel,'Twizzle','Required');
 await panel.getByRole('button',{name:/Generate .*pattern/}).click();
 await expect(panel.getByRole('alert')).toContainText('No pattern');
});

test('swipe a repeatable step pattern and correct impossible settings',async({page})=>{
 await page.setViewportSize({width:360,height:800});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await selectStepCondition(page,'Change of foot','Off');
 const panel=page.locator('#area-steps');
 await panel.getByRole('button',{name:'Free pattern',exact:true}).click();
 await panel.getByRole('spinbutton',{name:'Length'}).fill('2');
 await selectStepCondition(panel,'Mohawk','Required');
 await selectStepCondition(panel,'Rocker','Required');
 await panel.getByRole('button',{name:'Same side',exact:true}).click();
 await panel.getByRole('button',{name:/Generate .*pattern/}).click();
 await expect(panel.getByRole('alert')).toContainText('No pattern');
 await panel.getByRole('button',{name:'Alternate sides',exact:true}).click();
 await panel.getByRole('button',{name:/Generate .*pattern/}).click();
 const card=panel.getByRole('article');
 await expect(card).toContainText('Mohawk');
 await expect(card).toContainText('RFO');
 await expect(card.locator('text.code').first()).toHaveText(/^LFO (Mo|Rk)$/);
 await page.emulateMedia({reducedMotion:'reduce'});
 const requests:unknown[]=[];
 page.on('request',r=>{if(r.url().endsWith('/step-patterns'))requests.push(r.postDataJSON());});
 const box=(await card.boundingBox())!;
 await page.mouse.move(box.x+50,box.y+55);
 await page.mouse.down();
 await page.mouse.move(box.x+200,box.y+55,{steps:5});
 await page.mouse.up();
 await Promise.all([page.waitForResponse('**/api/v1/step-patterns'),panel.getByRole('button',{name:'Next pattern'}).click()]);
 expect(requests).toHaveLength(1);
 const next=page.waitForResponse('**/api/v1/step-patterns');
 await page.mouse.move(box.x+200,box.y+55);
 await page.mouse.down();
 await page.mouse.move(box.x+50,box.y+55,{steps:5});
 await page.mouse.up();
 expect((await next).ok()).toBeTruthy();
 expect(requests).toHaveLength(2);
 expect(requests[0]).toMatchObject({start:'LFO',length:2,serpentine:false,alternate:true,required:['Rocker','Mohawk']});
 await panel.getByRole('button',{name:'Change settings'}).click();
 await expect(panel.getByRole('group',{name:'Mohawk'}).getByRole('button',{pressed:true})).toHaveText('Required');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('step numbers stay fully visible at fractional line heights',async({page})=>{
 await page.setViewportSize({width:320,height:568});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await selectStepCondition(page,'Change of foot','Off');
 await page.getByRole('spinbutton').fill('16');
 await page.getByRole('button',{name:/Generate .*pattern/}).click();
 const numbers=page.locator('article .step-name small');
 await expect(numbers).toHaveCount(16);
 for(const size of [12.8,13.1,13.5,14.25]){
  await page.addStyleTag({content:'article .step-name small {font-size:'+size+'px !important}'});
  for(const number of [numbers.last(),numbers.first()]){
   await number.evaluate(el=>el.scrollIntoView({block:'nearest'}));
   await expect(number).toBeInViewport({ratio:1});
  }
 }
});

test('Next pattern shows all four patterns before one occurs again',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await selectStepCondition(page,'Change of foot','Off');
 await page.getByRole('spinbutton',{name:'Length'}).fill('2');
 // A Mohawk with a Rocker or a Counter, in both orders.
 for(const name of ['Twizzle','Choctaw'])await selectStepCondition(page,name,'Off');
 await page.getByRole('button',{name:'Generate pattern'}).click();
 const card=page.getByRole('article');
 const next=page.getByRole('button',{name:'Next pattern'});
 const status=page.getByRole('status');
 await expect(status).toHaveText('Pattern 1 of 4');
 const seen=[await card.innerText()];
 const advance=async()=>{
  await Promise.all([page.waitForResponse('**/api/v1/step-patterns'),next.click()]);
  await expect(next).toBeEnabled();
  return card.innerText();
 };
 for(let i=0;i<3;i++){
  seen.push(await advance());
  await expect(status).toHaveText(`Pattern ${i+2} of 4`);
 }
 expect(new Set(seen).size).toBe(4);
 const again=await advance();
 await expect(status).toHaveText('Pattern 1 of 4');
 expect(seen.slice(0,3)).toContain(again);
 // After a reload, the stored pattern does not occur again immediately.
 await page.reload();
 await expect(card).toHaveText(again,{useInnerText:true});
 await expect(status).toHaveText('Pattern 1 of 4');
 expect(await advance()).not.toBe(again);
 await expect(status).toHaveText('Pattern 2 of 4');
 await page.getByRole('button',{name:'Previous pattern'}).click();
 await expect(status).toHaveText('Pattern 1 of 4');
 await advance();
 await expect(status).toHaveText('Pattern 3 of 4');
 // Another starting edge permits the same four step orders, also the order on the card.
 await page.getByRole('button',{name:'Change settings'}).click();
 await page.getByLabel('Starting edge').selectOption('RBI');
 await page.getByRole('button',{name:'Generate new pattern'}).click();
 await expect(card).toContainText('RBI');
 const other=[await card.innerText()];
 for(let i=0;i<3;i++)other.push(await advance());
 expect(new Set(other).size).toBe(4);
});

for(const [width,height] of [[320,568],[844,390],[1280,800]] as const){
 test(`the only pattern gives the reason and disables Next at ${width} x ${height}`,async({page},info)=>{
  await page.setViewportSize({width,height});
  await page.goto('/');
  await page.getByLabel('Language').selectOption('en');
  await page.locator('#open-steps').click();
  await page.getByRole('spinbutton',{name:'Length'}).fill('2');
  await page.getByRole('button',{name:'Same side',exact:true}).click();
  for(const name of ['Three Turn','Bracket','Counter','Loop','Twizzle','Mohawk','Choctaw'])await selectStepCondition(page,name,'Off');
  await page.getByRole('button',{name:'Generate pattern'}).click();
  const next=page.locator('.actions .main-action');
  await expect(next).toBeDisabled();
  await expect(page.getByRole('button',{name:'Change settings'})).toBeFocused();
  for(const [locale,text] of [
   ['de','Mit diesen Einstellungen gibt es nur diese Folge.'],['ru','Для этих настроек есть только одна связка.'],
   ['en','This is the only pattern for these settings.']
  ] as const){
   await page.getByLabel('Language').selectOption(locale);
   const reason=page.locator('.only');
   await expect(reason).toHaveText(text);
   await expect(reason).toBeInViewport({ratio:1});
   await expect(next).toHaveAccessibleDescription(text);
   await expect(next).toBeInViewport({ratio:1});
  }
  await page.screenshot({path:info.outputPath(`only-${width}.png`)});
  await page.reload();
  await expect(next).toBeDisabled();
 });
}

test('the settings show the number of possible patterns before generation',async({page},info)=>{
 await page.setViewportSize({width:320,height:568});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 const number=page.locator('.types output');
 const length=page.getByRole('spinbutton',{name:'Length'});
 const language=page.getByLabel('Language');
 await expect(number).toHaveText('548 possible patterns');
 await selectStepCondition(page,'Change of foot','Off');
 await expect(number).toHaveText('160 possible patterns');
 await length.fill('8');
 for(const [locale,text] of [['de','179.200 mögliche Folgen'],['ru',/^179\s200 возможных связок$/],['en','179,200 possible patterns']] as const){
  await language.selectOption(locale);
  await expect(number).toHaveText(text);
 }
 await length.fill('16');
 for(const [locale,text] of [['de','174 Milliarden mögliche Folgen'],['ru',/^174\sмиллиарда возможных связок$/],['en','174 billion possible patterns']] as const){
  await language.selectOption(locale);
  await expect(number).toHaveText(text);
  await checkText(page.locator('.types'));
 }
 await length.fill('3');
 await expect(number).toHaveText('16 possible patterns');
 await length.fill('2');
 for(const name of ['Twizzle','Choctaw'])await selectStepCondition(page,name,'Off');
 // The number stays in view beside the last step type.
 await expect(number).toHaveText('4 possible patterns');
 await expect(number).toBeInViewport({ratio:1});
 await page.screenshot({path:info.outputPath('pattern-count.png'),animations:'disabled'});
 await page.getByRole('button',{name:'Same side',exact:true}).click();
 for(const name of ['Three Turn','Bracket','Counter','Loop','Mohawk'])await selectStepCondition(page,name,'Off');
 await expect(number).toHaveText('1 possible pattern');
 await page.getByRole('button',{name:'Alternate sides',exact:true}).click();
 await expect(number).toHaveText('No pattern fits');
 await selectStepCondition(page,'Rocker','Off');
 await expect(number).toHaveText('');
});

test('a failed count does not prevent a pattern',async({page})=>{
 await page.route('**/api/v1/step-patterns/count',route=>route.abort());
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await selectStepCondition(page,'Change of foot','Off');
 await page.getByRole('button',{name:'Generate pattern'}).click();
 await expect(page.getByRole('status')).toHaveText('Pattern 1 of 160');
});

test('the phone menu names each action and closes without a change',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await page.getByRole('button',{name:'Generate pattern'}).click();
 const card=page.getByRole('article');
 await openPatternTools(page);
 const menu=page.locator('#pattern-tools');
 await expect(menu.getByRole('button')).toHaveText([/^Share S[AS]-LFO-[1-8]{4}$/,'Tracing only','Edge legend','Download SVG']);
 await expect(menu).toBeInViewport({ratio:1});
 await page.mouse.move(0,0);
 await page.screenshot({path:info.outputPath('pattern-menu.png'),animations:'disabled'});
 const before=await card.innerText();
 await page.mouse.click(20,300);
 await expect(menu).toBeHidden();
 await expect(card).toHaveText(before,{useInnerText:true});
 await expect(page.locator('.actions button')).toHaveCount(2);
});

test('three steps on alternate sides start and end on a lobe',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>localStorage.setItem('skating-c2-language','en'));
 await page.goto('/#steps=SA-LFO-185');
 const card=page.getByRole('article');
 for(const [pass,labels,exit] of [['First pass',['LFO 3','LBI Cho','RFO Loop'],'RFO'],['Repeat',['RFO 3','RBI Cho','LFO Loop'],'LFO']] as const){
  await page.getByRole('button',{name:pass,exact:true}).click();
  await expect(card.locator('text.code')).toHaveText([...labels]);
  await expect(card.locator('.placement:visible')).toHaveText(['Lobe','Axis','Lobe']);
  await expect(card.locator('.glide')).toHaveCount(0);
  await expect(page.locator('.pass-summary:visible')).toContainText('→ '+exit);
 }
 await page.screenshot({path:test.info().outputPath('three-steps.png'),animations:'disabled'});
 // The settings permit new patterns of this length.
 await page.getByRole('button',{name:'Change settings'}).click();
 await selectStepCondition(page,'Change of foot','Off');
 await page.getByRole('button',{name:'Generate new pattern'}).click();
 await expect(page.locator('.position')).toHaveText('Pattern 1 of 16');
});
