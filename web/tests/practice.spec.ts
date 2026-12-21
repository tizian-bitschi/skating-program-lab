import {test,expect} from '@playwright/test';

test('practice boundaries preserve every entry, exit and repeat condition',async({page})=>{
 await page.goto('/');
 await page.locator('#open-steps').click();
 const length=page.getByRole('spinbutton',{name:'Length'});
 const generate=page.getByRole('button',{name:/Generate .*pattern/});
 const edge=page.getByLabel('Starting edge');
 await expect(length).toHaveValue('4');
 await expect(edge).toHaveValue('LFO');
 await expect(edge.locator('option')).toHaveText(['LFO','LFI','LBO','LBI','RFO','RFI','RBO','RBI']);
 await expect(page.getByRole('button',{name:'S pattern',pressed:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Alternate sides',pressed:true})).toBeVisible();
 const types=['Three Turn','Bracket','Rocker','Counter','Loop','Twizzle','Mohawk','Choctaw'];
 for(const name of types){
  const step=page.getByLabel(name,{exact:true});
  await expect(step).toHaveValue('allowed');
  await step.selectOption('off');
 }
 await expect(generate).toBeDisabled();
 await page.getByRole('button',{name:'Decrease length'}).click();
 await expect(length).toHaveValue('3');
 await page.getByRole('button',{name:'Increase length'}).click();
 await expect(length).toHaveValue('4');
 for(const [type,step,min] of [['S pattern','Rocker',2],['Free pattern','Mohawk',1]] as const){
  await page.getByRole('button',{name:type}).click();
  await page.getByLabel(step,{exact:true}).selectOption('required');
  await edge.selectOption('RBI');
  for(const n of [min-1,17]){
   await length.fill(String(n));
   await expect(generate).toBeDisabled();
  }
  for(const n of [min,16]){
   await length.fill(String(n));
   await page.getByRole('button',{name:n===1?'Alternate sides':'Same side'}).click();
   await generate.click();
   // Rocker reverses direction. Mohawk also changes foot. Both keep the edge.
   const rows=page.locator('.passes-table .row:not(.glide)');
   const other=step==='Rocker'?'RFI':'LFI';
   await expect(rows).toHaveCount(n+2);
   await expect(rows.first().locator('b').first()).toContainText('RBI');
   for(let i=1;i<=n;i++){
    await expect(rows.nth(i)).toContainText(step);
    await expect(rows.nth(i).locator('b').first()).toHaveText(i%2?other:'RBI');
   }
   await expect(rows.last().locator('b')).toHaveText(n===1?['LFI','RBI']:['RBI']);
   await page.getByRole('button',{name:'Change settings'}).click();
  }
  await page.getByLabel(step,{exact:true}).selectOption('off');
 }
});

test('Back and Cancel restore the selected pass after a failed edit',async({page})=>{
 await page.goto('/');
 await page.locator('#open-steps').click();
 await page.getByText('Generate pattern').press('Enter');
 const edit=page.getByRole('button',{name:'Change settings'});
 const pass=page.getByRole('button',{name:'Repeat'});
 await pass.click();
 const original=await page.getByRole('article').innerText();
 await edit.press('Enter');
 await page.getByLabel('Starting edge').selectOption('RBI');
 await page.goBack();
 await expect(edit).toBeFocused();
 await expect(pass).toHaveAttribute('aria-pressed','true');
 await edit.press('Enter');
 await expect(page.getByLabel('Starting edge')).toHaveValue('LFO');
 await page.getByRole('spinbutton',{name:'Length'}).fill('16');
 await page.route('**/api/v1/step-patterns',route=>route.abort(),{times:1});
 await page.getByText('Generate new pattern').press('Enter');
 await expect(page.getByRole('alert')).toContainText('Cannot reach');
 await page.getByText('Cancel').press('Enter');
 await expect(edit).toBeFocused();
 await expect(pass).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('article')).toHaveText(original,{useInnerText:true});
});

test.describe('practice controls',()=>{
 test.use({hasTouch:true});
 for(const locale of ['de','en','ru']){
  test(`readable settings in ${locale}`,async({page},info)=>{
   await page.goto('/');
   await page.getByLabel('Language').selectOption(locale);
   await page.locator('#open-steps').tap();
   if(locale==='en'){
    for(const name of ['Three Turn','Choctaw','Loop','Rocker'])
     await page.getByLabel(name,{exact:true}).selectOption('required');
   }
   for(const [width,height] of [[320,568],[844,390],[390,844],[1280,900]]){
    await page.setViewportSize({width,height});
    await expect(page.locator('.practice .actions .main-action')).toBeInViewport({ratio:1});
    const clipped=await page.locator('#pattern-settings').evaluate(form=>{
     const items=form.querySelectorAll('button,select,input');
     return Array.from(items).filter(el=>el.clientHeight<42||el.scrollWidth>el.clientWidth+1||
      el.getBoundingClientRect().right>innerWidth).map(el=>el.outerHTML);
    });
    expect(clipped).toEqual([]);
   }
   if(locale==='en'){
    await page.getByRole('button',{name:'Help'}).hover();
    await page.screenshot({path:info.outputPath('steps.png')});
    await page.getByRole('button',{name:'Generate pattern'}).tap();
    await page.setViewportSize({width:390,height:844});
    await page.getByRole('button',{name:'Change settings'}).tap();
    await page.screenshot({path:info.outputPath('step-settings.png')});
    await page.getByRole('button',{name:'Help'}).tap();
    await page.screenshot({path:info.outputPath('step-help.png')});
   }
  });
 }
});
