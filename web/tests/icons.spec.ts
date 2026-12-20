import {test,expect,type Locator} from '@playwright/test';

const translations={
 en:{nav:['Library','My program','Suggestions','More'],add:'Add',replace:'Replace'},
 de:{nav:['Bibliothek','Aktuelle Kür','Vorschläge','Mehr'],add:'Hinzufügen',replace:'Austauschen'},
 ru:{nav:['Библиотека','Моя программа','Варианты','Ещё'],add:'Добавить',replace:'Заменить'}
};
async function checkTarget(button:Locator){
 const bounds=await button.boundingBox();
 expect(bounds!.width).toBeGreaterThanOrEqual(44);
 expect(bounds!.height).toBeGreaterThanOrEqual(44);
 await expect(button).toBeInViewport({ratio:1});
}

async function checkText(container:Locator){
 const clipped=await container.evaluate(root=>{
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const box=root.getBoundingClientRect();
  const range=new Range();
  while(walker.nextNode()){
   range.selectNodeContents(walker.currentNode);
   for(const rect of range.getClientRects()){
    if(rect.left<Math.max(0,box.left)-1||rect.right>Math.min(innerWidth,box.right)+1||
       rect.top<Math.max(0,box.top)-1||rect.bottom>Math.min(innerHeight,box.bottom)+1)
      return walker.currentNode.textContent;
   }
  }
  return null;
 });
 expect(clipped).toBeNull();
}

test.use({hasTouch:true});
for(const [locale,labels] of Object.entries(translations)){
 for(const [width,height] of [[360,800],[390,844],[320,800],[1280,800]] as const){
  test(`labelled destinations and current child ${locale} ${width}`,async({page})=>{
   await page.setViewportSize({width,height});
   await page.goto('/');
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
   for(const child of ['training','steps']){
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
   await page.goto('/');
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
