import {selectStepCondition} from './step-condition';
import {expect,test,type Page} from '@playwright/test';
import {newProgram,add,editProgram,navigate,openPicker,openPlanner,renameProgram,saveVersion} from './picker';
import {selectCategory} from './category';

const bronze=['1Lz','1F','1Lo','1T','SSp1','USp1','ChSq1'];
async function start(page:Page){
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
}
const retained=(page:Page)=>page.evaluate(()=>
 JSON.parse(localStorage.getItem('skating-c2-workspace')!).entries.map((entry:{retained:boolean})=>entry.retained));

test('the first program asks for a category and a reload keeps it',async({page})=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-planner').click();
 const question=page.getByRole('dialog');
 await expect(question).toHaveCount(0);
 await newProgram(page,undefined,'gold');
 await expect(question).toHaveCount(0);
 await expect(page.getByTestId('category')).toContainText('Adult Gold');
 await page.reload();
 await expect(page.getByTestId('category')).toContainText('Adult Gold');
 await expect(question).toHaveCount(0);
});

test('the level choice shows the element code after a category change and a reload',async({page})=>{
 await start(page);
 await add(page,'SSp1');
 await selectCategory(page,'Adult Silver');
 await editProgram(page);
 const level=page.getByTestId('program-entry').getByLabel('Level');
 await expect(level).toHaveValue('SSp1');
 await page.reload();
 await editProgram(page);
 await expect(level).toHaveValue('SSp1');
 await level.selectOption('SSp2');
 await expect(page.getByTestId('program-entry').locator('code')).toHaveText('SSp2');
});

test('four equal jumps give one finding with the correct number of replacements',async({page})=>{
 // Rule 612 and the Adult announcement permit two equal jumps and three jumps of one kind. Two replacements resolve both limits.
 await start(page);
 await selectCategory(page,'Adult Gold');
 for(let i=0;i<4;i++)await add(page,'1T');
 const findings=page.getByTestId('assessment').getByRole('listitem').filter({hasText:'Toe loop'});
 await expect(findings).toHaveCount(1);
 await expect(findings).toContainText('Toe loop (1T): 4 jumps, maximum 2. Replace 2.');
 await expect(page.getByTestId('program-entry').locator('.entry-finding')).toHaveText(
  ['Extra jump: maximum 2 × 1T','Extra jump: maximum 2 × 1T']);
});

test('improve releases a full program and complete keeps it',async({page})=>{
 await start(page);
 for(const code of bronze)await add(page,code);
 await navigate(page,'suggestions');
 const complete=page.getByRole('button',{name:'Complete program',exact:true});
 const improve=page.getByRole('button',{name:'Improve program',exact:true});
 await expect(complete).toHaveAttribute('aria-pressed','true');
 await page.getByTestId('calculate').click();
 const results=page.locator('.planning-search>.result-browser .search-results>li');
 await expect(page.getByText('All highest-value variants found.')).toBeVisible();
 await expect(results).toHaveCount(1);
 await expect(page.getByTestId('result-filter')).toHaveCount(0);
 await page.getByTestId('search-settings').click();
 await improve.click();
 await expect(improve).toHaveAttribute('aria-pressed','true');
 expect(await retained(page)).toEqual(bronze.map(()=>false));
 await page.getByRole('checkbox',{name:/^Keep for suggestions · 1 ·/}).check();
 for(const goal of [complete,improve])await expect(goal).toHaveAttribute('aria-pressed','false');
 await complete.click();
 expect(await retained(page)).toEqual(bronze.map(()=>true));
});

test('an empty version shows Empty instead of a compliant result',async({page})=>{
 await start(page);
 await renameProgram(page,'Winter');
 await saveVersion(page);
 const row=page.getByTestId('library-program');
 await expect(row).toContainText('Empty');
 await expect(row).not.toContainText(/complies|0\.00/);
});

test('the generator keeps its settings and pattern and returns to the previous pattern',async({page})=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await selectStepCondition(page,'Change of foot','Off');
 const length=page.getByRole('spinbutton',{name:'Length'});
 await length.fill('6');
 await page.getByRole('button',{name:'Generate pattern'}).click();
 const table=page.locator('.passes-table');
 await expect(table.locator('small')).toHaveCount(6);
 const first=await table.innerText();
 const earlier=page.getByRole('button',{name:'Previous pattern'});
 await expect(earlier).toBeDisabled();

 await page.getByRole('button',{name:'Change settings'}).click();
 await length.fill('9');
 await page.getByRole('button',{name:'Generate new pattern'}).click();
 await expect(table.locator('small')).toHaveCount(9);
 await earlier.click();
 expect(await table.innerText()).toBe(first);
 await expect(earlier).toBeDisabled();

 await page.reload();
 expect(await table.innerText()).toBe(first);
 await page.getByTestId('practice-home').click();
 await page.locator('#open-steps').click();
 expect(await table.innerText()).toBe(first);
 await page.getByRole('button',{name:'Change settings'}).click();
 await expect(length).toHaveValue('6');
 await length.fill('3');
 await page.reload();
 await expect(length).toHaveValue('6');
 await page.getByRole('button',{name:'Cancel'}).click();
 expect(await table.innerText()).toBe(first);
});

test('a pattern from an earlier release with a changed direction does not return',async({page})=>{
 await page.goto('/');
 await page.evaluate(()=>localStorage.setItem('skating-steps',JSON.stringify({
  layout:'free',start:'LFO',length:1,side:'alternate',modes:Array(8).fill('allowed'),
  pattern:{steps:['Mohawk'],states:['LFO','RBO'],repeat:['RBO','LFO']}
 })));
 await page.reload();
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await expect(page.getByRole('button',{name:'Generate pattern'})).toBeVisible();
 await expect(page.getByRole('spinbutton',{name:'Length'})).toHaveValue('1');
 await expect(page.getByRole('button',{name:'Free pattern',pressed:true})).toBeVisible();
});

test('the generator ignores damaged stored data',async({page})=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('en');
 await page.locator('#open-steps').click();
 await page.getByRole('button',{name:'Generate pattern'}).click();
 await expect(page.locator('.passes-table')).toBeVisible();
 await page.evaluate(()=>{
  const saved=JSON.parse(localStorage.getItem('skating-steps')!);
  saved.pattern.states.pop();
  localStorage.setItem('skating-steps',JSON.stringify(saved));
 });
 await page.reload();
 await expect(page.getByRole('button',{name:'Generate pattern'})).toBeVisible();
});

test.describe('touch',()=>{
 test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
 test('the picker does not open the keyboard and a tap does not leave a name on the screen',async({page})=>{
  await start(page);
  await openPicker(page);
  const query=page.getByTestId('element-query');
  await expect(query).not.toBeFocused();
  const tap=page.getByTestId('add-1T');
  await tap.tap();
  await expect(tap.locator('+[role=tooltip]')).toBeHidden();
  await query.tap();
  await expect(query).toBeFocused();
 });
});
