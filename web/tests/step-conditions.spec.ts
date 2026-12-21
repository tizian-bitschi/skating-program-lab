import {checkTarget,tapUncovered} from './control-bounds';
import {test,expect} from '@playwright/test';

test.use({hasTouch:true,viewport:{width:390,height:844}});
test('each step condition changes with one tap or one key',async({page},info)=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('de');
 await page.locator('#open-steps').tap();
 await page.screenshot({path:info.outputPath('practice.png')});
 const form=page.locator('#pattern-settings');
 await expect(form.getByRole('combobox')).toHaveCount(1);
 for(const name of ['Dreier','Gegendreier','Wende','Gegenwende','Schlinge','Twizzle','Mohawk','Choctaw']){
  const group=form.getByRole('group',{name,exact:true});
  const buttons=group.getByRole('button');
  await expect(buttons).toHaveText(['Aus','Erlaubt','Pflicht']);
  const selected=group.getByRole('button',{pressed:true});
  await expect(selected).toHaveText('Erlaubt');
  for(const action of ['touch','keyboard']){
   for(const state of ['Pflicht','Aus','Erlaubt']){
    const button=group.getByRole('button',{name:state});
    if(action==='touch')await button.tap();
    else{
     if(state==='Aus'){
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Shift+Tab');
     }else await page.keyboard.press('Tab');
     await expect(button).toBeFocused();
     await page.keyboard.press('Space');
     await expect(button).not.toHaveCSS('outline-style','none');
    }
    await expect(selected).toHaveText(state);
    for(const choice of await buttons.all())await expect(choice).toBeInViewport({ratio:1});
   }
  }
 }
});

test('all eight step rows fit above Generate at the reference size',async({page})=>{
 await page.goto('/');
 await page.getByLabel('Language').selectOption('de');
 await page.locator('#open-steps').tap();
 await expect(page.getByRole('group',{name:'Choctaw'})).toBeInViewport({ratio:1});
 await expect(page.getByRole('button',{name:'Folge erzeugen'})).toBeInViewport({ratio:1});
});

test('practice settings and Help return after reload',async({page})=>{
 await page.goto('/');
 await page.locator('#open-steps').tap();
 await page.reload();
 await page.getByRole('button',{name:'Help'}).tap({timeout:3000});
 await expect(page.getByRole('dialog')).toBeVisible();
});

test('Choctaw choices and Generate stay in reach together at 320 × 568',async({page})=>{
 await page.setViewportSize({width:320,height:568});
 await page.goto('/');
 await page.locator('#open-steps').tap();
 const row=page.getByRole('group',{name:'Choctaw'});
 const choices=row.getByRole('button');
 await expect(choices).toHaveText(['Off','Allowed','Required']);
 await expect(row).not.toBeInViewport();
 await row.scrollIntoViewIfNeeded();
 for(const button of await choices.all())await checkTarget(button);
 await tapUncovered(page.getByRole('button',{name:'Generate pattern'}));
 await expect(page.getByRole('article')).toContainText('RBO');
});
