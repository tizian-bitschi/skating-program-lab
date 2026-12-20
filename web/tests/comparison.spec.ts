import type {Locator} from '@playwright/test';
import {configureSilver,entryAction,navigate,setEnabled} from './picker';
import {test,expect} from './search-fixture';
test.use({hasTouch:true});

async function checkTarget(button:Locator){
 await button.evaluate(el=>el.scrollIntoView({block:'center'}));
 const target=(await button.boundingBox())!;
 expect(target.width).toBeGreaterThanOrEqual(44);
 expect(target.height).toBeGreaterThanOrEqual(44);
 await expect(button).toBeInViewport({ratio:1});
 const nav=button.page().getByTestId('panel-suggestions');
 if(button.page().viewportSize()!.width<1100)expect(target.y+target.height).toBeLessThan((await nav.boundingBox())!.y);
}

test('phone comparison returns to the selected result page and reading position',async({page})=>{
 test.setTimeout(90000);
 await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByLabel('Language').selectOption('en');await configureSilver(page);
 await entryAction(page,'discover-programs').click();await expect(page.locator('.planning-search')).toContainText('All highest-value variants found.',{timeout:45000});
 const cards=page.locator('.planning-search>.result-browser');
 await cards.getByRole('checkbox').first().check();await cards.getByRole('button',{name:'Next programs',exact:true}).click();await cards.getByRole('checkbox').first().check();
 const open=page.getByTestId('open-comparison');
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:test.info().outputPath('phone-results.png')});
 await cards.getByRole('checkbox').nth(3).evaluate(el=>el.scrollIntoView({block:'center'}));
 await open.focus();
 const y=await page.evaluate(()=>scrollY);
 expect(y).toBeGreaterThan(0);
 await page.keyboard.press('Enter');const comparison=page.getByTestId('program-comparison');await expect(comparison).toBeVisible();await expect(cards).toBeHidden();
 await expect(comparison.getByRole('heading',{name:'Differences',exact:true})).toHaveCount(1);
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:test.info().outputPath('phone-compare.png')});
 await comparison.locator('summary').first().click();
 await navigate(page,'ability');await navigate(page,'suggestions');await expect(comparison).toBeVisible();
 await page.getByTestId('close-comparison').click();await expect(open).toBeFocused();await expect(cards.getByRole('spinbutton')).toHaveValue('2');await expect(cards.getByRole('checkbox').first()).toBeChecked();expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(3);
});

for(const width of [1280,390,360,320])test(`real comparison differences, exclusions and localized focus at ${width}px`,async({page})=>{
 test.setTimeout(120000);await page.setViewportSize({width,height:width===390?844:800});
 await page.goto('/');await page.getByLabel('Language').selectOption('en');await configureSilver(page);
 let creates=0;page.on('request',r=>{if(new URL(r.url()).pathname==='/api/v1/searches'&&r.method()==='POST')creates++;});
 await entryAction(page,'discover-programs').click();await expect(page.locator('.planning-search')).toContainText('All highest-value variants found.',{timeout:45000});
 const cards=page.locator('.planning-search>.result-browser');
 const filter=page.getByTestId('result-filter');
 for(const code of ['1Lz+1A+1A+SEQ','1Lz+1Lo']){
  await filter.fill(code);
  await cards.getByRole('checkbox',{checked:false}).first().check();
 }
 await filter.clear();
 await expect(cards.getByRole('checkbox')).toHaveCount(20);
 const open=page.getByTestId('open-comparison');
 const program=cards.getByTestId('result-details').first();
 await program.locator('summary').tap();
 for(const [locale,compare,remove,previous,next] of [
  ['en','Compare','Deselect program','Previous programs','Next programs'],
  ['de','Vergleichen','Programm abwählen','Vorherige Programme','Weitere Programme'],
  ['ru','Сравнить','Снять выбор программы','Предыдущие программы','Следующие программы']
 ] as const){
  await page.getByLabel('Language').selectOption(locale);
  await expect(open).toHaveText(compare+' (2)');
  await checkTarget(open);
  for(const name of [previous,next])await checkTarget(cards.getByRole('button',{name,exact:true}));
  const deselect=page.getByRole('button',{name:new RegExp('^'+remove+' [0-9]+$')}).first();
  await checkTarget(deselect);
  await expect(deselect).toHaveText(/[0-9]+ ×/);
  await checkRows(program);
 }
 await page.getByLabel('Language').selectOption('en');
 await filter.fill('1Lz+1A+1A+SEQ');
 const sequence=cards.getByTestId('result-details').first();
 if(await sequence.getAttribute('open')===null)await sequence.locator('summary').tap();
 await expect(sequence.getByText('1Lz+1A+1A+SEQ',{exact:true})).toBeVisible();
 // 2026/27 Scale of Values: single Lutz 0.60 and two single Axels at 1.10.
 await expect(sequence.getByRole('listitem').filter({hasText:'1Lz+1A+1A+SEQ'})).toContainText('2.80');
 await checkRows(sequence);
 await open.tap();const comparison=page.getByTestId('program-comparison');
 await expect(comparison.locator('[data-result-id]')).toHaveCount(2);
 if(width===1280){
  await page.setViewportSize({width,height:940});
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:test.info().outputPath('compare.png')});
  await page.setViewportSize({width,height:800});
 }
 for(const details of await comparison.locator('details').all())await details.locator('summary').click();
 await expect(comparison.getByText('Direct step into Axel assumed',{exact:true}).first()).toBeVisible();
 for(const locale of ['en','de','ru']){
  await page.getByLabel('Language').selectOption(locale);const back=page.getByTestId('close-comparison');await expect(back).toHaveAccessibleName(locale==='de'?'Zurück zu Vorschlägen':locale==='ru'?'Назад к вариантам':'Back to suggestions');
  for(const program of await comparison.getByTestId('result-details').all())await checkRows(program);
  await back.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');await checkTarget(back);
  expect(await back.evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el;})).toBe(true);await expect(back).toBeFocused();await expect(back).toHaveCSS('outline-style','solid');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:test.info().outputPath(`comparison-${width}-${locale}.png`)});
  const connection=comparison.getByRole('button',{name:/1Lz[+]1A[+]1A[+]SEQ/}).first();await connection.focus();await checkTarget(connection);
  expect(await connection.evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el;})).toBe(true);
  await page.screenshot({path:test.info().outputPath(`connection-${width}-${locale}.png`)});
 }
 await page.getByLabel('Language').selectOption('en');
 for(const code of ['1Lz+1A+1A+SEQ','1Lz+1Lo']){
  const action=comparison.getByRole('button',{name:`Exclude connection ${code}`,exact:true}).first();await action.focus();await page.keyboard.press('Enter');
  await expect(comparison.getByRole('button',{name:`Excluded ${code}`,exact:true}).first()).toHaveAttribute('aria-disabled','true');
 }
 expect(creates).toBe(1);await expect(comparison.getByTestId('adopt-comparison').first()).toBeDisabled();await expect(page.getByTestId('search-stale')).toBeVisible();
 await page.getByTestId('undo-exclusion').click();await expect(comparison.getByRole('button',{name:'Exclude connection 1Lz+1Lo',exact:true}).first()).toBeEnabled();
 await page.getByTestId('close-comparison').click();await page.getByRole('button',{name:'Update suggestions',exact:true}).click();await expect(page.locator('.planning-search')).toContainText('All highest-value variants found.',{timeout:45000});expect(creates).toBe(2);
});


async function checkRows(program:Locator){
 const rows=program.getByRole('listitem');
 await expect(rows.first()).toBeVisible();
 const clipped=await rows.evaluateAll(items=>{
  const range=new Range();
  for(const row of items){
   const walker=document.createTreeWalker(row,NodeFilter.SHOW_TEXT);
   while(walker.nextNode()){
    const text=walker.currentNode;
    if(text.parentElement?.closest('.visually-hidden'))continue;
    range.selectNodeContents(text);
    for(const line of range.getClientRects()){
     for(let parent=text.parentElement;parent;parent=parent.parentElement){
      const box=parent.getBoundingClientRect();
      if(line.left<Math.max(0,box.left)-1||line.right>Math.min(innerWidth,box.right)+1)
       return {text:text.textContent,parent:parent.tagName,left:line.left,right:line.right};
     }
    }
   }
  }
  return null;
 });
 expect(clipped).toBeNull();
}

test('German Flip fits the first expanded Bronze comparison program',async({page})=>{
 await page.setViewportSize({width:360,height:800});
 await page.goto('/');
 await page.getByLabel('Language').selectOption('de');
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').tap();
 await expect(page.locator('.planning-search')).toContainText('Alle Varianten mit höchstem Basiswert gefunden.');
 const cards=page.locator('.planning-search>.result-browser [data-result-id]');
 const flips=cards.filter({has:page.getByText('1F',{exact:true})});
 for(const index of [0,1])await flips.nth(index).getByRole('checkbox').tap();
 await page.getByTestId('open-comparison').tap();
 const first=page.getByTestId('program-comparison').getByTestId('result-details').first();
 await first.locator('summary').tap();
 await expect(first.getByText(/Flip/).first()).toBeVisible();
 await checkRows(first);
});
