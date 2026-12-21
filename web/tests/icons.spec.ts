import {openPlanner} from './picker';
import {test,expect} from '@playwright/test';
import {checkTarget,checkText} from './control-bounds';

const translations={
 en:{nav:['My program','Ability','Suggestions','Library'],add:'Add',replace:'Replace'},
 de:{nav:['Meine Kür','Können','Vorschläge','Bibliothek'],add:'Hinzufügen',replace:'Ersetzen'},
 ru:{nav:['Моя программа','Навыки','Варианты','Библиотека'],add:'Добавить',replace:'Заменить'}
};
test.use({hasTouch:true});
for(const [locale,labels] of Object.entries(translations)){
 for(const [width,height] of [[360,800],[390,844],[320,568],[844,390],[1099,700],[1100,700],[1280,800]] as const){
  test(`labelled destinations and current child ${locale} ${width}`,async({page})=>{
   await page.setViewportSize({width,height});
   await openPlanner(page);
   await page.getByLabel('Language').selectOption(locale);
   if(locale==='en'){
    await expect(page.getByTestId('complete-program')).toBeEnabled();
    await page.screenshot({path:test.info().outputPath('planner-'+width+'.png')});
   }
   const buttons=page.getByRole('navigation').getByRole('button');
   await expect(buttons).toHaveText(labels.nav);
   for(const [index,name] of labels.nav.entries()){
    const button=buttons.nth(index);
    await expect(button).toHaveAccessibleName(name);
    await checkTarget(button);
    await checkText(button);
    await expect(button.locator('svg[aria-hidden=true]')).toBeVisible();
    await button.tap();
    await expect(button).toHaveAttribute('aria-current','page');
    await expect(button).toBeFocused();
   }
   await page.goBack();
   await expect(buttons.nth(2)).toBeFocused();
   await page.goForward();
   await expect(buttons.last()).toBeFocused();
  });
  test(`add once and replace only the selected entry ${locale} ${width}`,async({page})=>{
   await page.setViewportSize({width,height});
   await openPlanner(page);
   await page.getByLabel('Language').selectOption(locale);
   const open=page.getByTestId('open-element-picker');
   const entries=page.getByTestId('program-entry');
   const query=page.getByTestId('element-query');
   const add=page.getByRole('button',{name:labels.add+' 1T',exact:true});
   await open.scrollIntoViewIfNeeded();
   await checkTarget(open);
   if(width<1100){
    const nav=await page.getByTestId('panel-program').boundingBox();
    const box=await open.boundingBox();
    expect(box!.y+box!.height).toBeLessThan(nav!.y);
   }
   await open.locator('svg').tap();
   await query.fill('1T');
   await checkTarget(add);
   await checkText(page.getByRole('dialog').getByRole('listitem').filter({has:add}));
   await add.tap({position:{x:6,y:6}});
   await page.getByTestId('close-element-picker').click();
   await expect(entries).toHaveCount(1);
   await expect(open).toBeFocused();
   await open.press('Enter');
   await query.fill('1T');
   await add.hover();
   const tip=page.getByRole('tooltip',{name:labels.add+' 1T'});
   await expect(tip).toBeVisible();
   await page.mouse.move(1,1);
   await expect(tip).toBeHidden();
   await page.keyboard.press('Tab');
   await add.focus();
   await expect(tip).toBeVisible();
   await add.locator('svg').tap();
   await page.goBack();
   await expect(entries).toHaveCount(2);
   await expect(entries.locator('code')).toHaveText(['1T','1T']);
   await entries.last().getByRole('button').first().tap();
   await entries.last().getByRole('button',{name:labels.replace}).tap();
   await expect(page.getByRole('dialog')).toHaveAccessibleName(labels.replace);
   await query.fill('SSp');
   for(const code of ['SSpB','SSp1','CSSpB','CSSp1']){
    const level=page.getByRole('button',{name:labels.replace+' '+code,exact:true});
    await level.evaluate(el=>el.scrollIntoView({block:'center'}));
    await expect(level.getByText(labels.replace,{exact:true})).toBeVisible();
    await checkText(level);
    await checkTarget(level);
   }
   if(locale==='en' && width===390)await page.screenshot({path:test.info().outputPath('replace-spin.png')});
   await query.fill('SSp1');
   if(width===320)await page.screenshot({path:test.info().outputPath('short.png')});
   const replace=page.getByRole('button',{name:labels.replace+' SSp1',exact:true});
   await expect(replace).toContainText('SSp1');
   if(height<400)await replace.evaluate(el=>el.scrollIntoView({block:'center'}));
   await checkTarget(replace);
   await checkText(page.getByRole('dialog').getByRole('listitem').filter({has:replace}));
   await replace.press('Enter');
   await expect(entries.locator('code')).toHaveText(['1T','SSp1']);
   await expect(entries.last().getByRole('button',{name:labels.replace})).toBeFocused();
  });
 }
}

for(const [locale,up,down,remove] of [
 ['de','Nach oben','Nach unten','Entfernen'],
 ['en','Move up','Move down','Remove'],
 ['ru','Вверх','Вниз','Удалить']
] as const){
 test(`correct a repeated jump and move the chosen occurrence ${locale}`,async({page})=>{
  const {replace}=translations[locale];
  await openPlanner(page);
  await page.getByLabel('Language').selectOption(locale);
  await page.getByTestId('open-element-picker').tap();
  for(let i=0;i<3;i++)await page.getByTestId('add-1T').tap();
  await page.getByTestId('close-element-picker').press('Enter');
  const rows=page.getByTestId('program-entry');
  const action=(verb:string,n:number)=>rows.getByRole('button',{name:verb+' · '+n+' · 1T',exact:true});
  const toggle=rows.nth(1).locator('.entry-line');
  for(const width of [320,360,390,1280]){
   await page.setViewportSize({width,height:width===390?844:800});
   for(const n of [1,2,3]){
    const button=action(replace,n);
    await button.evaluate(el=>el.scrollIntoView({block:'center'}));
    await checkText(rows.nth(n-1));
    await checkTarget(button);
    await button.tap({trial:true});
   }
   await action(replace,2).tap();
   await page.keyboard.press('Escape');
   await expect(action(replace,2)).toBeFocused();
   await rows.first().locator('.entry-line').tap();
   await expect(action(up,1)).toBeDisabled();
   await rows.last().locator('.entry-line').tap();
   await expect(action(down,3)).toBeDisabled();
   await toggle.tap();
   for(const verb of [up,down,remove]){
    const button=action(verb,2);
    await button.evaluate(el=>el.scrollIntoView({block:'center'}));
    await checkTarget(button);
    await button.tap({trial:true});
   }
   await toggle.press('Enter');
  }
  const id=await rows.nth(1).getAttribute('data-entry-id');
  await toggle.press('Enter');
  await action(up,2).tap();
  await expect(rows.first()).toHaveAttribute('data-entry-id',id!);
  await action(down,1).press('Enter');
  await expect(rows.nth(1)).toHaveAttribute('data-entry-id',id!);
  await action(remove,2).tap();
  await expect(rows).toHaveCount(2);
  await expect(page.locator('[data-entry-id="'+id+'"]')).toHaveCount(0);
  await page.getByTestId('undo').tap();
  await expect(rows.nth(1)).toHaveAttribute('data-entry-id',id!);
  await action(replace,2).press('Enter');
  await page.getByRole('button',{name:replace+' 1S',exact:true}).tap();
  await expect(rows.locator('code')).toHaveText(['1T','1S','1T']);
  await expect(rows.nth(1).getByRole('button',{name:/1S/})).toBeFocused();
  await expect(rows.getByRole('button',{name:new RegExp('^'+replace)})).toHaveCount(0);
 });
}

for(const width of [1099,1100]){
 test(`return to the caller from exclusions and rules at ${width}px`,async({page},info)=>{
  await page.setViewportSize({width,height:700});
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  const ability=page.getByTestId('panel-ability');
  await ability.press('Enter');
  const exclusions=page.getByTestId('ability-exclusions');
  await expect(exclusions).toBeEnabled();
  await exclusions.press('Enter');
  await expect(ability).toHaveAttribute('aria-current','page');
  await expect(page.locator('#area-exclusions')).toBeVisible();
  await page.goBack();
  await expect(exclusions).toBeFocused();
  const category=page.getByTestId('category');
  await category.tap();
  const silver=page.getByRole('button',{name:'Rules · Adult Silver'});
  await silver.press('Enter');
  await expect(page.getByRole('dialog')).toHaveAccessibleName(/Adult Silver/);
  await page.goBack();
  await expect(silver).toBeFocused();
  await page.goBack();
  await expect(category).toBeFocused();
  await expect(category).toContainText('Adult Bronze');
  await page.goForward();
  await page.goForward();
  await expect(page.getByRole('dialog')).toHaveAccessibleName(/Adult Silver/);
  await page.keyboard.press('Escape');
  await expect(silver).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(category).toBeFocused();
  await page.screenshot({path:info.outputPath('navigation.png')});
  await page.getByTestId('home').tap();
  await page.locator('#open-steps').tap();
  await expect(page.getByRole('button',{name:'Generate pattern'})).toBeVisible();
  await expect(page.getByRole('navigation')).toHaveCount(0);
 });
}
