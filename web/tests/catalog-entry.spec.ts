import {test,expect} from '@playwright/test';
import {checkText,checkTarget} from './control-bounds';
import {add,openPlanner,renameProgram} from './picker';

test('Bronze catalog searches all groups and undoes only additions from this visit',async({page})=>{
 await openPlanner(page);
 const open=page.getByTestId('open-element-picker');
 await open.click();
 await page.getByTestId('add-1T').click();
 await page.goBack();
 await expect(open).toBeFocused();
 await open.click();
 const catalog=page.getByRole('dialog');
 await expect(catalog).toContainText('Adult Bronze');
 await expect(catalog.getByRole('checkbox')).toHaveCount(0);
 await catalog.getByRole('button',{name:'Jumps',exact:true}).click();
 const query=catalog.getByRole('searchbox');
 await query.fill('Sit spin');
 await expect(catalog.getByText('SSpB',{exact:true})).toBeVisible();
 await page.getByTestId('add-SSpB').press('Enter');
 await expect(query).toBeFocused();
 await query.fill('1Lz+1Lo');
 await catalog.getByRole('button',{name:'Add connection 1Lz+1Lo'}).click();
 const undo=catalog.getByRole('button',{name:'Undo last addition'});
 await expect(catalog.getByRole('status')).toHaveText('3 elements · 1T → SSpB → 1Lz+1Lo');
 await undo.click();
 await expect(catalog.getByRole('status')).toHaveText('2 elements · 1T → SSpB');
 await undo.click();
 await expect(catalog.getByRole('status')).toHaveText('1 element · 1T');
 await expect(undo).toBeDisabled();
 await expect(query).toBeFocused();
 await catalog.getByRole('button',{name:'Back to program (1)'}).click();
 await expect(page.getByTestId('program-entry').locator('code')).toHaveText(['1T']);
});

test('Bronze groups spins by type and replaces only the selected occurrence',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await openPlanner(page);
 await page.getByTestId('open-element-picker').click();
 const catalog=page.getByRole('dialog');
 const query=catalog.getByRole('searchbox');
 await query.fill('Lutz');
 await page.screenshot({path:info.outputPath('picker.png')});
 await page.getByTestId('add-1Lz').click();
 const spins=catalog.getByRole('button',{name:'Spins',exact:true});
 await spins.click();
 await expect(catalog.getByRole('heading',{level:3})).toHaveText(['Upright spin','Sit spin','Camel spin','Layback spin']);
 const rows=catalog.getByRole('listitem');
 for(const [code,value] of [['SSpB','1.30'],['SSp1','1.60'],['CSSpB','1.90'],['CSSp1','2.30']]){
  await expect(rows.filter({has:page.getByTestId('add-'+code)})).toContainText(value);
 }
 await expect(page.getByTestId('add-FSSp1')).toHaveCount(0);
 await expect(page.getByTestId('add-SSp2')).toHaveCount(0);
 await page.screenshot({path:info.outputPath('catalog-spins.png')});
 await page.getByTestId('add-SSp1').click();
 await page.getByTestId('close-element-picker').click();
 const entries=page.getByTestId('program-entry');
 const row=entries.last();
 await row.locator('.entry-line').click();
 await row.getByRole('checkbox').uncheck();
 const id=await row.getAttribute('data-entry-id');
 const replace=row.getByRole('button',{name:/Replace/});
 await expect(row).toContainText('1.60');
 await replace.press('Enter');
 await expect(spins).toHaveAttribute('aria-pressed','true');
 await expect(catalog).toContainText('2. SSp1 · Sit spin · Level 1 · 1.60');
 await catalog.getByRole('button',{name:'Jumps',exact:true}).click();
 await page.screenshot({path:info.outputPath('replace-element.png')});
 await page.getByTestId('add-1T').press('Enter');
 await expect(replace).toBeFocused();
 await expect(entries.locator('code')).toHaveText(['1Lz','1T']);
 await expect(row).toHaveAttribute('data-entry-id',id!);
 await expect(row.getByRole('checkbox')).not.toBeChecked();
 await expect(page.getByTestId('assessment')).toContainText('1.00');
 await replace.click();
 await catalog.getByRole('button',{name:'Cancel'}).click();
 await expect(replace).toBeFocused();
 await expect(entries.locator('code')).toHaveText(['1Lz','1T']);
});

test.describe('catalog layout',()=>{
 test.use({hasTouch:true});
 test('all four catalog groups fit in three languages',async({page},info)=>{
  await openPlanner(page);
  for(const [locale,...groups] of [
   ['de','Sprünge','Pirouetten','Kombis & Sequenzen','Choreo & Schritte'],
   ['en','Jumps','Spins','Combinations & sequences','Choreography & steps'],
   ['ru','Прыжки','Вращения','Каскад или комбинация','Шаги и хореография']
  ]){
   await page.getByLabel('Language').selectOption(locale);
   for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]] as const){
    await page.setViewportSize({width,height});
    await page.getByTestId('open-element-picker').tap();
    const dialog=page.getByRole('dialog');
    for(const name of groups){
     const control=dialog.getByText(name,{exact:true});
     await checkText(control);
     await checkTarget(control);
    }
    await dialog.getByRole('searchbox').fill('SSp');
    for(const code of ['SSpB','SSp1','CSSpB','CSSp1']){
     const level=dialog.getByTestId('add-'+code);
     await expect(level).toHaveAccessibleName(new RegExp(' '+code+'$'));
     await level.evaluate(el=>el.scrollIntoView({block:'center'}));
     await checkTarget(level);
     await checkText(level);
    }
    await dialog.getByTestId('add-CSSpB').press('Tab');
    const focused=dialog.getByTestId('add-CSSp1');
    await expect(focused).toBeFocused();
    expect(await focused.evaluate(el=>getComputedStyle(el).outlineStyle)).not.toBe('none');
    await page.screenshot({path:info.outputPath('spin-'+locale+'-'+width+'.png')});
    await dialog.getByTestId('catalog-jump').tap();
    await dialog.getByTestId('add-1T').tap();
    await dialog.getByTestId('add-1T').tap();
    if(locale==='en' && width===390)await page.screenshot({path:info.outputPath('adding.png')});
    expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
    await page.goBack();
    await expect(dialog).toBeHidden();
    await page.getByTestId('undo').click();
    await page.getByTestId('undo').click();
   }
  }
 });
});

test('connection search keeps continuations and finds individual elements for addition and replacement',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await openPlanner(page);
 await page.getByTestId('open-element-picker').click();
 const catalog=page.getByRole('dialog');
 const query=catalog.getByRole('searchbox');
 await catalog.getByText('Combinations & sequences').click();
 await catalog.getByRole('button',{name:'Next part: 1Lz'}).click();
 await query.fill('SSpB');
 await expect(page.getByTestId('add-SSpB')).toBeVisible();
 await query.fill('Loop');
 await expect(page.getByTestId('add-1Lo')).toBeVisible();
 await page.screenshot({path:info.outputPath('catalog-search.png')});
 await catalog.getByRole('button',{name:'Next part: 1Lo'}).click();
 await catalog.getByRole('button',{name:'Add connection 1Lz+1Lo'}).click();
 await catalog.getByText('Combinations & sequences').click();
 await query.fill('Sit spin');
 await page.getByTestId('add-SSp1').click();
 await expect(catalog.getByRole('button',{name:'Next part: 1Lz'})).toBeHidden();
 await page.getByTestId('close-element-picker').click();
 const rows=page.getByTestId('program-entry');
 await expect(rows.locator('code')).toHaveText(['1Lz+1Lo','SSp1']);
 await rows.first().locator('.entry-line').click();
 await rows.first().getByRole('button',{name:/Replace/}).click();
 await expect(catalog.getByRole('button',{name:'Next part: 1Lz'})).toBeVisible();
 await query.fill('SSpB');
 await catalog.getByRole('button',{name:'Replace SSpB',exact:true}).click();
 await expect(catalog).toBeHidden();
 await expect(rows.locator('code')).toHaveText(['SSpB','SSp1']);
});
test.describe('spin choices',()=>{
 test.use({hasTouch:true,viewport:{width:390,height:844}});
 test('Winter offers each Bronze sit spin level directly and replaces only the selected spin',async({page},info)=>{
  await openPlanner(page);
  await add(page,'1Lz');
  await renameProgram(page,'Winter');
  await page.getByTestId('open-element-picker').click();
  const catalog=page.getByRole('dialog');
  const query=catalog.getByRole('searchbox');
  await query.fill('SSp');
  await page.screenshot({path:info.outputPath('sit-spins.png')});
  const variants=catalog.getByRole('listitem');
  await expect(variants).toHaveCount(2);
  for(const [index,form,basic,one] of [[0,'SSp','1.30','1.60'],[1,'CSSp','1.90','2.30']] as const){
   const choices=variants.nth(index).getByRole('button');
   await expect(choices).toHaveCount(2);
   await expect(choices.first()).toContainText(form+'B');
   await expect(choices.first()).toContainText('Basic level');
   await expect(choices.first()).toContainText(basic);
   await expect(choices.first()).toHaveAccessibleDescription('Basic level · '+basic);
   await expect(choices.last()).toContainText(form+'1');
   await expect(choices.last()).toContainText('Level 1');
   await expect(choices.last()).toContainText(one);
  }
  await variants.first().getByRole('button').first().tap();
  await expect(catalog.getByRole('status')).toContainText('1Lz → SSpB');
  await catalog.getByRole('button',{name:'Undo last addition'}).tap();
  await query.fill('SSp');
  await variants.first().getByRole('button').last().tap();
  await page.getByTestId('close-element-picker').tap();
  await add(page,'ChSq1');
  await expect(page.getByTestId('assessment')).toContainText('5.70');
  const rows=page.getByTestId('program-entry');
  const spin=rows.nth(1);
  await spin.locator('.entry-line').tap();
  const id=await spin.getAttribute('data-entry-id');
  const replace=spin.getByRole('button',{name:/Replace/});
  await expect(spin.getByRole('checkbox')).toBeChecked();
  await replace.tap();
  await query.fill('SSpB');
  await catalog.getByTestId('add-SSpB').tap();
  await expect(replace).toBeFocused();
  await expect(page.getByTestId('assessment')).toContainText('5.40');
  await replace.press('Enter');
  await catalog.getByRole('button',{name:'Cancel'}).press('Enter');
  await expect(replace).toBeFocused();
  await expect(rows.locator('code')).toHaveText(['1Lz','SSpB','ChSq1']);
  await expect(spin).toHaveAttribute('data-entry-id',id!);
  await expect(spin.getByRole('checkbox')).toBeChecked();
 });
});
