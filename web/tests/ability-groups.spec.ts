import {checkTarget,checkText} from './control-bounds';
import {test,expect} from '@playwright/test';
import {openPlanner,openAbility} from './picker';

test.use({hasTouch:true,viewport:{width:390,height:844}});

test('Exclusions keeps all four groups accessible and Back restores focus',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('de');
 await openAbility(page,'T');
 const exclusions=page.getByTestId('ability-exclusions');
 await page.getByTestId('form-Lz').getByRole('radio',{name:'Aus'}).tap();
 await page.reload();
 await expect(page.getByTestId('form-Lz').getByRole('radio',{name:'Aus'})).toBeChecked();
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.locator('#area-ability h1').click();
 await page.screenshot({path:test.info().outputPath('ability.png'),animations:'disabled'});
 for(const id of ['spin','other','jump']){
  await exclusions.tap();
  if(id==='spin'){
   await page.locator('#area-ability h1').click();
   await page.screenshot({path:test.info().outputPath('exclusions.png'),animations:'disabled'});
  }
  await expect(exclusions).toBeInViewport();
  await expect(exclusions).toHaveAttribute('aria-pressed','true');
  const group=page.getByTestId('ability-'+id);
  await group.tap();
  await expect(group).toHaveAttribute('aria-pressed','true');
  await page.goBack();
  await expect(exclusions).toHaveAttribute('aria-pressed','true');
  await expect(group).toBeFocused();
  await page.goBack();
  await expect(exclusions).toBeFocused();
 }
});

for(const [locale,off,single] of [['de','Aus','1-fach'],['en','Off','Single'],['ru','Выкл.','Одинарный']] as const){
 test(`Bronze jump choices precede rotation and support touch and keyboard in ${locale}`,async({page})=>{
  await openPlanner(page);
  await page.getByLabel('Language').selectOption(locale);
  await openAbility(page,'T');
  const waltz=page.getByTestId('form-W').getByRole('switch');
  const mixed=page.locator('.rotation-preference').getByRole('switch');
  await expect(waltz).toBeVisible();
  expect.soft((await mixed.boundingBox())!.y).toBeGreaterThan((await waltz.boundingBox())!.y);
  const codes=['T','S','Lo','F','Lz'];
  for(const id of codes){
   const choices=page.getByTestId('form-'+id).getByRole('radio');
   await expect(choices).toHaveCount(2);
   await expect(choices.first()).toHaveAccessibleName(off);
   await expect(choices.last()).toHaveAccessibleName(single);
   await choices.first().tap();
   await expect(choices.first()).toBeChecked();
   await choices.first().press('ArrowRight');
   await expect(choices.last()).toBeChecked();
   await expect(choices.last()).toBeFocused();
   expect(await choices.last().evaluate(el=>getComputedStyle(el).outlineStyle)).not.toBe('none');
  }
  await page.getByTestId('form-Lz').getByRole('radio').first().tap();
  await page.reload();
  await expect(page.getByTestId('form-Lz').getByRole('radio').first()).toBeChecked();
  if(locale==='en'){
   for(const width of [1099,1100]){
    await page.setViewportSize({width,height:800});
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.screenshot({path:test.info().outputPath('navigation-'+width+'.png')});
   }
  }
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]] as const){
   await page.setViewportSize({width,height});
   for(const target of await page.locator('#mixer-controls :is(button,input):visible').all()){
    await target.evaluate(el=>el.scrollIntoView({block:'center'}));
    await checkTarget(target);
    await checkText(target);
    if(await target.getAttribute('type')==='radio')await checkText(target.locator('..'));
   }
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
   await page.evaluate(()=>window.scrollTo(0,0));
   await page.screenshot({path:test.info().outputPath('jumps-'+locale+'-'+width+'.png')});
   await page.getByTestId('ability-exclusions').tap();
   for(const id of ['jump','spin','other','exclusions']){
    const button=page.getByTestId('ability-'+id);
    await checkTarget(button);
    await checkText(button);
    expect(await button.evaluate(el=>{
     const {x,y,width,height}=el.getBoundingClientRect();
     return el.contains(document.elementFromPoint(x+width/2,y+height/2));
    })).toBe(true);
    await expect(button).toHaveAttribute('aria-pressed',String(id==='exclusions'));
   }
   await page.screenshot({path:test.info().outputPath('exclusions-'+locale+'-'+width+'.png')});
   await page.getByTestId('ability-jump').tap();
  }
 });
}

test('Forward restores Spins and focus after two visits to Ability',async({page})=>{
 await openPlanner(page);
 await openAbility(page,'T');
 const jumps=page.getByTestId('ability-jump');
 const exclusions=page.getByTestId('ability-exclusions');
 const spins=page.getByTestId('ability-spin');
 await exclusions.press('Enter');
 await spins.press('Enter');
 await expect(spins).toBeFocused();
 await page.goBack();
 await expect(exclusions).toHaveAttribute('aria-pressed','true');
 await expect(spins).toBeFocused();
 await page.goBack();
 await expect(jumps).toHaveAttribute('aria-pressed','true');
 await expect(exclusions).toBeFocused();
 await page.goForward();
 await expect(exclusions).toHaveAttribute('aria-pressed','true');
 await expect(exclusions).toBeFocused();
 await page.goForward();
 await expect(spins).toHaveAttribute('aria-pressed','true');
 await expect(spins).toBeFocused();
});
