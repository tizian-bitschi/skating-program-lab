import {openPlanner} from './picker';
import {navigate} from './picker';
import {test,expect} from '@playwright/test';

// Presentation-only HTTP fixture: permutations of a composition are deliberately
// included here, although the real optimizer deduplicates them before delivery.
test('whole-element multiplicity, compound order and uncapped selection',async({page})=>{
 const solo={elementKey:'solo',code:'1T',requiredId:null},pair={elementKey:'pair',code:'1Lz+1Lo',requiredId:null},reverse={elementKey:'reverse',code:'1Lo+1Lz',requiredId:null};
 let requestId='',revision=0;
 await page.route('**/api/v1/searches/identity',r=>r.fulfill({json:{creationNamespace:'presentation'}}));
 await page.route('**/api/v1/searches',r=>{({requestId,revision}=r.request().postDataJSON());return r.fulfill({status:202,json:{id:'presentation',accessToken:'fixture',requestId,revision}});});
 await page.route('**/api/v1/searches/presentation/updates?*',r=>r.fulfill({json:{id:'presentation',requestId,revision,status:'completed',phase:'terminal',maximumBaseHundredths:310,confirmedCount:24,cursor:24,results:Array.from({length:24},(_,i)=>{
  const entries=i===22?[solo,pair,pair]:i===23?[solo,solo,reverse]:i%2?[pair,solo,solo]:[solo,solo,pair];
  // Synthetic credit changes at a fixed total, independent of composition.
  const credits=i===1?[210,40,60]:i===22?[40,135,135]:entries.map(entry=>entry===solo?40:230);
  return {id:`fixture-${i}`,entries,assessment:{totalHundredths:310,elements:entries.map((_,j)=>({creditedHundredths:credits[j],parts:[]}))}};
 })}}));
 await page.route('**/api/v1/searches/presentation',r=>r.fulfill({json:{}}));
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');await navigate(page,'suggestions');await page.getByTestId('calculate').click();
 const cards=page.locator('.planning-search>.result-browser');
 await expect(cards.getByRole('checkbox')).toHaveCount(20);
 for(const checkbox of await cards.getByRole('checkbox').all())await checkbox.check();
 await cards.getByRole('button',{name:'Next programs',exact:true}).click();
 for(const checkbox of (await cards.getByRole('checkbox').all()).slice(0,2))await checkbox.check();
 await expect(page.getByTestId('open-comparison')).toContainText('(22)');await page.getByTestId('open-comparison').click();
 const comparison=page.getByTestId('program-comparison');await expect(comparison.getByText('Same whole-element composition',{exact:true})).toHaveCount(20);
 const second=comparison.getByTestId('result-details').nth(1).locator('summary');
 await expect(second).toContainText('Different credit');
 await expect(second).toContainText('2.10 BV');
 await expect(second).toContainText('0.60 BV');
 await expect(second).not.toContainText('0.40 BV');
 await second.click();
 const changed=comparison.getByTestId('result-details').nth(1).getByRole('listitem').filter({hasText:'Different credit'});
 await expect(changed.locator('code')).toHaveText(['1Lz+1Lo','1T']);
 await expect(changed.locator('strong')).toHaveText(['2.10','0.60']);
 await second.click();
 await comparison.getByRole('button',{name:'Next programs',exact:true}).click();await expect(comparison.getByText('Same whole-element composition',{exact:true})).toHaveCount(2);
 await page.getByTestId('close-comparison').click();await cards.getByRole('checkbox').nth(2).check();await cards.getByRole('checkbox').nth(3).check();await page.getByTestId('open-comparison').click();
 if(await comparison.getByRole('button',{name:'Next programs',exact:true}).isEnabled())await comparison.getByRole('button',{name:'Next programs',exact:true}).click();
 const duplicate=comparison.locator('[data-result-id="fixture-22"]'),compound=comparison.locator('[data-result-id="fixture-23"]');
 await expect(duplicate.locator('summary .codes')).toHaveText(['1Lz+1Lo','1Lz+1Lo']);
 await expect(compound.locator('summary .codes')).toHaveText(['1T','1Lo+1Lz']);
 await compound.locator('summary').click();
 await expect(compound.getByRole('listitem').filter({hasText:'Difference'}).locator('code')).toHaveText(['1T','1Lo+1Lz']);
 await duplicate.locator('summary').click();
 await expect(duplicate.getByRole('listitem').filter({hasText:'Difference'}).locator('code')).toHaveText(['1Lz+1Lo','1Lz+1Lo']);
 await expect(duplicate.locator('ol').getByText('1T',{exact:true})).toHaveCount(1);
 const original=comparison.locator('[data-result-id="fixture-20"]');
 await original.locator('summary').click();
 await expect(original.locator('ol').getByText('1T',{exact:true})).toHaveCount(2);
 await expect(original.locator('ol li.variable').getByText('1T',{exact:true})).toHaveCount(1);
});
