import {selectCategory} from './category';
import {openPlanner} from './picker';
import {navigate} from './picker';
import {editProgram} from './picker';
import {openPicker,setEnabled} from './picker';
import {test,expect} from '@playwright/test';
test('exact exclusion preserves pair components and longer wholes, survives reload and unavailable limits',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');await selectCategory(page,'Adult Gold');
 await navigate(page,'exclusions');const exclusions=page.getByTestId('connection-exclusions');await exclusions.getByText('Add exclusion',{exact:true}).click();
 await exclusions.getByRole('button',{name:'Next part: 1Lz',exact:true}).click();await exclusions.getByRole('button',{name:'Next part: 1Lo',exact:true}).click();
 await exclusions.getByRole('button',{name:'Exclude connection 1Lz+1Lo',exact:true}).focus();await page.keyboard.press('Enter');
 await expect(exclusions.locator('[data-restore]')).toHaveCount(1);await expect(exclusions.locator('[data-restore]')).toBeFocused();await expect(exclusions.getByRole('searchbox')).toBeHidden();
 await exclusions.getByText('Add exclusion',{exact:true}).click();await expect(exclusions.getByRole('button',{name:'Next part: 1Lo',exact:true})).toBeVisible();
 await expect(exclusions.locator('[data-prefix]')).toHaveCount(0);
 await exclusions.getByRole('searchbox').fill('1Lz+1Lo');
 await expect(exclusions.locator('.completion').getByRole('button',{name:'Restore connection 1Lz+1Lo',exact:true})).toBeEnabled();
 await expect(exclusions.getByRole('button',{name:'Exclude connection 1Lz+1Lo',exact:true})).toHaveCount(0);
 await exclusions.getByRole('searchbox').fill('1Lz+1Lo+1Lo');await expect(exclusions.getByRole('button',{name:'Exclude connection 1Lz+1Lo+1Lo',exact:true})).toBeVisible();
 await openPicker(page);await page.getByTestId('element-query').fill('1Lz');await expect(page.getByTestId('add-1Lz')).toBeVisible();await openPicker(page);await page.getByTestId('element-query').fill('1Lo');await expect(page.getByTestId('add-1Lo')).toBeVisible();await page.getByTestId('close-element-picker').click();
 await setEnabled(page,'Lo',false);await selectCategory(page,'Adult Bronze');await page.reload();await expect(exclusions.locator('[data-restore]')).toHaveCount(1);
 await navigate(page,'exclusions');await exclusions.locator('[data-restore]').focus();await page.keyboard.press('Enter');await expect(exclusions.locator('[data-restore]')).toHaveCount(0);await expect(exclusions.locator('.connection-builder>summary')).toBeFocused();
 await page.reload();await expect(exclusions.locator('[data-restore]')).toHaveCount(0);
});

test('excluding a required pair blocks calculation until release and preserves the program',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');
 for(const code of ['CCSp1','CLSp1','ChSq1']){await openPicker(page);await page.getByTestId('element-query').fill(code);await page.getByTestId(`add-${code}`).click();await page.getByTestId('close-element-picker').click();await editProgram(page,-1);await page.getByTestId('program-entry').last().getByRole('checkbox').check();}
 for(const kind of ['T','S','Lz','W'])await setEnabled(page,`${kind}`,false);
 await openPicker(page);const builder=page.getByTestId('program-connection-builder');await page.getByTestId('open-connections').click();await builder.getByRole('button',{name:'Next part: 1F',exact:true}).click();await builder.getByRole('button',{name:'Next part: 1Lo',exact:true}).click();await builder.getByRole('button',{name:'Add connection 1F+1Lo',exact:true}).click();await page.getByTestId('close-element-picker').click();await editProgram(page,-1);await page.getByTestId('program-entry').last().getByRole('checkbox').check();
 await navigate(page,'exclusions');const exclusions=page.getByTestId('connection-exclusions');await exclusions.getByText('Add exclusion',{exact:true}).click();await exclusions.getByRole('button',{name:'Next part: 1F',exact:true}).click();await exclusions.getByRole('button',{name:'Next part: 1Lo',exact:true}).click();
 await navigate(page,'suggestions');await page.getByTestId('calculate').click();await expect(page.getByTestId('search-maximum')).toContainText('10.30',{timeout:30000});
 let mutations=0;page.on('request',r=>{if(r.url().match(/\/api\/v1\/searches(?:\/[^/]+(?:\/cancel)?)?$/)&&r.method()!=='GET')mutations++;});
 await navigate(page,'exclusions');await exclusions.getByRole('searchbox').fill('Loop');await page.getByLabel('Language').selectOption('de');await page.getByLabel('Language').selectOption('en');await expect(page.getByTestId('search-stale')).toHaveCount(0);expect(mutations).toBe(0);
 await exclusions.getByRole('button',{name:'Exclude connection 1F+1Lo',exact:true}).click();await navigate(page,'suggestions');await expect(page.getByTestId('search-stale')).toBeVisible();
 await expect(page.getByTestId('program-entry')).toHaveCount(4);
 await page.getByTestId('search-settings').click();
 await expect(page.locator('.planning-search [role=alert]')).toContainText('Personal conflict · 4 · 1F+1Lo');
 await expect(page.getByTestId('calculate')).toBeDisabled();
 await editProgram(page,-1);
 await page.getByTestId('program-entry').last().getByRole('checkbox').uncheck();
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 await expect(page.locator('.planning-search')).toContainText('All highest-value variants found.',{timeout:30000});
 await expect(page.getByTestId('adopt-result').first()).toBeEnabled();
 await expect(page.getByTestId('exclude-result').filter({hasText:'1F+1Lo'})).toHaveCount(0);
 await expect(page.getByTestId('program-entry')).toHaveCount(4);
 await navigate(page,'exclusions');await exclusions.locator('[data-restore]').click();await navigate(page,'suggestions');await page.getByTestId('calculate').click();await expect(page.getByTestId('search-maximum')).toContainText('10.30',{timeout:30000});await expect(page.getByTestId('adopt-result').first()).toBeEnabled();
});

test('sequence keys, change-from-position controls and translated touch-sized restore survive categories',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');await selectCategory(page,'Adult Gold');await navigate(page,'exclusions');const exclusions=page.getByTestId('connection-exclusions');await exclusions.getByText('Add exclusion',{exact:true}).click();await exclusions.getByRole('button',{name:'Next part: 1Lz',exact:true}).click();await exclusions.getByRole('button',{name:'Next part: 1A',exact:true}).click();await exclusions.getByRole('button',{name:'Exclude connection 1Lz+1A+SEQ',exact:true}).click();
 const keys=await page.evaluate(()=>JSON.parse(localStorage.getItem('skating-c2-workspace')!).excludedConnections);expect(keys).toHaveLength(1);expect(keys[0]).toMatch(/:1Lz\+1A\+SEQ:true$/);
 await exclusions.getByText('Add exclusion',{exact:true}).click();
 await exclusions.getByRole('button',{name:'Next part: 1Lz',exact:true}).click();await expect(exclusions.getByRole('button',{name:'Next part: 1Lo',exact:true})).toBeVisible();await exclusions.getByRole('button',{name:'Next part: 1Lo',exact:true}).click();await exclusions.getByRole('button',{name:'Exclude connection 1Lz+1Lo',exact:true}).click();await expect(exclusions.locator('[data-restore]')).toHaveCount(2);
 await expect(exclusions.getByRole('list',{name:'Jump combinations'})).toContainText('1Lz+1Lo');
 await expect(exclusions.getByRole('list',{name:'Jump sequences'})).toContainText('1Lz+1A+SEQ');
 await page.setViewportSize({width:390,height:844});
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:test.info().outputPath('phone-exclusion.png'),fullPage:true});
 await selectCategory(page,'Adult Silver');await exclusions.getByRole('button',{name:'Restore connection 1Lz+1Lo',exact:true}).last().click();await expect(exclusions.locator('[data-restore]')).toHaveCount(1);
 for(const [locale,action] of [['de','Ausschluss hinzufügen'],['ru','Добавить исключение'],['en','Add exclusion']]){
  await page.getByLabel('Language').selectOption(locale);
  for(const [width,height] of [[1280,800],[390,844],[320,568],[844,390]]){
   await page.setViewportSize({width,height});
   await expect(exclusions.getByText(action,{exact:true})).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   const box=await exclusions.locator('[data-restore]').boundingBox();
   expect(box!.height).toBeGreaterThanOrEqual(44);
  }
 }
 await page.reload();await navigate(page,'exclusions');await expect(exclusions.locator('[data-restore]')).toContainText('1Lz+1A+SEQ');
 await expect(exclusions.getByText('Direct step into Axel assumed')).toBeVisible();
 await navigate(page,'exclusions');await exclusions.locator('[data-restore]').click();await expect(exclusions.locator('[data-restore]')).toHaveCount(0);
});

test('committing an exclusion invalidates in-flight creation while catalog search stays presentation-only',async({page})=>{
 await openPlanner(page);await page.getByLabel('Language').selectOption('en');await navigate(page,'exclusions');const exclusions=page.getByTestId('connection-exclusions');await exclusions.getByText('Add exclusion',{exact:true}).click();await exclusions.getByRole('button',{name:'Next part: 1F',exact:true}).click();await exclusions.getByRole('button',{name:'Next part: 1Lo',exact:true}).click();
 let release=()=>{},seen=()=>{};const held=new Promise<void>(r=>release=r),captured=new Promise<void>(r=>seen=r);let owner:{id:string;accessToken:string}|undefined,creates=0;
 await page.route('**/api/v1/searches',async route=>{creates++;const response=await route.fetch();owner=await response.json();seen();await held;await route.fulfill({response});});
 await navigate(page,'suggestions');await page.getByTestId('calculate').click();await captured;await navigate(page,'exclusions');await exclusions.getByRole('searchbox').fill('Loop');await page.getByLabel('Language').selectOption('de');await expect(page.getByTestId('calculate')).toBeDisabled();await page.getByLabel('Language').selectOption('en');await exclusions.getByRole('button',{name:'Exclude connection 1F+1Lo',exact:true}).click();release();await expect(page.getByTestId('calculate')).toBeEnabled();
 await expect.poll(async()=>{const response=await page.request.get(`/api/v1/searches/${owner!.id}/updates`,{headers:{Authorization:`Bearer ${owner!.accessToken}`}});return response.status();}).toBe(404);expect(creates).toBe(1);await expect(page.getByTestId('adopt-result')).toHaveCount(0);await expect(page.getByTestId('search-maximum')).toHaveCount(0);
});

test.describe('Gold exclusions on a phone',()=>{
 test.use({hasTouch:true,viewport:{width:390,height:844}});
 test('an exclusion keeps both pairs and only the required pair blocks search after reload',async({page})=>{
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  await selectCategory(page,'Adult Gold');
  await openPicker(page);
  for(let i=0;i<2;i++){
   await page.getByTestId('element-query').fill('1Lz+1Lo');
   await page.getByRole('button',{name:'Add connection 1Lz+1Lo',exact:true}).tap();
  }
  await page.getByTestId('close-element-picker').tap();
  await editProgram(page,-1);
  const rows=page.getByTestId('program-entry');
  await rows.last().getByRole('checkbox').uncheck();
  const entries=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('skating-c2-workspace')!).entries);
  const before=await entries();
  expect(before.map((entry:{retained:boolean})=>entry.retained)).toEqual([true,false]);
  await navigate(page,'ability');
  await page.getByTestId('ability-exclusions').tap();
  await page.goBack();
  await expect(page.getByTestId('ability-exclusions')).toBeVisible();
  await page.getByTestId('ability-exclusions').tap();
  const manager=page.getByTestId('connection-exclusions');
  const exclude=async()=>{
   await manager.getByText('Add exclusion',{exact:true}).tap();
   await manager.getByRole('searchbox').fill('1Lz+1Lo');
   await manager.getByRole('button',{name:'Exclude connection 1Lz+1Lo',exact:true}).tap();
  };
  await exclude();
  const conflicts=rows.filter({hasText:'Conflicts with your limits'}).locator('code');
  await expect(conflicts).toHaveText(['1Lz+1Lo','1Lz+1Lo']);
  await page.getByTestId('undo-exclusion').tap();
  await expect(conflicts).toHaveCount(0);
  expect(await entries()).toEqual(before);
  await exclude();
  for(const reload of [false,true]){
   if(reload)await page.reload();
   await page.getByTestId('ability-jump').tap();
   await expect(page.getByTestId('ability-jump')).toHaveAttribute('aria-pressed','true');
   await openPicker(page);
   for(const code of ['1Lo','1Lz','1Lz+1Lo+1Lo']){
    await page.getByTestId('element-query').fill(code);
    if(code.includes('+'))await expect(page.getByRole('button',{name:'Add connection '+code,exact:true})).toBeVisible();
    else await expect(page.getByTestId('add-'+code)).toBeVisible();
   }
   await page.getByTestId('close-element-picker').tap();
   await expect(conflicts).toHaveText(['1Lz+1Lo','1Lz+1Lo']);
   expect(await entries()).toEqual(before);
   await navigate(page,'exclusions');
  }
  await navigate(page,'program');
  await expect(conflicts).toHaveText(['1Lz+1Lo','1Lz+1Lo']);
  await expect(rows.locator('strong')).toHaveText(['1.10','1.10']);
  expect(await entries()).toEqual(before);
  await navigate(page,'suggestions');
  const warning=page.locator('.planning-search').getByRole('alert');
  await expect(warning).toContainText('Personal conflict · 1 · 1Lz+1Lo');
  await expect(warning).not.toContainText('2 · 1Lz+1Lo');
  await expect(page.getByTestId('calculate')).toBeDisabled();
  const required=page.getByRole('checkbox',{name:'Keep for suggestions · 1 · 1Lz+1Lo'});
  await required.uncheck();
  await expect(page.getByTestId('calculate')).toBeEnabled();
  await required.check();
  await setEnabled(page,'Lo',false);
  await selectCategory(page,'Adult Silver');
  await navigate(page,'exclusions');
  await manager.locator('[data-restore]').tap();
  await expect(conflicts).toHaveText(['1Lz+1Lo','1Lz+1Lo']);
  await setEnabled(page,'Lo',true);
  await navigate(page,'suggestions');
  await expect(page.getByTestId('calculate')).toBeEnabled();
  await expect(conflicts).toHaveCount(0);
  expect(await entries()).toEqual(before);
 });
});
