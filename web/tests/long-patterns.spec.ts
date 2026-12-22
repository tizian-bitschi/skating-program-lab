import {expect,test,type Page} from '@playwright/test';
import {checkTarget,checkText} from './control-bounds';
import {selectStepCondition} from './step-condition';

const turns=['Three Turn','Bracket','Rocker','Counter','Loop','Twizzle','Mohawk','Choctaw'];
async function open(page:Page,kind:'S pattern'|'Free pattern',length:number,types:string[],side='Alternate sides'){
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await page.getByRole('button',{name:kind,exact:true}).click();
 await page.getByRole('spinbutton').fill(String(length));
 await page.getByRole('button',{name:side,exact:true}).click();
 for(const turn of turns)await selectStepCondition(page,turn,types.includes(turn)?'Allowed':'Off');
 await page.getByRole('button',{name:'Generate pattern',exact:true}).click();
 await expect(page.locator('.step-mark')).toHaveCount(length);
}
const positions=[0,.5,1];
async function scrollTo(page:Page,part:number){
 // The card starts at the bottom, so its scroll position is zero there.
 await page.locator('.clip').evaluate((el,part)=>el.scrollTo(0,-(el.scrollHeight-el.clientHeight)*part),part);
}
async function checkRows(page:Page){
 await expect.poll(()=>page.evaluate(()=>{
  const rows=document.querySelectorAll('article .row:not(.glide,.heading,.finish)');
  return Math.max(...Array.from(document.querySelectorAll<SVGPathElement>('.step-mark'),(mark,i)=>{
   const y=new DOMPoint(0,0).matrixTransform(mark.getScreenCTM()!).y,row=rows[i]!.getBoundingClientRect();
   return Math.abs(y-row.top-row.height/2);
  }));
 })).toBeLessThan(2);
}

// With alternate sides, the first pass ends on the start edge of the repeat. The repeat returns to LFO.
const passes=[['First pass','LFO → RBO'],['Repeat','RBO → LFO']] as const;
for(const [name,kind,length] of [
 ['a four-step S pattern','S pattern',4],['a 16-step S pattern','S pattern',16],['a 16-step free pattern','Free pattern',16]
] as const){
 test(`${name} keeps its length and boundary edges in view in both passes`,async({page})=>{
  await page.setViewportSize({width:320,height:568});
  await open(page,kind,length,turns);
  const summary=page.locator('.pass-summary');
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,900]] as const){
   await page.setViewportSize({width,height});
   for(const [pass,edges] of passes){
    await page.getByRole('button',{name:pass,exact:true}).click();
    for(const part of positions){
     await scrollTo(page,part);
     await expect(summary).toHaveText(`${length} steps · ${edges}`);
     await expect(summary).toBeInViewport({ratio:1});
     await checkText(summary);
    }
    await checkRows(page);
   }
  }
 });
}

test('glides do not count and the summary follows the selected pass',async({page})=>{
 await page.setViewportSize({width:320,height:568});
 // Rockers keep the foot and the edge side: LFO → LBO → LFO. Each pass of 16 Rockers returns to its start edge.
 await page.route('**/api/v1/step-patterns',route=>{
  const pass=(front:string,back:string)=>Array.from({length:17},(_,i)=>i%2?back:front);
  return route.fulfill({json:{steps:Array(16).fill('Rocker'),states:pass('LFO','LBO'),repeat:pass('RFO','RBO'),placements:Array(16).fill('axis')}});
 });
 await open(page,'S pattern',16,['Rocker']);
 for(const [pass,edge] of [['First pass','LFO'],['Repeat','RFO']] as const){
  await page.getByRole('button',{name:pass,exact:true}).click();
  await expect(page.locator('article .glide:visible')).toHaveCount(16);
  for(const [locale,count] of [['de','16 Schritte'],['ru','16 шагов'],['en','16 steps']] as const){
   await page.getByLabel('Language').selectOption(locale);
   for(const part of positions){
    await scrollTo(page,part);
    await expect(page.locator('.pass-summary')).toHaveText(`${count} · ${edge} → ${edge}`);
    await expect(page.locator('.pass-summary')).toBeInViewport({ratio:1});
   }
   await checkText(page.locator('.edge-roles'));
  }
 }
 await page.getByRole('button',{name:'Tracing only',exact:true}).click();
 for(const part of positions){
  await scrollTo(page,part);
  await expect(page.locator('.pass-summary')).toHaveText('16 steps · RFO → RFO');
  await expect(page.locator('.pass-summary')).toBeInViewport({ratio:1});
 }
});

test('one step uses the singular in each language',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 // A Loop does not change the edge.
 await open(page,'Free pattern',1,['Loop'],'Same side');
 for(const [locale,text] of [['de','1 Schritt · LFO → LFO'],['ru','1 шаг · LFO → LFO'],['en','1 step · LFO → LFO']] as const){
  await page.getByLabel('Language').selectOption(locale);
  await expect(page.locator('.pass-summary')).toHaveText(text);
 }
});

test('landscape gives the full height to the card and keeps the controls beside it',async({page})=>{
 await page.setViewportSize({width:844,height:390});
 await open(page,'S pattern',16,turns);
 for(const [width,height] of [[844,390],[667,375],[568,320]] as const){
  await page.setViewportSize({width,height});
  const stage=(await page.locator('.stage').boundingBox())!;
  const header=(await page.locator('header').first().boundingBox())!;
  expect(stage.height).toBeGreaterThan((height-header.height)*.9);
  for(const button of await page.locator('.trace-tools button,.actions button').all()){
   await checkTarget(button);
   await expect(button).toBeInViewport({ratio:1});
   expect((await button.boundingBox())!.x).toBeGreaterThanOrEqual(stage.x+stage.width);
  }
 }
});
