import {openPlanner} from './picker';
import {test,expect} from '@playwright/test';
import {checkTarget,checkText} from './control-bounds';

const translations={
 en:{nav:['Library','My program','Suggestions','More'],add:'Add',replace:'Replace'},
 de:{nav:['Bibliothek','Aktuelle Kür','Vorschläge','Mehr'],add:'Hinzufügen',replace:'Austauschen'},
 ru:{nav:['Библиотека','Моя программа','Варианты','Ещё'],add:'Добавить',replace:'Заменить'}
};
test.use({hasTouch:true});
for(const [locale,labels] of Object.entries(translations)){
 for(const [width,height] of [[360,800],[390,844],[320,800],[1280,800]] as const){
  test(`labelled destinations and current child ${locale} ${width}`,async({page})=>{
   await page.setViewportSize({width,height});
   await openPlanner(page);
   await page.getByLabel('Language').selectOption(locale);
   const more=page.getByTestId('panel-more');
   const phone=width<1100;
   for(const [index,id] of ['library','program','suggestions','more'].entries()){
    if(!phone&&id==='more')continue;
    const button=page.getByTestId('panel-'+id);
    await expect(button).toHaveAccessibleName(labels.nav[index]!);
    await expect(button).toHaveText(labels.nav[index]!);
    await checkTarget(button);
    await checkText(button);
    if(phone)await expect(button.locator('svg[aria-hidden=true]')).toBeVisible();
   }
   for(const child of ['training','ability']){
    if(phone)await more.tap();
    await page.getByTestId('panel-'+child).tap();
    await expect(page.getByTestId('panel-'+child)).toHaveAttribute('aria-current','page');
    if(phone){
     await expect(more).toHaveAttribute('aria-current','true');
     await expect(more).toBeFocused();
     await more.press('Enter');
     await expect(page.getByTestId('panel-'+child)).toBeVisible();
     await page.keyboard.press('Escape');
    }
   }
   await page.goBack();
   await expect(page.getByTestId('panel-training')).toHaveAttribute('aria-current','page');
   await page.getByTestId('panel-program').tap();
   await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
   if(phone)await expect(more).not.toHaveAttribute('aria-current','true');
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
   await page.getByTestId('continuous-entry').uncheck();
   await query.fill('1T');
   await checkTarget(add);
   await checkText(page.getByRole('dialog').getByRole('listitem').filter({has:add}));
   await add.tap({position:{x:6,y:6}});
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
   await query.fill('SSp1');
   const replace=page.getByRole('button',{name:labels.replace+' SSp1',exact:true});
   await expect(replace).toHaveText(labels.replace);
   await checkTarget(replace);
   await checkText(page.getByRole('dialog').getByRole('listitem').filter({has:replace}));
   await replace.press('Enter');
   await expect(entries.locator('code')).toHaveText(['1T','SSp1']);
   await expect(entries.last().getByRole('button',{name:labels.replace})).toBeFocused();
  });
 }
}

for(const [locale,edit,done,up,down,remove] of [
 ['de','Bearbeiten','Fertig','Nach oben','Nach unten','Entfernen'],
 ['en','Edit','Done','Move up','Move down','Remove'],
 ['ru','Изменить','Готово','Вверх','Вниз','Удалить']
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
  const toggle=page.getByTestId('edit-program');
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
   await expect(toggle).toHaveAccessibleName(edit);
   await toggle.tap();
   await expect(toggle).toHaveText(done);
   await expect(action(up,1)).toBeDisabled();
   await expect(action(down,3)).toBeDisabled();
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
  await toggle.tap();
  await action(replace,2).press('Enter');
  await page.getByRole('button',{name:replace+' 1S',exact:true}).tap();
  await expect(rows.locator('code')).toHaveText(['1T','1S','1T']);
  await expect(rows.nth(1).getByRole('button',{name:/1S/})).toBeFocused();
  await expect(rows.getByRole('button',{name:new RegExp('^'+replace)})).toHaveCount(0);
 });
}
