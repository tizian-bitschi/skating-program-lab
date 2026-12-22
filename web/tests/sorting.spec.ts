import {selectCategory} from './category';
import {checkText} from './control-bounds';
import {add,editProgram,navigate,openPlanner,setEnabled} from './picker';
import {bronzeLayouts,expect,test,type Page} from './search-fixture';

const cards=(page:Page)=>page.locator('.search-results [data-result-id]');
const sort=(page:Page)=>page.getByTestId('sort');
interface Row{id:string;name:string;codes:string[]}
const readRows=(page:Page):Promise<Row[]>=>cards(page).evaluateAll(all=>all.map(row=>({
 id:row.getAttribute('data-result-id')!,name:row.querySelector('summary strong')!.textContent!,
 codes:Array.from(row.querySelectorAll('.suggestion-elements code'),code=>code.textContent!)
})));
const layout=(codes:string[])=>codes.filter(code=>code.startsWith('1')).sort().join(' ');
function startCounter(page:Page){
 const starts:string[]=[];
 page.on('request',request=>{if(request.method()==='POST'&&request.url().endsWith('/api/v1/searches'))starts.push(request.url());});
 return starts;
}
async function calculate(page:Page,codes:string[]){
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 for(const code of codes)await add(page,code);
 for(let i=0;i<codes.length;i++){
  await editProgram(page,i);
  await page.getByTestId('program-entry').nth(i).getByRole('checkbox').uncheck();
 }
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 await expect(cards(page)).toHaveCount(8,{timeout:20000});
 await expect(page.getByText('All highest-value variants found.')).toBeVisible();
}

test('sorting by similarity keeps every suggestion, its number and its selection',async({page})=>{
 const starts=startCounter(page);
 // Three entries of this program are in each Lo+Lo suggestion with 1T. Two or fewer are in the others.
 await calculate(page,['1F','1F','1T']);
 const found=await readRows(page);
 expect(found.map(row=>row.name)).toEqual(Array.from({length:8},(_,i)=>`Suggestion ${i+1}`));
 expect(found.map(row=>layout(row.codes)).sort()).toEqual(bronzeLayouts.map(row=>layout(row.split(' '))).sort());
 await cards(page).last().getByRole('checkbox').check();
 await sort(page).selectOption('nearest');
 const nearest=await readRows(page);
 expect(nearest[0]!.codes).toEqual(expect.arrayContaining(['1F','1Lo+1Lo','1T']));
 expect(nearest.map(row=>row.id)).not.toEqual(found.map(row=>row.id));
 // The set, the numbers and the codes are equal. Only the order is different.
 const byId=(rows:Row[])=>[...rows].sort((a,b)=>a.id.localeCompare(b.id));
 expect(byId(nearest)).toEqual(byId(found));
 const selected=page.locator(`[data-result-id="${found[7]!.id}"]`);
 await expect(selected.getByRole('checkbox')).toBeChecked();
 await expect(page.getByTestId('more-filters').locator('summary')).toHaveText('Filters');
 await expect(page.getByTestId('filter-reset')).toHaveCount(0);
 await expect(page.getByTestId('search-maximum')).toContainText('10.70');
 // A filter keeps the sort order, and its reset does not change the sort order.
 await page.getByTestId('result-filter').fill('1Lo+1Lo');
 await expect(page.locator('.filters output')).toContainText('of 8 suggestions');
 await page.getByTestId('filter-reset').click();
 await expect(sort(page)).toHaveValue('nearest');
 expect(await readRows(page)).toEqual(nearest);
 await sort(page).selectOption('found');
 expect(await readRows(page)).toEqual(found);
 await expect(selected.getByRole('checkbox')).toBeChecked();
 expect(starts).toHaveLength(1);
});

test('a new calculation keeps the sort order',async({page})=>{
 await calculate(page,['1F','1F','1T']);
 await sort(page).selectOption('nearest');
 const first=(await readRows(page))[0]!.codes;
 await page.goBack();
 // A change of the required entries needs a new calculation.
 await page.locator('.requirements').getByRole('checkbox').first().check();
 await page.getByTestId('calculate').click();
 await expect(page.getByText('All highest-value variants found.')).toBeVisible({timeout:20000});
 await expect(sort(page)).toHaveValue('nearest');
 expect((await readRows(page))[0]!.codes).toEqual(first);
});

test('zero matches show the scope and the reset in each language',async({page})=>{
 await page.setViewportSize({width:320,height:568});
 const starts=startCounter(page);
 await calculate(page,[]);
 await page.getByTestId('more-filters').locator('summary').click();
 await page.getByLabel('No jump combinations').check();
 await expect(cards(page)).toHaveCount(0);
 for(const [locale,count,text,reset] of [
  ['de','0 von 8 Vorschlägen','Kein Treffer. Die Filter prüfen nur die gefundenen Vorschläge.','Filter zurücksetzen'],
  ['ru','0 из 8 вариантов','Совпадений нет. Фильтры проверяют только найденные варианты.','Сбросить фильтры'],
  ['en','0 of 8 suggestions','No match. The filters check only the suggestions found.','Reset filters']
 ] as const){
  await page.getByLabel(/^(Language|Sprache|Язык)$/).selectOption(locale);
  const output=page.locator('.filters output');
  await expect(output).toContainText(count);
  await expect(output).toContainText(text);
  await output.scrollIntoViewIfNeeded();
  await checkText(output);
  await expect(page.getByRole('button',{name:reset,exact:true})).toBeVisible();
  // The longest option must fit in the list control.
  expect(await sort(page).evaluate((el:HTMLSelectElement)=>{
   const style=getComputedStyle(el),canvas=document.createElement('canvas').getContext('2d')!;
   canvas.font=style.font;
   const text=Math.max(...Array.from(el.options,option=>canvas.measureText(option.text).width));
   return text<=el.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
  })).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
 }
 await expect(page.getByTestId('search-maximum')).toContainText('10.70');
 await page.getByTestId('filter-reset').click();
 await expect(cards(page)).toHaveCount(8);
 expect(starts).toHaveLength(1);
});

test('the filter examples are available in the category',async({page})=>{
 await calculate(page,[]);
 const avoid=page.getByTestId('filter-avoid');
 await page.getByTestId('more-filters').locator('summary').click();
 await expect(avoid).toHaveAttribute('placeholder','Lz, 1T');
 await expect(page.getByTestId('filter-spin')).toHaveAttribute('placeholder','SSp1');
 await expect(sort(page).locator('option').last()).toBeDisabled();
 await page.goBack();
 // Adult Gold permits 1A. Each spin has a flying entry or more than one position.
 await selectCategory(page,'Adult Gold');
 await page.getByTestId('calculate').click();
 await page.getByTestId('more-filters').locator('summary').click({timeout:20000});
 await expect(avoid).toHaveAttribute('placeholder','Lz, 1A');
 await expect(page.getByTestId('filter-spin')).toHaveAttribute('placeholder','CCoSp1');
});

test('count, rotation scope and jump order have clear names in each language',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await add(page,'1T');
 for(const [locale,same,mixed,help] of [
  ['de','Kombis und Sequenzen · gleiche Drehrichtung','Kombis und Sequenzen · gemischte Drehrichtungen','In markierten Kombis und Sequenzen bleibt die Sprungreihenfolge gleich.'],
  ['ru','Каскады и комбинации · одно направление','Каскады и комбинации · разные направления','В отмеченных каскадах и комбинациях порядок прыжков не меняется.'],
  ['en','Combinations and sequences · same direction','Combinations and sequences · mixed directions','The jump order stays the same in required combinations and sequences.']
 ] as const){
  await page.getByLabel(/^(Language|Sprache|Язык)$/).selectOption(locale);
  await navigate(page,'suggestions');
  await expect(page.locator('.requirements')).toContainText(help);
  const button=page.getByRole('button',{name:same,exact:true});
  await button.click();
  await page.locator('.rotation-preference input').check();
  await page.goBack();
  await expect(page.getByRole('button',{name:mixed,exact:true})).toBeVisible();
  await page.getByRole('button',{name:mixed,exact:true}).click();
  await page.locator('.rotation-preference input').uncheck();
  await page.goBack();
 }
 await selectCategory(page,'Adult Bronze');
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 await expect(page.getByText('All highest-value variants found.')).toBeVisible({timeout:20000});
 for(const [locale,text] of [['de','Gefundene Vorschläge: '],['ru','Найденные варианты: '],['en','Suggestions found: ']] as const){
  await page.getByLabel(/^(Language|Sprache|Язык)$/).selectOption(locale);
  await expect(page.locator('.confirmed')).toContainText(text);
 }
});
