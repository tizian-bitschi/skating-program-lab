import {openPlanner,add,renameProgram} from './picker';
import {checkTarget} from './control-bounds';
import type {Locator,Page} from '@playwright/test';
import {configureSilver,entryAction,navigate,setEnabled} from './picker';
import {test,expect} from './search-fixture';
test.use({hasTouch:true});

async function checkComparisonTarget(button:Locator){
 await button.evaluate(el=>el.scrollIntoView({block:'center'}));
 await checkTarget(button);
 const target=(await button.boundingBox())!;
 const nav=button.page().getByTestId('panel-suggestions');
 if(button.page().viewportSize()!.width<1100)expect(target.y+target.height).toBeLessThan((await nav.boundingBox())!.y);
}

test('comparison returns to page one after deselecting program 21',async({page})=>{
 test.setTimeout(90000);
 await page.setViewportSize({width:390,height:844});
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await configureSilver(page);
 await navigate(page,'suggestions');await page.getByTestId('calculate').click();
 await expect(page.locator('.planning-search')).toContainText('All highest-value variants found.',{timeout:45000});
 const cards=page.locator('.planning-search>.result-browser');
 const choices=cards.getByRole('checkbox');
 await expect(choices).toHaveCount(20);
 for(const choice of await choices.all())await choice.check();
 await cards.getByRole('button',{name:'Next programs',exact:true}).click();
 await choices.first().check();
 const open=page.getByTestId('open-comparison');
 const comparison=page.getByTestId('program-comparison');
 await open.click();
 const previous=comparison.getByRole('button',{name:'Previous programs'});
 const next=comparison.getByRole('button',{name:'Next programs'});
 await next.press('Enter');
 await expect(comparison.locator('[data-result-id]')).toHaveCount(1);
 await expect(previous).toBeFocused();
 await page.keyboard.press('Space');
 await expect(next).toBeFocused();
 await page.keyboard.press('Enter');
 await expect(comparison.locator('[data-result-id]')).toHaveCount(1);
 await page.getByTestId('close-comparison').click();
 await choices.first().uncheck();
 await open.click();
 await expect(comparison.locator('[data-result-id]')).toHaveCount(20);
});

test('phone comparison returns to the selected result page and reading position',async({page})=>{
 test.setTimeout(90000);
 await page.setViewportSize({width:390,height:844});await openPlanner(page);await page.getByLabel('Language').selectOption('en');await configureSilver(page);
 await navigate(page,'suggestions');await page.getByTestId('calculate').click();await expect(page.locator('.planning-search')).toContainText('All highest-value variants found.',{timeout:45000});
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
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');await configureSilver(page);
 let creates=0;page.on('request',r=>{if(new URL(r.url()).pathname==='/api/v1/searches'&&r.method()==='POST')creates++;});
 await navigate(page,'suggestions');await page.getByTestId('calculate').click();await expect(page.locator('.planning-search')).toContainText('All highest-value variants found.',{timeout:45000});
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
  ['en','Compare','Deselect suggestion','Previous programs','Next programs'],
  ['de','Vergleichen','Vorschlag abwählen','Vorherige Vorschläge','Weitere Vorschläge'],
  ['ru','Сравнить','Снять выбор варианта','Предыдущие программы','Следующие программы']
 ] as const){
  await page.getByLabel('Language').selectOption(locale);
  await expect(open).toHaveText(compare+' (2)');
  await checkComparisonTarget(open);
  for(const name of [previous,next])await checkComparisonTarget(cards.getByRole('button',{name,exact:true}));
  const deselect=page.getByRole('button',{name:new RegExp('^'+remove+' [0-9]+$')}).first();
  await checkComparisonTarget(deselect);
  await expect(deselect).toHaveText(/[0-9]+ ×/);
  await checkRows(program);
 }
 await page.getByLabel('Language').selectOption('en');
 await filter.fill('1Lz+1A+1A+SEQ');
 const sequence=cards.getByTestId('result-details').first();
 if(await sequence.getAttribute('open')===null)await sequence.locator('summary').tap();
 await expect(sequence.getByText('1Lz+1A+1A+SEQ',{exact:true})).toBeVisible();
 await expect(sequence.locator('summary')).not.toContainText('Jump sequence');
 await expect(sequence.getByRole('listitem').filter({hasText:'1Lz+1A+1A+SEQ'}).getByText('Jump sequence',{exact:true})).toBeVisible();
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
  await back.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');await checkComparisonTarget(back);
  expect(await back.evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el;})).toBe(true);await expect(back).toBeFocused();await expect(back).toHaveCSS('outline-style','solid');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:test.info().outputPath(`comparison-${width}-${locale}.png`)});
  const connection=comparison.getByRole('button',{name:/1Lz[+]1A[+]1A[+]SEQ/}).first();await connection.focus();await checkComparisonTarget(connection);
  expect(await connection.evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el;})).toBe(true);
  await page.screenshot({path:test.info().outputPath(`connection-${width}-${locale}.png`)});
 }
 await page.getByLabel('Language').selectOption('en');
 const action=comparison.getByRole('button',{name:'Exclude sequence 1Lz+1A+1A+SEQ',exact:true}).first();
 await action.press('Enter');
 await expect(comparison.getByRole('button',{name:'Excluded 1Lz+1A+1A+SEQ',exact:true}).first()).toBeDisabled();
 await expect(comparison.getByTestId('save-comparison-variant').first()).toBeDisabled();
 expect(creates).toBe(1);await expect(comparison.getByTestId('adopt-comparison').first()).toBeDisabled();await expect(page.getByTestId('search-stale')).toBeVisible();
 await page.getByTestId('undo-exclusion').click();await expect(comparison.getByRole('button',{name:'Exclude combination 1Lz+1Lo',exact:true}).first()).toBeDisabled();
 await page.getByTestId('close-comparison').click();await page.getByRole('button',{name:'Calculate suggestions',exact:true}).click();await expect(page.locator('.planning-search')).toContainText('All highest-value variants found.',{timeout:45000});expect(creates).toBe(2);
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
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('de');
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').tap();
 await expect(page.locator('.planning-search')).toContainText('Alle Vorschläge mit höchstem Basiswert gefunden.');
 const cards=page.locator('.planning-search>.result-browser [data-result-id]');
 const flips=cards.filter({has:page.getByText('1F',{exact:true})});
 for(const index of [0,1])await flips.nth(index).getByRole('checkbox').tap();
 await page.getByTestId('open-comparison').tap();
 const first=page.getByTestId('program-comparison').getByTestId('result-details').first();
 await first.locator('summary').tap();
 await expect(first.getByText(/Flip/).first()).toBeVisible();
 await checkRows(first);
});

// Adult announcement, 16 July 2026 and Communication 2786. Four jump slots,
// one pair ending in Lo or T. Two F and two Lo (4 × 0.50) plus S or T
// (0.40) reach the upper bound. See the enumeration in guide/suggestions.md.
const bronzeLayouts=[
 '1F+1Lo 1F 1Lo 1S','1F+1Lo 1F 1Lo 1T',
 '1Lo+1Lo 1F 1F 1S','1Lo+1Lo 1F 1F 1T',
 '1S+1Lo 1F 1F 1Lo','1T+1Lo 1F 1F 1Lo',
 '1F+1T 1F 1Lo 1Lo','1Lo+1T 1Lo 1F 1F'
];
for(const width of [360,390])test(`Bronze without Lutz compares eight layouts by name at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:width===390?844:800});
 await openPlanner(page);
 const language=page.getByLabel('Language');
 await language.selectOption('de');
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').tap();
 await expect(page.locator('.planning-search')).toContainText('Alle Vorschläge mit höchstem Basiswert gefunden.');
 await expect(page.getByTestId('search-maximum')).toContainText('10,70');
 const cards=page.locator('.planning-search>.result-browser [data-result-id]');
 await expect(cards).toHaveCount(8);
 await expect(page.getByRole('checkbox',{name:'Meine Kür vergleichen'})).toHaveCount(0);
 await expect(page.locator('.confirmed')).toHaveText('Bestätigte Vorschläge: 8');
 const key=(codes:string[])=>[...codes].sort().join(' ');
 const expected=bronzeLayouts.map(layout=>key([...layout.split(' '),'CCSp1','CLSp1','ChSq1'])).sort();
 const summariesBeforeExpansion=await cards.locator('summary .codes').allInnerTexts();
 expect(summariesBeforeExpansion.map(text=>key(text.split(' · '))).sort()).toEqual(expected);
 const orders:string[][]=[];
 for(const card of await cards.all()){
  await card.locator('summary').tap();
  await expect(card.locator('summary')).toContainText('Alle Elemente anzeigen');
  await expect(card.locator('.suggestion-elements')).not.toContainText('Ergänzt');
  await expect(card.getByTestId('exclude-result')).toHaveText(/Sprungkombination .+ ausschließen/);
  const codes=await card.locator('code').allTextContents();
  orders.push(codes);
  const jumps=codes.filter(code=>code.startsWith('1')).flatMap(code=>code.split('+'));
  expect(jumps.sort()).toEqual(['1F','1F','1Lo','1Lo',expect.stringMatching(/^1[ST]$/)]);
  const values=await card.locator('.suggestion-element-heading strong').allTextContents();
  const sum=(type:RegExp)=>values.reduce((n,value,i)=>n+(type.test(codes[i]!)?Number(value.replace(',','')):0),0);
  expect([sum(/^1/),sum(/Sp1$/),sum(/^ChSq1$/),sum(/./)]).toEqual([240,480,350,1070]);
  await card.locator('summary').tap();
 }
 expect(orders.map(key).sort()).toEqual(expected);
 const choice=(code:string)=>cards.filter({hasText:'1F+1Lo'}).filter({has:page.getByText(code,{exact:true})});
 for(const code of ['1S','1T'])await choice(code).getByRole('checkbox').tap();
 const filter=page.getByTestId('result-filter');
 await filter.fill('1S');
 await expect(cards).toHaveCount(3);
 const open=page.getByTestId('open-comparison');
 await open.press('Enter');
 const comparison=page.getByTestId('program-comparison');
 const summaries=comparison.getByTestId('result-details').locator('summary');
 for(const [locale,common,salchow,toe,credit] of [
  ['de','Gemeinsame Elemente','Salchow','Toeloop','0,40'],
  ['en','Common elements','Salchow','Toe loop','0.40'],
  ['ru','Общие элементы','Сальхов','Тулуп','0,40']
 ] as const){
  await language.selectOption(locale);
  await expect(comparison.locator('summary').filter({hasText:common+' · 6'})).toBeVisible();
  for(const [code,name] of [['1S',salchow],['1T',toe]] as const){
   const summary=summaries.filter({hasText:code});
   await expect(summary).toContainText(name);
   await expect(summary.getByText(credit,{exact:true})).toBeVisible();
  }
  await checkRows(comparison);
  if(width===390&&locale==='en'){
   await page.evaluate(()=>window.scrollTo(0,0));
   await page.screenshot({path:test.info().outputPath('bronze-comparison.png')});
  }
 }
 await language.selectOption('de');
 await expect(page.getByTestId('comparison-reference')).toHaveCount(0);
 await page.getByTestId('close-comparison').tap();
 await expect(filter).toHaveValue('1S');
 await filter.clear();
 await cards.filter({hasText:'1Lo+1Lo'}).filter({has:page.getByText('1S',{exact:true})}).getByRole('checkbox').tap();
 await open.tap();
 await expect(summaries).toHaveCount(3);
 await expect(summaries.filter({hasText:'1Lo+1Lo'})).toContainText('1,00');
 for(const locale of ['de','en','ru']){
  await language.selectOption(locale);
  await checkRows(comparison);
 }
 await language.selectOption('de');
 const selected=comparison.locator('[data-result-id]').filter({hasText:'1T'});
 const order=orders.find(row=>row.includes('1T')&&row.includes('1F+1Lo'))!;
 await selected.getByTestId('adopt-comparison').tap();
 await expect(page.getByTestId('program-entry').locator('code')).toHaveText(order);
 await expect(page.getByTestId('assessment')).toContainText('10,70');
 await page.getByTestId('undo-adoption').tap();
 await expect(page.getByTestId('program-entry')).toHaveCount(0);
});

test('Silver keeps selections 1 and 21 when a filter hides both',async({page})=>{
 test.setTimeout(60000);
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await configureSilver(page);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 await expect(page.getByText('All highest-value variants found.')).toBeVisible({timeout:45000});
 const list=page.locator('.planning-search>.result-browser');
 const choice=list.getByRole('checkbox').first();
 const compare=page.getByTestId('open-comparison');
 await choice.press('Space');
 await expect(choice).toBeFocused();
 await expect(compare).toHaveText('Compare (1)');
 await expect(compare).toBeDisabled();
 const first=list.getByTestId('result-details').first();
 await first.locator('summary').press('Enter');
 for(const [language,label] of [['de','Alle Elemente anzeigen'],['ru','Показать все элементы'],['en','Show all elements']] as const){
  await page.getByLabel('Language').selectOption(language);
  await expect(first.locator('summary')).toContainText(label);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,900]] as const){
   await page.setViewportSize({width,height});
   await checkRows(first);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
   await checkComparisonTarget(compare);
  }
 }
 await list.getByRole('button',{name:'Next programs'}).press('Enter');
 await expect(choice).toHaveAccessibleName('Compare 21');
 await choice.tap();
 await page.getByTestId('result-filter').fill('3A');
 await expect(list.getByRole('checkbox')).toHaveCount(0);
 await expect(compare).toHaveText('Compare (2)');
 await compare.press('Enter');
 await expect(page.getByTestId('program-comparison').locator('summary strong')).toHaveText(['Suggestion 1','Suggestion 21']);
 await page.goBack();
 await expect(compare).toBeFocused();
 const remove=page.getByRole('button',{name:'Deselect suggestion 21',exact:true});
 await remove.press('Enter');
 await expect(page.getByRole('button',{name:'Deselect suggestion 1',exact:true})).toBeFocused();
 await expect(compare).toHaveText('Compare (1)');
 await expect(compare).toBeDisabled();
 await page.getByTestId('filter-reset').press('Enter');
 await expect(page.getByTestId('result-filter')).toBeFocused();
 await expect(choice).toHaveAccessibleName('Compare 1');
 await expect(choice).toBeChecked();
 await list.getByRole('button',{name:'Next programs'}).tap();
 await expect(choice).toHaveAccessibleName('Compare 21');
 await expect(choice).not.toBeChecked();
});

async function filterBronzeWithoutLutz(page:Page,code:string){
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 await page.getByTestId('result-filter').fill(code);
}

test('one Bronze suggestion compares with the selected current program',async({page})=>{
 await openPlanner(page);
 const language=page.getByLabel('Language');
 await language.selectOption('en');
 await add(page,'ChSq1');
 await filterBronzeWithoutLutz(page,'1F+1Lo');
 const list=page.locator('.planning-search>.result-browser');
 const choice=list.locator('[data-result-id]').filter({has:page.getByText('1S',{exact:true})}).getByRole('checkbox');
 await choice.check();
 const compare=page.getByTestId('open-comparison');
 await expect(compare).toBeDisabled();
 for(const [locale,label] of [['de','Meine Kür vergleichen'],['ru','Сравнить мою программу'],['en','Compare my program']] as const){
  await language.selectOption(locale);
  const include=page.getByRole('checkbox',{name:label});
  await include.press('Space');
  await expect(include).toBeFocused();
  await expect(compare).toBeEnabled();
  for(const [width,height] of [[320,568],[844,390],[1280,900],[390,844]] as const){
   await page.setViewportSize({width,height});
   await checkComparisonTarget(compare);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  if(locale!=='en')await include.tap();
 }
 await expect(compare).toHaveText('Compare (2)');
 await compare.press('Enter');
 const comparison=page.getByTestId('program-comparison');
 const current=comparison.getByTestId('comparison-reference');
 await expect(current.locator('summary')).toContainText('3.50 BV');
 await expect(current.locator('summary')).toContainText('+7.20');
 await expect(current.locator('summary')).not.toContainText('Same whole-element composition');
 await expect(comparison.getByTestId('adopt-comparison')).toHaveCount(1);
 const shared=comparison.getByTestId('comparison-shared');
 await expect(shared.locator('summary')).toHaveText('Common elements · 1');
 await shared.locator('summary').tap();
 await expect(shared.locator('p')).toHaveText('ChSq1');
 const changes=comparison.getByTestId('result-details').locator('summary .change .codes');
 expect((await changes.allTextContents()).sort()).toEqual(['1F','1F+1Lo','1Lo','1S','CCSp1','CLSp1']);
 for(const locale of ['de','ru','en']){
  await language.selectOption(locale);
  for(const [width,height] of [[320,568],[844,390],[1280,900],[390,844]] as const){
   await page.setViewportSize({width,height});
   await checkRows(comparison);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
 }
 await shared.evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.screenshot({path:test.info().outputPath('current-comparison.png')});
 await page.goBack();
 await expect(compare).toBeFocused();
 await expect(choice).toBeChecked();
 await expect(page.getByRole('checkbox',{name:'Compare my program'})).toBeChecked();
});

for(const [width,height] of [[390,844],[320,568],[844,390],[1280,900]] as const){
 test(`Bronze comparison shows each difference once at ${width}px`,async({page},info)=>{
  await page.setViewportSize({width,height});
  await openPlanner(page);
  const language=page.getByLabel('Language');
  await language.selectOption('en');
  await filterBronzeWithoutLutz(page,'1F+1Lo');
  const matches=page.locator('.planning-search>.result-browser').getByRole('checkbox');
  await expect(matches).toHaveCount(2);
  for(const match of await matches.all())await match.check();
  const open=page.getByTestId('open-comparison');
  await open.press('Enter');
  const comparison=page.getByTestId('program-comparison');
  const programs=comparison.getByTestId('result-details');
  await expect(programs).toHaveCount(2);
  for(const [locale,common,label,value] of [
   ['en','Common elements','Difference','0.40'],
   ['de','Gemeinsame Elemente','Unterschied','0,40'],
   ['ru','Общие элементы','Различие','0,40']
  ] as const){
   await language.selectOption(locale);
   await expect(comparison.getByTestId('comparison-shared').locator('summary')).toHaveText(common+' · 6');
   const capture=async(state:string)=>{
    // Keep the fixed navigation below the entire comparison in guide images.
    if(width!==390||locale!=='en')return;
    await page.setViewportSize({width,height:2200});
    await comparison.screenshot({path:info.outputPath(`bronze-${state}.png`)});
    await page.setViewportSize({width,height});
   };
   await capture('short');
   for(const summary of await programs.locator('summary').all()){
    await checkComparisonTarget(summary);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(summary).toHaveCSS('outline-style','solid');
   }
   await capture('full');
   for(const code of ['1S','1T']){
    const program=programs.filter({has:page.getByText(code,{exact:true})});
    const occurrence=program.getByText(code,{exact:true}).filter({visible:true});
    await expect(occurrence).toHaveCount(1);
    expect((await program.ariaSnapshot()).split(code)).toHaveLength(2);
    await expect(program.getByRole('listitem')).toHaveCount(7);
    const changed=program.getByRole('listitem').filter({hasText:label});
    await expect(changed.locator('code')).toHaveText(code);
    await expect(changed.locator('strong')).toHaveText(value);
    await checkRows(program);
    const summary=program.locator('summary');
    await summary.tap();
    await expect(occurrence).toHaveCount(1);
    await expect(summary.locator('.codes')).toHaveText([code]);
    await expect(summary).toContainText(value);
    expect((await program.ariaSnapshot()).split(code)).toHaveLength(2);
   }
  }
  await page.getByTestId('close-comparison').tap();
  await expect(open).toBeFocused();
 });
}

test('Bronze comparison marks only the extra solo Flip',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await filterBronzeWithoutLutz(page,'1S');
 const cards=page.locator('.planning-search>.result-browser [data-result-id]');
 for(const pair of ['1Lo+1Lo','1F+1Lo'])await cards.filter({hasText:pair}).getByRole('checkbox').check();
 await page.getByTestId('open-comparison').click();
 const duplicate=page.getByTestId('program-comparison').getByTestId('result-details').filter({hasText:'1Lo+1Lo'});
 const summary=duplicate.locator('summary');
 await expect(summary.getByText('1F',{exact:true})).toHaveCount(1);
 await summary.click();
 const flips=duplicate.getByRole('listitem').filter({has:page.getByText('1F',{exact:true})});
 await expect(flips.locator('strong')).toHaveText(['0.50','0.50']);
 await expect(flips.first()).not.toContainText('Difference');
 await expect(flips.last()).toContainText('Difference');
});

test('Winter joins a Bronze comparison only on request',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 for(const code of ['1Lz','SSp1','ChSq1'])await add(page,code);
 await renameProgram(page,'Winter');
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 await page.locator('.planning-search>.result-browser').getByRole('checkbox').first().check();
 const compare=page.getByTestId('open-comparison');
 await expect(compare).toBeDisabled();
 await page.getByRole('checkbox',{name:'Compare my program'}).check();
 await expect(compare).toHaveText('Compare (2)');
 await compare.click();
 const current=page.getByTestId('comparison-reference');
 await expect(current.locator('summary')).toContainText('Winter');
 await expect(current.locator('summary')).toContainText('5.70');
 await current.locator('summary').click();
 await expect(current.getByRole('listitem').locator('code')).toHaveText(['1Lz','SSp1','ChSq1']);
});
