import {references,topic} from '../src/source-topics';
import {selectCategory} from './category';
import {openPicker,openPlanner} from './picker';
import {navigate} from './picker';
import {test,expect} from '@playwright/test';
test('original source edition link preserves exact reference',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 await navigate(page,'suggestions');
 await page.getByRole('button',{name:/Rules and sources/}).click();
 const sources=page.locator('#area-sources .sources');
 await expect(sources).not.toHaveAttribute('open','');
 await sources.locator('summary').press('Enter');
 await expect(sources.locator('li')).toHaveCount(6);
 const adult=sources.locator('li').first();
 await expect(adult).toContainText('16 July 2026');
 await expect(adult).toContainText('p. 11');
 await expect(adult).toContainText('Jumps and repetitions');
 await expect(adult).toContainText('Spins and choreography');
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
test('each category cites the applicable editions and locations without deductions',async({page},info)=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await page.getByTestId('category').tap();
 const dialog=page.getByRole('dialog');
 const list=dialog.locator('.sources');
 const originals=[
  'https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Fansite/Figure-Skating/2026-2027/Events/Adult-Skating/Documents/IAFSC-Technical-Announcement---2026-27--1--1786956273-6936.pdf',
  'https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Governance/Transparency/ISU-Communications/2786-SinglesPairs-SOV-Update-260602-1780481099-6311.pdf',
  'https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Sports-Rules/Figure-Skating-Rules/Handbooks-Single-%26-Pair-Skating/TP-HandbookSingles-26-27-15-July-2026-1784641784-3364.pdf',
  'https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/uploads/isunewrevamp/document/original/f0e21d6e25df4e42395cb70a6c06b269b590597e823034cbd94476e1ea6dd502.pdf',
  'https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Governance/Isu-Regulations/2026-FS---Pair-Sports-Rules-FINAL-20260513-1778685370-9916.pdf',
  'https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Corporate-Site/Governance/Transparency/ISU-Communications/2788-SP-Levels-and-GOE-2026-Updated-MAY-19-1779351385-9626.pdf'
 ];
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
   ['Technical Panel Handbook, Single Skating','15 July 2026',senior?'pp. 30–33 · Jump repetitions and calls':'p. 2 · Elements without value · pp. 6, 30–33 · Jump calls'],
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
   await expect(list).toContainText('Rule 610, p. 65 · Jump combinations · Rule 612, p. 71 · Jump sequences');
   await expect(list).toContainText('pp. 14–25 · Spins, steps and choreography');
  }
  if(!senior)await expect(list.locator('li').filter({hasText:'Rotation count'}).getByRole('link')).toHaveCount(0);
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
  expect(references(sources,'en')).toEqual([{...edition,location:first+' · '+second}]);
 }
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
