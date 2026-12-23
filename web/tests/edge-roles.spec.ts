import {openPatternTools} from './pattern-tools';
import {expect,test,type Page} from '@playwright/test';
import {checkTarget,checkText} from './control-bounds';
import {selectStepCondition} from './step-condition';

const turns=['Bracket','Rocker','Counter','Loop','Twizzle','Mohawk','Choctaw'];
// Only Three Turns, so the edges are known: LFO → LBI → LFO → LBI → LFO.
// A Bracket has the same edges as a Three Turn. It gives more than one pattern.
async function threeTurns(page:Page,bracket='Off'){
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await page.getByRole('button',{name:'Free pattern',exact:true}).click();
 await page.getByRole('button',{name:'Same side',exact:true}).click();
 for(const turn of turns)await selectStepCondition(page,turn,turn==='Bracket'?bracket:'Off');
 await page.getByRole('button',{name:'Generate pattern',exact:true}).click();
 await expect(page.locator('.step-mark')).toHaveCount(4);
}
const generate=(page:Page)=>page.waitForResponse(response=>response.url().endsWith('/api/v1/step-patterns'));
const languages=[['de','Einlaufkante','Auslaufkante'],['ru','Ребро входа','Ребро выхода'],['en','Entry edge','Exit edge']] as const;

test('a Three Turn from LFO shows LBI as its exit and the entry of the next step',async({page},info)=>{
 await page.setViewportSize({width:1280,height:900});
 await threeTurns(page);
 const entries=page.locator('article svg text.code');
 await expect(entries).toHaveText(['LFO 3','LBI 3','LFO 3','LBI 3']);
 const exits=page.locator('.passes-table .row:not(.heading,.finish) b');
 await expect(exits).toHaveText(['LBI','LFO','LBI','LFO']);
 await expect(page.locator('.passes-table .heading')).toHaveText('StartLFO');
 await expect(page.locator('.passes-table .finish')).toHaveText('FinishLFO');
 for(const [locale,entry,exit] of languages){
  await page.getByLabel('Language').selectOption(locale);
  await expect(page.locator('.edge-roles span')).toHaveText([entry,exit]);
 }
 // Each label is above its part of the card.
 const [left,right]=await page.locator('.edge-roles span').evaluateAll(all=>all.map(el=>{const box=el.getBoundingClientRect();return box.x+box.width/2;}));
 const svg=(await page.locator('article svg').boundingBox())!;
 const column=(await exits.first().boundingBox())!;
 expect(Math.abs(left!-svg.x-svg.width/2)).toBeLessThan(3);
 expect(Math.abs(right!-column.x-column.width/2)).toBeLessThan(3);
 await page.screenshot({path:info.outputPath('edge-roles.png')});
 await page.setViewportSize({width:390,height:844});
 await expect(page.locator('.edge-roles>span').last()).toHaveText('Entry → exit');
 const caption=(await page.locator('.edge-roles').boundingBox())!;
 await expect.poll(async()=>(await page.locator('article').boundingBox())!.y-caption.y-caption.height).toBeLessThan(16);
 await expect(page.locator('.mobile-table .edge-pair')).toHaveText(['LFO → LBI','LBI → LFO','LFO → LBI','LBI → LFO']);
 await openPatternTools(page);
 await page.getByRole('button',{name:'Tracing only',exact:true}).click();
 await expect(page.locator('.edge-roles>span')).toHaveText('Entry edge');
});

test('the exit edge label is centered above the two pass columns',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await page.goto('/');
 await page.locator('#open-steps').click();
 await page.locator('.actions .main-action').click();
 const codes=page.locator('.passes-table .finish b');
 await expect(codes).toHaveCount(2);
 const label=(await page.locator('.edge-roles span').last().boundingBox())!;
 const [first,second]=await codes.evaluateAll(all=>all.map(el=>el.getBoundingClientRect().toJSON()));
 expect(Math.abs(label.x+label.width/2-(first.left+second.right)/2)).toBeLessThan(3);
});

for(const [width,height] of [[320,568],[390,844],[844,390],[1280,900],[1280,720]] as const){
 test(`the edge legend opens in each result view at ${width} x ${height}`,async({page})=>{
  await page.setViewportSize({width,height});
  await threeTurns(page);
  const views=width<1100?['Tracing and steps','Tracing only']:['Tracing and steps'];
  for(const view of views){
   if(view==='Tracing only'){
    await openPatternTools(page);
    await page.getByRole('button',{name:view,exact:true}).click();
   }
   for(const [locale,name,text] of [
    ['de','Kantenlegende',['Spurenbild: Einlaufkante','L/R = links/rechts']],['ru','Обозначения рёбер',['Рисунок следа: Ребро входа','L/R = левая/правая']],['en','Edge legend',['Step tracing: Entry edge','L/R = left/right']]
   ] as const){
    await page.getByLabel('Language').selectOption(locale);
    const before=await page.locator('article').boundingBox();
    await openPatternTools(page);
    const button=page.getByRole('button',{name,exact:true});
    await checkTarget(button);
    await checkText(button);
    await button.press('Enter');
    const legend=page.locator('#edge-legend');
    await expect(legend).toBeInViewport({ratio:1});
    for(const line of text)await expect(legend.locator('p').filter({hasText:line})).toBeVisible();
    await checkText(legend);
    // The legend is above the page and leaves the tracing in place.
    expect(await page.locator('article').boundingBox()).toEqual(before);
    await page.keyboard.press('Escape');
    await expect(legend).toBeHidden();
    await expect(width<1100?page.getByTestId('pattern-tools'):button).toBeFocused();
   }
  }
 });
}

test('the legend names the edges that the step rows show',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await threeTurns(page);
 for(const [width,height,roles,first] of [
  [390,844,'Entry edge → Exit edge','LFO → LBI'],[568,320,'Exit edge','LBI'],[1280,900,'Exit edge','LBI']
 ] as const){
  await page.setViewportSize({width,height});
  await expect(page.locator('.row:not(.heading,.finish):visible').first().locator('.edge-pair,b').first()).toHaveText(first);
  await openPatternTools(page);
  await page.getByRole('button',{name:'Edge legend',exact:true}).click();
  await expect(page.locator('#edge-legend p').nth(1)).toHaveText(`Steps: ${roles}`);
  await page.keyboard.press('Escape');
 }
});

test('mouse users read how to select the next pattern and get it with the mouse and the keyboard',async({page})=>{
 await page.setViewportSize({width:1280,height:900});
 await threeTurns(page,'Allowed');
 for(const [locale,text,help,close] of [
  ['de','Wähle „Nächste Folge“ für ein neues Muster.','Hilfe','Schließen'],
  ['ru','Выберите «Следующая связка» для нового рисунка.','Справка','Закрыть'],
  ['en','Select “Next pattern” for a new pattern.','Help','Close']
 ] as const){
  await page.getByLabel('Language').selectOption(locale);
  await expect(page.locator('.deck').getByText(text,{exact:true})).toBeVisible();
  await expect(page.locator('#area-steps')).not.toContainText(/Wische|Swipe|Смахните/);
  await page.getByRole('button',{name:help,exact:true}).click();
  await expect(page.getByRole('dialog').getByText(text,{exact:true})).toBeVisible();
  await page.getByRole('button',{name:close,exact:true}).click();
 }
 const next=page.getByRole('button',{name:'Next pattern',exact:true});
 await Promise.all([generate(page),next.click()]);
 await expect(next).toBeFocused();
 await Promise.all([generate(page),next.press('Enter')]);
 await expect(page.locator('.step-mark')).toHaveCount(4);
});

test('pass, settings and SVG actions have the same names on a phone and on a desktop',async({page})=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('de');
 await page.locator('#open-steps').click();
 await page.getByRole('button',{name:'Folge erzeugen',exact:true}).click();
 for(const [locale,names] of [
  ['de',['Erster Durchgang','Wiederholung','SVG speichern','Einstellungen ändern']],
  ['ru',['Первый проход','Повтор','Изменить настройки','Скачать SVG']],
  ['en',['First pass','Repeat','Change settings','Download SVG']]
 ] as const){
  await page.getByLabel('Language').selectOption(locale);
  for(const width of [390,1280]){
   await page.setViewportSize({width,height:844});
   if(width===390)await page.getByTestId('pattern-tools').click();
   for(const name of names)await expect(page.getByRole('button',{name,exact:true})).toBeVisible();
  }
 }
 await page.setViewportSize({width:320,height:568});
 await expect(page.locator('.passes button')).toHaveText(['First pass','Repeat']);
 for(const button of await page.locator('.passes button').all())await checkText(button);
});

test.describe('touch',()=>{
 test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
 test('touch users read about the swipe and can use the button',async({page})=>{
  await threeTurns(page,'Allowed');
  await page.getByRole('button',{name:'Help',exact:true}).tap();
  await expect(page.getByRole('dialog')).toContainText('Swipe left or select “Next pattern” for a new pattern.');
  await page.getByRole('button',{name:'Close',exact:true}).tap();
  const next=page.getByRole('button',{name:'Next pattern',exact:true});
  await Promise.all([generate(page),next.tap()]);
  await expect(page.locator('.mobile-table .edge-pair').first()).toHaveText('LFO → LBI');
 });
});
