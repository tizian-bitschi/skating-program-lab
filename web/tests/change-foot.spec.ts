import {expect,test,type Page} from '@playwright/test';
import {selectStepCondition} from './step-condition';

async function openGenerator(page:Page,language='en'){
 await page.goto('/');
 await page.getByLabel('Language').selectOption(language);
 await page.locator('#open-steps').click();
}
const oneFootTurns=['Three Turn','Bracket','Rocker','Counter'];

test('one-foot turns reach the other side with a change of foot',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await openGenerator(page);
 await page.getByRole('spinbutton',{name:'Length'}).fill('2');
 for(const name of ['Loop','Twizzle','Mohawk','Choctaw'])await selectStepCondition(page,name,'Off');
 const number=page.locator('.types output');
 // Two turns on a lobe and two on the axis in both orders, and four pairs on the axis.
 await expect(number).toHaveText('12 possible patterns');
 await selectStepCondition(page,'Change of foot','Off');
 await expect(number).toHaveText('No pattern fits');
 await selectStepCondition(page,'Change of foot','Required');
 await page.screenshot({path:info.outputPath('change-foot-settings.png'),animations:'disabled'});
 for(const name of oneFootTurns)await selectStepCondition(page,name,name==='Three Turn'||name==='Rocker'?'Required':'Off');
 await expect(number).toHaveText('2 possible patterns');
 await page.getByRole('button',{name:'Generate pattern'}).click();
 const card=page.getByRole('article');
 await expect(card.locator('.step-name').last()).toContainText('Change of foot');
 await expect(card.locator('.boundary').last()).toContainText('RFO');
 // The settings return after a reload.
 await page.reload();
 await page.getByRole('button',{name:'Change settings'}).click();
 await expect(page.getByRole('group',{name:'Change of foot'}).getByRole('button',{pressed:true})).toHaveText('Required');
 await page.getByRole('button',{name:'Same side',exact:true}).click();
 await expect(page.getByRole('group',{name:'Change of foot'})).toHaveCount(0);
});

for(const [width,height] of [[390,844],[1280,800]] as const){
 test(`the change of foot follows the last step without a number at ${width} x ${height}`,async({page},info)=>{
  await page.setViewportSize({width,height});
  await page.addInitScript(()=>localStorage.setItem('skating-c2-language','en'));
  const card=page.getByRole('article');
  const sides=()=>card.locator('.step-mark').evaluateAll(marks=>marks.map(mark=>
   Math.sign(Math.round((mark as SVGPathElement).transform.baseVal.getItem(0).matrix.e-170))));
  // LFI and RFO have the same curve: change foot on the lobe after the Rocker.
  await page.goto('/#steps=SA-LFO-13');
  await expect(card.locator('text.code')).toHaveText(['LFO 3','LBI Rk','LFI CoF']);
  await expect(card.locator('.placement')).toHaveText(['Lobe','Axis','Lobe']);
  expect(await sides()).toEqual([-1,0,1]);
  await expect(card.locator('.step-name small')).toHaveText(['1','2','']);
  await expect(card.locator('.annotation circle')).toHaveCount(2);
  await expect(page.locator('.pass-summary:visible')).toContainText('2 steps · LFO → RFO');
  await page.screenshot({path:info.outputPath(`change-foot-${width}.png`),animations:'disabled'});
  await page.getByRole('button',{name:'Repeat',exact:true}).click();
  await expect(card.locator('text.code')).toHaveText(['RFO 3','RBI Rk','RFI CoF']);
  await expect(page.locator('.pass-summary:visible')).toContainText('2 steps · RFO → LFO');
  expect(await sides()).toEqual([1,0,-1]);
  // LFO and RFO have opposite curves: glide on the lobe, then change foot at the axis.
  await page.evaluate(()=>{location.hash='steps=SA-LFO-33';});
  await expect(card.locator('text.code')).toHaveText(['LFO Rk','LBO Rk','LFO CoF']);
  await expect(card.locator('.placement')).toHaveText(['Axis','Axis','Axis']);
  await expect(card.locator('.glide')).toHaveCount(3);
  expect(await sides()).toEqual([0,0,0]);
  await page.screenshot({path:info.outputPath(`change-foot-axis-${width}.png`),animations:'disabled'});
 });
}

test('settings from an earlier release permit the change of foot',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('skating-steps',JSON.stringify({
  layout:'serpentine',start:'LFO',length:2,side:'alternate',
  modes:['allowed','allowed','allowed','allowed','off','off','off','off']})));
 await openGenerator(page,'de');
 await expect(page.getByRole('spinbutton')).toHaveValue('2');
 await expect(page.locator('.types output')).toHaveText('12 mögliche Folgen');
});
