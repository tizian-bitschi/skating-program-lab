import {openPatternTools} from './pattern-tools';
import {selectStepCondition} from './step-condition';
import {test,expect,type Page,type Locator} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {tracing,type Pattern} from '../src/step-tracing';

test.use({hasTouch:true});

async function start(page:Page){
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await selectStepCondition(page,'Change of foot','Off');
}

async function download(page:Page){
 await openPatternTools(page);
 const [file]=await Promise.all([page.waitForEvent('download'),page.locator('#pattern-tools button:visible,.trace-tools button:visible').getByText(/SVG/).click()]);
 const preview=await page.context().newPage();
 await preview.setContent(await readFile(await file.path(),'utf8'));
 return preview;
}

test('the selected pass uses local labels and keeps its edge codes in the SVG',async({page},info)=>{
 await page.setViewportSize({width:320,height:568});
 await start(page);
 await page.getByRole('button',{name:'Free pattern',exact:true}).click();
 await page.getByRole('spinbutton').fill('2');
 await selectStepCondition(page,'Mohawk','Required');
 await selectStepCondition(page,'Rocker','Required');
 await page.getByRole('button',{name:/Generate .*pattern/}).click();
 await page.getByRole('button',{name:'Repeat',exact:true}).tap();
 const mohawkFirst=(await page.locator('.step-name').first().textContent())!.includes('Mohawk');
 await openPatternTools(page);
 await page.getByRole('button',{name:'Tracing only'}).press('Enter');
 await expect(page.getByTestId('pattern-tools')).toBeFocused();
 for(const [language,name,code,rocker,help] of [['de','Mohawk','Mo','W','Hilfe'],['ru','Моухок','Мо','Кр','Справка'],['en','Mohawk','Mo','Rk','Help']]){
  await page.getByLabel('Language').selectOption(language);
  const svg=page.locator('article svg');
  const labels=mohawkFirst?['RFO '+code,'LBO '+rocker]:['RFO '+rocker,'RBO '+code];
  await expect(svg.locator('text.code')).toHaveText(labels);
  await expect(svg.locator('desc')).toContainText(name);
  const preview=await download(page);
  await expect(preview.locator('text')).toHaveText(['RFO','1',labels[0]!,'2',labels[1]!,'LFO']);
  await expect(preview.locator('desc')).toContainText(name);
  await preview.close();
  const button=page.getByRole('button',{name:help,exact:true});
  await button.press('Enter');
  await expect(page.getByRole('dialog').getByRole('heading')).toBeInViewport();
  if(language==='en')await page.screenshot({path:info.outputPath('step-help.png')});
  await expect(page.getByRole('dialog')).toContainText(code+' = '+name);
  await page.goBack();
  await expect(button).toBeFocused();
 }
});

async function upwardStart(svg:Locator){
 const arrow=svg.locator('.start-arrow');
 await expect(arrow).toHaveCount(1);
 const [left,tip,right]=await arrow.evaluate((path:SVGPathElement)=>
  [0,.5,1].map(f=>{
   const {x,y}=path.getPointAtLength(f*path.getTotalLength()).matrixTransform(path.getScreenCTM()!);
   return {x,y};
  }));
 const dot=(await svg.locator('circle').first().boundingBox())!;
 expect(tip.y).toBeLessThan(Math.min(left.y,right.y));
 expect(tip.x).toBeCloseTo(dot.x+dot.width/2,1);
 expect(Math.max(left.y,right.y)).toBeLessThan(dot.y);
}

// #208, practice. Each S lobe has its centre on the vertical axis at
// the height of its crown. Compare the cusp with its two joins after rotation.
async function directions(svg:Locator){
 return svg.evaluate((root:SVGSVGElement)=>{
  const axis=root.querySelector('circle')!.getBoundingClientRect();
  const centre=axis.x+axis.width/2;
  return Array.from(root.querySelectorAll<SVGPathElement>('.step-mark')).map(path=>{
   const at=(fraction:number)=>path.getPointAtLength(fraction*path.getTotalLength()).matrixTransform(path.getScreenCTM()!);
   const chord=(at(0).x+at(1).x)/2;
   return Math.sign((centre-chord)*(at(.5).x-chord));
  });
 });
}

test('rotated Three Turn and Bracket cusps point in and out on opposite lobes',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await start(page);
 await page.getByRole('button',{name:'Same side',exact:true}).click();
 for(const name of ['Three Turn','Bracket','Rocker'])await selectStepCondition(page,name,'Required');
 for(const name of ['Counter','Choctaw'])await selectStepCondition(page,name,'Off');
 await page.setViewportSize({width:1280,height:900});
 await page.screenshot({path:info.outputPath('steps.png'),animations:'disabled'});
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:/Generate .*pattern/}).click();
 const svg=page.locator('article svg');
 await expect(svg.locator('.step-mark')).toHaveCount(4);
 const threeFirst=(await svg.locator('text.code').first().textContent())==='LFO 3';
 const expected=threeFirst?[1,-1]:[-1,1];
 await expect(svg.locator('text.code')).toHaveText([threeFirst?'LFO 3':'LFO Br','LBI Rk',threeFirst?'LFI Br':'LFI 3','LBO Rk']);
 expect((await directions(svg)).filter((_,i)=>i%2===0)).toEqual(expected);
 await upwardStart(svg);
 // At 390 × 844 the original four-step card occupied 432 px.
 await expect.poll(async()=> (await svg.boundingBox())!.height).toBeGreaterThan(490);
 const scale=await svg.evaluate((s:SVGSVGElement)=>[s.getScreenCTM()!.a,s.getScreenCTM()!.d]);
 expect(scale[0]).toBeCloseTo(scale[1],3);
 await page.screenshot({path:info.outputPath('pattern.png')});
 for(const [locale,rocker] of [['de','Wende'],['ru','Крюк'],['en','Rocker']]){
  await page.getByLabel('Language').selectOption(locale);
  for(const [width,height] of [[320,568],[320,780],[844,390],[1280,800],[390,844]]){
   await page.setViewportSize({width,height});
   const table=page.locator(width===1280?'.passes-table':'.mobile-table');
   await expect(table.locator('.step-name')).toHaveCount(4);
   await expect(table.locator('.step-name').last()).toContainText(rocker);
   await expect.poll(()=>table.locator('.row,.boundary').evaluateAll(rows=>
    rows.every(row=>row.scrollWidth<=row.clientWidth+1&&row.scrollHeight<=row.clientHeight+1)
   ),{message:locale+' '+width+'×'+height}).toBe(true);
  }
 }
 await openPatternTools(page);
 await page.getByRole('button',{name:'Tracing only'}).tap();
 await page.screenshot({path:info.outputPath('steps-full.png')});
 const preview=await download(page);
 const exported=preview.locator('svg');
 expect((await directions(exported)).filter((_,i)=>i%2===0)).toEqual(expected);
 // Deliberately invert the first cusp, leaving its label unchanged.
 await exported.locator('.step-mark').first().evaluate(path=>path.setAttribute('transform',path.getAttribute('transform')+' scale(-1 1)'));
 expect((await directions(exported)).filter((_,i)=>i%2===0)).toEqual([-expected[0],expected[1]]);
 await preview.close();
 await page.setViewportSize({width:1366,height:900});
 await expect(page.locator('.passes-table')).toBeVisible();
 await page.screenshot({path:info.outputPath('step-tracing.png')});
});

test('long S patterns keep glides and steps beside their marks in landscape',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await start(page);
 await page.getByRole('spinbutton').fill('16');
 await page.getByRole('button',{name:'Same side',exact:true}).click();
 for(const name of ['Three Turn','Bracket','Loop','Mohawk','Twizzle','Counter','Choctaw'])await selectStepCondition(page,name,'Off');
 await page.getByRole('button',{name:/Generate .*pattern/}).click();
 await expect(page.locator('.step-mark')).toHaveCount(16);
 for(const [width,height] of [[320,568],[844,390],[390,844],[1280,800]]){
  await page.setViewportSize({width,height});
  await expect(page.locator('article .glide:visible')).toHaveCount(16);
  await expect.poll(()=>page.evaluate(()=>{
   const rows=document.querySelectorAll('article .row:not(.glide,.heading,.finish)');
   return Math.max(...Array.from(document.querySelectorAll<SVGPathElement>('.step-mark'),(mark,i)=>{
    const y=new DOMPoint(0,0).matrixTransform(mark.getScreenCTM()!).y;
    const row=rows[i].getBoundingClientRect();
    return Math.abs(y-row.top-row.height/2);
   }));
  })).toBeLessThan(2);
  if(width===390||width===844){
   const suffix=width===390?'':'-landscape';
   const boundaries=page.locator('article .boundary');
   await expect(boundaries.first()).toBeInViewport({ratio:1});
   await page.screenshot({path:info.outputPath('steps-long'+suffix+'.png')});
   await boundaries.last().scrollIntoViewIfNeeded();
   await expect(boundaries.last()).toBeInViewport({ratio:1});
   await expect(page.locator('.step-mark').last()).toBeInViewport({ratio:1});
   await expect(page.locator('.glide').last()).toBeInViewport({ratio:1});
   await page.screenshot({path:info.outputPath('steps-long'+suffix+'-end.png')});
   await boundaries.first().scrollIntoViewIfNeeded();
  }
 }
 const preview=await download(page);
 await expect(preview.locator('text.code')).toHaveText(Array.from({length:16},(_,i)=>i%2?'LBO Rk':'LFO Rk'));
 await preview.close();
});


test('both 16-step passes join every exit to the next entry and export the same arcs',async({page})=>{
 await page.setViewportSize({width:320,height:568});
 await start(page);
 await page.getByRole('spinbutton').fill('16');
 const codes=['3','Br','Rk','Ctr','Loop','Tw','Mo','Cho'];
 for(const name of ['Three Turn','Bracket','Rocker','Counter','Loop','Twizzle','Mohawk','Choctaw']){
  await selectStepCondition(page,name,'Required');
 }
 await page.getByRole('button',{name:/Generate .*pattern/}).click();
 const svg=page.locator('article svg');
 await expect(svg.locator('text.code')).toHaveCount(16);
 const order=(await svg.locator('text.code').allTextContents()).map(label=>label.split(' ')[1]);
 expect(order).toEqual(expect.arrayContaining(codes));
 const geometry=(image:Locator)=>image.locator('path').evaluateAll(paths=>paths.map(p=>[p.getAttribute('d'),(p as SVGPathElement).getScreenCTM()!.a>0,p.getAttribute('transform')]));
 for(const [pass,start,end] of [['First pass','LFO','RFO'],['Repeat','RFO','LFO']]){
  const button=page.getByRole('button',{name:pass,exact:true});
  await button.press('Enter');
  await expect(button).toBeFocused();
  let edge=start;
  const labels=[start],exits=[];
  // Guide transition table. A full Loop or Twizzle leaves all three letters unchanged.
  for(const [i,code] of order.entries()){
   labels.push(String(i+1),edge+' '+code);
   let [foot,direction,side]=edge;
   if(['Mo','Cho'].includes(code))foot=foot==='L'?'R':'L';
   if(!['Loop','Tw'].includes(code))direction=direction==='F'?'B':'F';
   if(['3','Br','Cho'].includes(code))side=side==='I'?'O':'I';
   edge=foot+direction+side;
   exits.push(edge);
  }
  expect(edge).toBe(end);
  labels.push(end);
  await expect(page.locator('.row:not(.glide) .edge-pair')).toHaveText(exits);
  const preview=await download(page);
  const exported=preview.locator('svg');
  await expect(exported.locator('text')).toHaveText(labels);
  expect(await geometry(exported)).toEqual(await geometry(svg));
  for(const image of [svg,exported]){
   await upwardStart(image);
   const turns=await directions(image);
   for(const [i,code] of order.entries()){
    if(code==='3'||code==='Br')expect(turns[i]).toBe(code==='3'?1:-1);
   }
  }
  await preview.close();
 }
});

test('four steps use the available width on a narrow phone',async({page},info)=>{
 await page.setViewportSize({width:320,height:780});
 await start(page);
 await page.getByRole('button',{name:'Generate pattern'}).click();
 await expect(page.locator('.step-mark')).toHaveCount(4);
 await page.screenshot({path:info.outputPath('practice-320.png')});
 await expect.poll(async()=> (await page.locator('article svg').boundingBox())!.height).toBeGreaterThan(330);
});

test('only a successful replacement returns the card to the starting edge',async({page})=>{
 await page.setViewportSize({width:320,height:568});
 await start(page);
 await page.getByRole('spinbutton').fill('16');
 await page.getByRole('button',{name:/Generate .*pattern/}).click();
 await page.getByRole('button',{name:'Repeat',exact:true}).click();
 const first=page.locator('article .boundary').first();
 const last=page.locator('article .boundary').last();
 await last.scrollIntoViewIfNeeded();
 await expect(first).not.toBeInViewport();
 const next=page.getByRole('button',{name:'Next pattern'});
 await page.route('**/api/v1/step-patterns',route=>route.abort(),{times:1});
 await next.click();
 await expect(page.getByRole('alert')).toBeVisible();
 await expect(last).toBeInViewport();
 await expect(first).toContainText('RFO');
 await next.click();
 await expect(first).toContainText('LFO');
 await expect(first).toBeInViewport({ratio:1});
});

// Expected shape: SAFSA Moves in the Field, PDF page 17. The two tracks cross once.
// Each has a free end inside the entry lobe. The entry curve does not reverse.
test('a Choctaw joins two opposite lobes with two separate tracks',async({page})=>{
 const s=(states:string[],repeat:string[]):Pattern=>({steps:['Choctaw','ThreeTurn'],states,repeat,placements:['axis','lobe']});
 const free=(steps:Pattern['steps'],states:string[]):Pattern=>({steps,states,repeat:states});
 const forward=s(['LFO','RBI','RFO'],['RFO','LBI','LFO']);
 const backward=s(['LBI','RFO','RBI'],['RBI','LFO','LBI']);
 const drawings=[
  tracing(forward,false),tracing(forward,true),tracing(backward,false),tracing(backward,true),
  // Radii at the joins: 29 to 58 and 58 to 29.
  tracing(free(['Choctaw','Loop'],['LFO','RBI','RBI']),false),
  tracing(free(['Loop','Choctaw','Choctaw'],['LFO','LFO','RBI','LFO']),false)
 ];
 await page.setContent('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
 for(const {curve,labels} of drawings){
  const label=labels.find(l=>l.step==='Choctaw')!;
  const shape=await page.evaluate(({curve,mark,transform})=>{
   const svg=document.querySelector('svg')!;
   const paths=(d:string)=>d.split(/(?=M)/).map(part=>{
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',part);
    svg.append(path);
    return path;
   });
   const [entry,exit,...rest]=paths(mark);
   entry.setAttribute('transform',transform);
   const toLocal=entry.transform.baseVal.consolidate()!.matrix.inverse();
   type P={x:number,y:number};
   const sample=(path:SVGPathElement):P[]=>Array.from({length:201},(_,i)=>path.getPointAtLength(path.getTotalLength()*i/200));
   const cross=(a:P,b:P,c:P)=>(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);
   const a=sample(entry),b=sample(exit);
   const hits:number[][]=[];
   for(let i=1;i<a.length;i++)for(let j=1;j<b.length;j++){
    if(cross(a[i-1],a[i],b[j-1])*cross(a[i-1],a[i],b[j])<0&&cross(b[j-1],b[j],a[i-1])*cross(b[j-1],b[j],a[i])<0)hits.push([i,j]);
   }
   // Distance and change of direction between a track and the nearest end of an arc.
   const arcs=paths(curve);
   const join=(track:SVGPathElement,atStart:boolean)=>{
    const point=(path:SVGPathElement,s:number,m?:DOMMatrix)=>{
     const p=path.getPointAtLength(s);
     return m?p.matrixTransform(m):p;
    };
    const end=atStart?0:track.getTotalLength(),step=atStart?.01:-.01;
    const t=point(track,end),u=point(track,end+step);
    return Math.min(...arcs.map(arc=>{
     const at=atStart?arc.getTotalLength():0;
     const p=point(arc,at,toLocal),q=point(arc,at-step,toLocal);
     const turn=Math.abs(Math.atan2((u.x-t.x)*(p.y-q.y)-(u.y-t.y)*(p.x-q.x),(u.x-t.x)*(p.x-q.x)+(u.y-t.y)*(p.y-q.y)));
     return Math.max(Math.hypot(p.x-t.x,p.y-t.y),turn);
    }));
   };
   const [i,j]=hits[0]??[0,0];
   return {tracks:2+rest.length,crossings:hits.length,
    joins:[join(entry,true),join(exit,false)],
    tails:[entry.getTotalLength()*(1-i/200),exit.getTotalLength()*j/200],
    free:[a[200].y,b[0].y],
    turns:a.slice(2).map((p,k)=>cross(a[k],a[k+1],p))};
  },{curve,mark:label.mark,transform:label.transform});
  expect(shape.tracks).toBe(2);
  expect(shape.crossings).toBe(1);
  for(const error of shape.joins)expect(error).toBeLessThan(.05);
  // In the source, each free end is at least a fifth of the lobe radius (58).
  for(const tail of shape.tails)expect(tail).toBeGreaterThan(58/5);
  for(const y of shape.free)expect(y).toBeLessThan(0);
  expect(Math.max(...shape.turns)).toBeLessThan(1e-4);
 }
});
