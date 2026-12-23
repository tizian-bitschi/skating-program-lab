import {expect,test,type Page} from '@playwright/test';
import {checkText} from './control-bounds';
import {openPatternTools} from './pattern-tools';

// A glide on LFO, a Choctaw to RBI and a Three Turn to RFO. The repeat is the mirror image.
const code='SA-LFO-81';
async function expectExercise(page:Page){
 const card=page.getByRole('article');
 await expect(card.locator('text.code')).toHaveText(['LFO Cho','RBI 3']);
 await expect(card).toContainText('RFO');
}
async function openGenerator(page:Page){
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
}

test('a shared link opens its pattern and leaves a clean address',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('skating-c2-language','en'));
 await page.goto('/#steps='+code);
 await expectExercise(page);
 expect(new URL(page.url()).hash).toBe('');
 await page.getByRole('button',{name:'Change settings'}).click();
 await expect(page.getByRole('button',{name:'S pattern',pressed:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Alternate sides',pressed:true})).toBeVisible();
 await expect(page.getByLabel('Starting edge')).toHaveValue('LFO');
 await expect(page.getByRole('spinbutton',{name:'Length'})).toHaveValue('2');
 await page.getByRole('button',{name:'Cancel'}).click();
 await page.reload();
 await expectExercise(page);
 await page.getByRole('button',{name:'Next pattern'}).click();
 await expect(page.locator('.position')).toHaveText('Pattern 1 of 23');
 await page.getByRole('button',{name:'Previous pattern'}).click();
 await expectExercise(page);
});

test('a link in the open generator keeps the current pattern as the previous one',async({page})=>{
 await openGenerator(page);
 await page.getByRole('button',{name:'Generate pattern'}).click();
 const card=page.getByRole('article');
 const first=await card.innerText();
 await page.evaluate(code=>{location.hash='steps='+code;},code);
 await expectExercise(page);
 await page.getByRole('button',{name:'Previous pattern'}).click();
 await expect(card).toHaveText(first,{useInnerText:true});
});

test('the settings open a code or a link and keep the pattern after an invalid code',async({page},info)=>{
 await page.setViewportSize({width:320,height:568});
 await openGenerator(page);
 const input=page.getByLabel('Open a code');
 const open=page.getByRole('button',{name:'Open',exact:true});
 await expect(open).toBeDisabled();
 await input.fill(' sa-lfo-81 ');
 await open.click();
 await expectExercise(page);
 await page.getByRole('button',{name:'Change settings'}).click();
 // The first two steps do not return to the edge.
 await input.fill('SA-LFO-48');
 await page.locator('#pattern-settings').evaluate(form=>form.scrollTo(0,form.scrollHeight));
 await page.screenshot({path:info.outputPath('open-code.png'),animations:'disabled'});
 await input.press('Enter');
 await expect(page.getByRole('alert')).toHaveText('No pattern has this code. Check the code.');
 await page.getByRole('button',{name:'Cancel'}).click();
 await expectExercise(page);
 await page.getByRole('button',{name:'Change settings'}).click();
 await input.fill('https://example.test/#steps=FS-RBI-3355');
 await input.press('Enter');
 await expect(page.getByRole('article').locator('text.code')).toHaveText(['RBI Rk','RFI Rk','RBI Loop','RBI Loop']);
 await expect(page.locator('.position')).toHaveText('FS-RBI-3355');
});

test('a computer copies the link and shows it if the clipboard is not available',async({page})=>{
 await page.setViewportSize({width:1280,height:800});
 await page.addInitScript(()=>{
  const store=window as unknown as {copied?:string,blocked?:boolean};
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async(text:string)=>{
   if(store.blocked)throw new Error('blocked');
   store.copied=text;
  }}});
 });
 await openGenerator(page);
 await page.getByLabel('Open a code').fill(code);
 await page.getByRole('button',{name:'Open',exact:true}).click();
 await expectExercise(page);
 const url=new URL('/#steps='+code,page.url()).href;
 await page.getByRole('button',{name:'Share'}).click();
 await expect(page.locator('.notice')).toHaveText('Link copied');
 expect(await page.evaluate(()=>(window as unknown as {copied:string}).copied)).toBe(url);
 await expect(page.locator('.notice')).toHaveCount(0);
 await page.evaluate(()=>{(window as unknown as {blocked:boolean}).blocked=true;});
 await page.getByRole('button',{name:'Share'}).click();
 await expect(page.locator('.notice')).toHaveText('Copy this link: '+url);
});

test('a phone uses its share dialog and accepts a cancellation',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'share',{value:async(data:ShareData)=>{
   (window as unknown as {shared:ShareData}).shared=data;
   throw new DOMException('closed','AbortError');
  }});
 });
 await openGenerator(page);
 await page.getByLabel('Open a code').fill(code);
 await page.getByRole('button',{name:'Open',exact:true}).click();
 await expectExercise(page);
 for(const [locale,name] of [['de','Teilen'],['ru','Поделиться'],['en','Share']]){
  await page.getByLabel('Language').selectOption(locale!);
  await openPatternTools(page);
  const button=page.getByRole('button',{name:name+' '+code});
  await checkText(button);
  await button.click();
  expect(await page.evaluate(()=>(window as unknown as {shared:ShareData}).shared.url)).toBe(new URL('/#steps='+code,page.url()).href);
  await expect(page.locator('.notice')).toHaveCount(0);
 }
 await expectExercise(page);
});
