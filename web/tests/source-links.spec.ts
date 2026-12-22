import {references,topic} from '../src/source-topics';
import {selectCategory} from './category';
import {add,openPicker,openPlanner} from './picker';
import {navigate} from './picker';
import {test,expect} from '@playwright/test';
test('original source edition link preserves exact reference',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await navigate(page,'suggestions');
 await page.getByRole('button',{name:/Rules and sources/}).click();
 const sources=page.locator('#area-sources .sources');
 await expect(sources).not.toHaveAttribute('open','');
 await sources.locator('summary').press('Enter');
 await expect(sources).not.toContainText('Skating Program Lab input contract');
 await expect(sources.locator('li')).toHaveCount(5);
 await expect(sources.getByRole('heading',{name:'Application assumption'})).toBeVisible();
 await expect(sources).toContainText('Each listed jump has a positive rotation count.');
 const adult=sources.locator('li').first();
 await expect(adult).toContainText('16 July 2026');
 await expect(adult).toContainText('p. 11');
 await expect(adult).toContainText('Jumps and repetitions');
 await expect(adult).toContainText('p. 11 · Jumps and repetitions · Spin types and levels · Step sequence · Choreographic spins and sequences');
 await expect(sources).not.toContainText(/deduction|GOE|duration|issue-39|isu-adult/i);
 const reference=page.locator('.sources li').filter({hasText:'ISU Communication 2786'});
 await expect(reference).toContainText('2 June 2026');
 await expect(reference.getByRole('link',{name:/Open original source/})).toHaveAttribute('href','https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Governance/Transparency/ISU-Communications/2786-SinglesPairs-SOV-Update-260602-1780481099-6311.pdf');
 await page.getByLabel('Language').selectOption('de');await expect(reference.getByRole('link',{name:/Originalquelle öffnen/})).toBeVisible();
 await expect(adult).toContainText('S. 11 · Sprünge und Wiederholungen');
 await page.getByLabel('Language').selectOption('ru');await expect(reference.getByRole('link',{name:/Открыть оригинал источника/})).toBeVisible();
 await expect(adult).toContainText('с. 11 · Прыжки и повторы');
});

test.use({hasTouch:true});
const originals=[
  'https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Fansite/Figure-Skating/2026-2027/Events/Adult-Skating/Documents/IAFSC-Technical-Announcement---2026-27--1--1786956273-6936.pdf',
  'https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Governance/Transparency/ISU-Communications/2786-SinglesPairs-SOV-Update-260602-1780481099-6311.pdf',
  'https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Sports-Rules/Figure-Skating-Rules/Handbooks-Single-%26-Pair-Skating/TP-HandbookSingles-26-27-15-July-2026-1784641784-3364.pdf',
  'https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/uploads/isunewrevamp/document/original/f0e21d6e25df4e42395cb70a6c06b269b590597e823034cbd94476e1ea6dd502.pdf',
  'https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Governance/Isu-Regulations/2026-FS---Pair-Sports-Rules-FINAL-20260513-1778685370-9916.pdf',
  'https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Governance/Transparency/ISU-Communications/2788-SP-Levels-and-GOE-2026-Updated-MAY-19-1779351385-9626.pdf'
 ];
const bronzeCases=[
 {
  locale:'en',
  stepLimit:'Not allowed: StSq, ChSp1.',
  button:'Rules · Adult Bronze',
  title:'Application assumption',
  assumption:'Each listed jump has a positive rotation count.',
  limit:'p. 11 · Each listed jump can occur at most twice.',
  credit:'Rule 612, p. 71. Only the extra jump loses its value in skating order.',
  topics:{
   announcement:'p. 11 · Jumps and repetitions · Spin types and levels · Step sequence · Choreographic spins and sequences p. 4 · Rule precedence',
   values:'pp. 2–9, 14 · Base values for jumps, spins and sequences',
   handbook:'pp. 14–25 · Spin and sequence recognition p. 2 · Elements without value pp. 6, 30–33 · Jump calls',
   questions:'p. 1 · Question 2, starred jumps',
   rules:'Rule 610, p. 65 · Jump combinations'
  }
 },
 {
  locale:'de',
  stepLimit:'Nicht erlaubt: StSq, ChSp1.',
  button:'Regeln · Adult Bronze',
  title:'Annahme der Anwendung',
  assumption:'Jeder gelistete Sprung hat mehr als null Umdrehungen.',
  limit:'S. 11 · Jeder gelistete Sprung ist höchstens zweimal erlaubt.',
  credit:'Regel 612, S. 71. In Laufreihenfolge verliert nur der überzählige Sprung seinen Wert.',
  topics:{
   announcement:'S. 11 · Sprünge und Wiederholungen · Pirouettenarten und Level · Schrittfolge · Choreografische Pirouetten und Sequenzen S. 4 · Regelvorrang',
   values:'S. 2–9, 14 · Basiswerte für Sprünge, Pirouetten und Folgen',
   handbook:'S. 14–25 · Anerkennung von Pirouetten und Folgen S. 2 · Elemente ohne Wert S. 6, 30–33 · Sprungentscheidungen',
   questions:'S. 1 · Frage 2, Sprünge mit Stern',
   rules:'Regel 610, S. 65 · Sprungkombinationen'
  }
 },
 {
  locale:'ru',
  stepLimit:'Запрещены StSq и ChSp1.',
  button:'Правила · Adult Бронза',
  title:'Допущение приложения',
  assumption:'Число оборотов каждого прыжка из списка больше нуля.',
  limit:'с. 11 · Каждый прыжок из списка разрешён не более двух раз.',
  credit:'Правило 612, с. 71. Только лишний прыжок в порядке исполнения теряет стоимость.',
  topics:{
   announcement:'с. 11 · Прыжки и повторы · Виды и уровни вращений · Дорожка шагов · Хореографические вращения и последовательности с. 4 · Приоритет правил',
   values:'с. 2–9, 14 · Базовая стоимость прыжков, вращений и дорожек',
   handbook:'с. 14–25 · Зачёт вращений и дорожек с. 2 · Элементы без стоимости с. 6, 30–33 · Определение прыжков',
   questions:'с. 1 · Вопрос 2, прыжки со звёздочкой',
   rules:'Правило 610, с. 65 · Каскады прыжков'
  }
 }
];
for(const {locale,button,title,assumption,limit,credit,topics,stepLimit} of bronzeCases){
 test(`Bronze separates the application assumption, repetition limit and credit in ${locale}`,async({page},info)=>{
  await openPlanner(page);
  await page.getByLabel('Language').selectOption(locale);
  for(let i=0;i<3;i++)await add(page,'1T');
  await page.getByTestId('category').tap();
  const dialog=page.getByRole('dialog');
  const rules=dialog.getByRole('button',{name:button});
  await rules.tap();
  await expect(dialog).toContainText(stepLimit);
  const sources=dialog.locator('.sources');
  const summary=sources.locator('summary');
  await summary.press('Enter');
  await expect(summary).toBeFocused();
  await expect(sources).not.toContainText(/input contract|issue-|ListedJump|isu-adult/i);
  const note=sources.getByRole('complementary');
  await expect(note.getByRole('heading',{name:title})).toBeVisible();
  await expect(note).toContainText(assumption);
  await expect(note).not.toContainText('ISU');
  await expect(note.getByRole('link')).toHaveCount(0);
  const documents=sources.getByRole('list');
  await expect(documents).not.toContainText(title);
  await expect(documents.getByRole('listitem')).toHaveCount(5);
  for(const [index,name,date,location] of [
   [0,'International Adult Figure Skating Competitions Technical Announcement','2026-07-16',topics.announcement],
   [1,'ISU Communication 2786','2026-06-02',topics.values],
   [2,'Technical Panel Handbook, Single Skating','2026-07-15',topics.handbook],
   [3,'Technical Committee Q&A 3','2026-10-08',topics.questions],
   [4,'ISU Sports Rules — Figure Skating','2026-06-12',topics.rules]
  ] as const){
   const edition=new Intl.DateTimeFormat(locale==='en'?'en-GB':locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(date));
   const item=documents.getByRole('listitem').filter({hasText:name});
   await expect(item.getByRole('link',{name:name+', '+edition})).toHaveAttribute('href',originals[index]);
   const text=item.getByText(location,{exact:true});
   await expect(text).toBeVisible();
   const labels=(await text.innerText()).split('\n').map(line=>line.split(' · ')[0]);
   expect(new Set(labels).size).toBe(labels.length);
  }
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,1600]]){
   await page.setViewportSize({width,height});
   await note.scrollIntoViewIfNeeded();
   expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
   for(const target of [summary,...await documents.getByRole('link').all()]){
    const box=(await target.boundingBox())!;
    expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44);
   }
  }
  if(locale==='de')await dialog.screenshot({path:info.outputPath('bronze-sources-de.png')});
  await page.goBack();
  await expect(rules).toBeFocused();
  await page.goBack();
  await expect(dialog).toBeHidden();
  const result=page.getByTestId('assessment');
  const finding=result.locator('details');
  await finding.locator('summary').tap();
  for(const [location,index] of [[limit,0],[credit,4]] as const){
   const citation=finding.locator('small').filter({hasText:location});
   await expect(citation.getByRole('link')).toHaveAttribute('href',originals[index]);
  }
  await expect(finding).not.toContainText(/spin|choreograph|pirouette|choreograf|вращен|хореограф/i);
  if(locale==='en')await result.screenshot({path:info.outputPath('bronze-repetition.png')});
  await finding.locator('summary').press('Enter');
  const rows=page.getByTestId('program-entry');
  await expect(rows.locator('strong')).toHaveText(locale==='en'?['0.40','0.40','0.00']:['0,40','0,40','0,00']);
  await expect(rows.last().locator('mark')).toHaveText('1T');
  await expect(result.locator('strong').first()).toHaveText(locale==='en'?'0.80':'0,80');
 });
}

test('each category cites the applicable editions and locations without deductions',async({page},info)=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await page.getByTestId('category').tap();
 const dialog=page.getByRole('dialog');
 const list=dialog.locator('.sources');
 for(const [name,location] of [
  ['Adult Bronze','p. 11'],['Adult Silver','p. 10'],['Adult Gold','p. 9'],['Adult Masters','p. 8'],
  ['Senior Women','Rule 612, p. 70'],['Senior Men','Rule 612, p. 70']
 ]){
  const button=dialog.getByRole('button',{name:'Rules · '+name});
  await button.tap();
  await expect(list.locator('ul')).toBeHidden();
  await list.locator('summary').tap();
  const senior=name.startsWith('Senior');
  await expect(list).not.toContainText(/deduction|GOE|duration|tolerance|issue-39|isu-adult/i);
  await expect(list.locator('li').first()).toContainText(location);
  const links=list.getByRole('link');
  expect(await links.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')).sort())).toEqual(originals.slice(senior?1:0,senior?6:5).sort());
  for(const [title,date,topic] of [
   ['ISU Communication 2786','2 June 2026','pp. 2–9, 14 · Base values'],
   ['Technical Panel Handbook, Single Skating','15 July 2026',senior?'pp. 30–33 · Jump repetitions and calls':'p. 2 · Elements without value pp. 6, 30–33 · Jump calls'],
   ['Technical Committee Q&A 3','8 October 2026',senior?'p. 1 · Question 2, starred jumps in execution order':'p. 1 · Question 2, starred jumps'],
   ['ISU Sports Rules','12 June 2026','Rule 610, p. 65'],
   senior?['ISU Communication 2788','19 May 2026','pp. 2–5 · Spin and step levels']:
          ['International Adult','16 July 2026','Jumps and repetitions']
  ]){
   const item=list.locator('li').filter({hasText:title});
   await expect(item).toContainText(date);
   await expect(item).toContainText(topic);
  }
  if(senior){
   await expect(list).not.toContainText('Elements without value');
   await expect(list).toContainText('Rule 610, p. 65 · Jump combinations Rule 612, p. 71 · Jump sequences');
   await expect(list).toContainText('pp. 14–25 · Spins, steps and choreography');
  }
  await expect(list.getByRole('complementary')).toHaveCount(senior?0:1);
  if(name==='Adult Bronze'||name==='Senior Women'){
   await page.setViewportSize({width:1280,height:1500});
   await dialog.screenshot({path:info.outputPath(senior?'senior-sources.png':'sources.png')});
  }
  await page.goBack();
  await expect(button).toBeFocused();
 }
});

test('a Rule 610 transition finding cites only the combination rule',()=>{
 const source={document:'ISU Sports Rules — Figure Skating',version:'2026-06-12',location:'p. 65, Rule 610, jump combinations'};
 expect(topic(source,'en','connection')).toBe('Rule 610, p. 65 · Jump combinations');
});

test('unmapped locations keep their original text and have no inferred link',()=>{
 for(const [document,version] of [
  ['Technical Panel Handbook, Single Skating','2026-07-15'],
  ['Technical Committee Q&A 3','2026-10-08'],
  ['ISU Communication 2788','2026-05-19']
 ]){
  const source={document,version,location:'p. 1, additional clarification'};
  expect(references([source],'de')).toEqual([source]);
 }
});

test('one edition keeps page 1 and page 11 in either order without duplicates',()=>{
 const edition={document:'Event announcement',version:'2026-07-16'};
 for(const [first,second] of [['p. 1','p. 11'],['p. 11','p. 1']]){
  const sources=[first,second,first,second].map(location=>({...edition,location}));
  expect(references(sources,'en')).toEqual([{...edition,location:first+'\n'+second}]);
 }
});

test('a repeated page keeps all topics but stays apart from other documents and editions',()=>{
 const adult='International Adult Figure Skating Competitions Technical Announcement';
 const at=(document:string,version:string,location:string)=>({document,version,location,url:'https://example.test/'+encodeURIComponent(document+version)});
 const sources=[
  at(adult,'2026-07-16','p. 11, Bronze Free Skating, jumps'),
  at(adult,'2026-07-16','p. 11, Free Skating, spins and level cap; p. 4, precedence'),
  at(adult,'2026-07-16','p. 11, Free Skating, step sequence eligibility, movement requirements and level cap; p. 4, precedence'),
  at(adult,'2025-07-16','p. 11'),
  at('ISU Communication 2788','2026-05-19','p. 11')
 ];
 const result=references(sources,'en');
 expect(result.map(source=>source.location)).toEqual([
  'p. 11 · Jumps and repetitions · Spin types and levels · Step sequence\np. 4 · Rule precedence','p. 11','p. 11'
 ]);
 expect(result.map(source=>source.url)).toEqual([sources[0]!.url,sources[3]!.url,sources[4]!.url]);
});

test('the Bronze finding for a Silver Axel cites only jump eligibility',async({page},info)=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await selectCategory(page,'Adult Silver');
 await openPicker(page);
 await page.getByTestId('add-1A').click();
 await page.getByTestId('close-element-picker').click();
 await selectCategory(page,'Adult Bronze');
 const finding=page.getByTestId('assessment').locator('details');
 await finding.locator('summary').click();
 await expect(finding).toContainText('p. 11 · Only single jumps other than Axel are permitted.');
 await expect(finding).not.toContainText(/spins|choreography/i);
 await page.getByTestId('assessment').screenshot({path:info.outputPath('bronze-axel.png')});
});
