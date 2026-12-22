import {selectCategory} from './category';
import {expect, test, type Locator} from '@playwright/test';
import {navigate,openPicker,openPlanner,setEnabled} from './picker';

test('Gold corrections preserve the prefix and leave the program intact until replacement', async ({page},info) => {
  await page.setViewportSize({width:390,height:844});
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  await selectCategory(page,'Adult Gold');
  await page.getByTestId('open-element-picker').click();
  const dialog = page.getByRole('dialog');
  const search = dialog.getByRole('searchbox');
  const next = (code:string) => dialog.getByRole('button',{name:'Next part: '+code,exact:true});
  await dialog.getByText('Combinations & sequences').click();
  await expect(search).toHaveCount(1);
  await search.fill('Lutz');
  await next('1Lz').click();
  await expect(next('Eu')).toBeEnabled();
  await expect(next('1F')).toHaveCount(0);
  await search.fill('Euler');
  await next('Eu').click();
  await expect(next('1F')).toBeEnabled();
  await expect(dialog.getByText(/Table value/)).toHaveCount(0);
  await expect(next('Eu')).toHaveCount(0);
  await next('1F').click();
  await expect(dialog).toContainText('Table value 1.10');
  await dialog.getByRole('button',{name:'Undo last part'}).press('Enter');
  const parts = dialog.locator('[data-prefix]');
  await expect(parts).toHaveText(['1Lz','Eu']);
  await expect(parts.last()).toBeFocused();
  await next('1F').click();
  await parts.nth(1).click();
  await expect(parts).toHaveText(['1Lz']);
  await next('1Lo').click();
  await expect(next('1Lo')).toBeEnabled();
  await expect(dialog).toContainText('Table value 1.10');
  await page.screenshot({path:info.outputPath('connection.png')});
  await dialog.getByRole('button',{name:'Add connection 1Lz+1Lo',exact:true}).click();
  await expect(search).toBeFocused();
  await expect(parts).toHaveCount(0);
  await page.goBack();
  const row = page.getByTestId('program-entry');
  await expect(row.locator('code')).toHaveText(['1Lz+1Lo']);
  await row.getByRole('button').first().click();
  const replace = row.getByRole('button',{name:'Replace'});
  await replace.click();
  await expect(dialog).toContainText('1. 1Lz+1Lo');
  await search.fill('1Lz+1F');
  await expect(dialog).toContainText('No matching connection');
  await expect(dialog.getByText(/Table value/)).toHaveCount(0);
  await page.goBack();
  await expect(row.locator('code')).toHaveText(['1Lz+1Lo']);
  await replace.click();
  await search.fill('1Lz+1A+SEQ');
  await expect(dialog).toContainText('Direct step into Axel assumed');
  await expect(dialog).toContainText('Table value 1.70');
  await page.screenshot({path:info.outputPath('replace-connection.png')});
  await dialog.getByRole('button',{name:'Replace 1Lz+1A+SEQ'}).click();
  await expect(dialog).toBeHidden();
  await expect(row.locator('code')).toHaveText(['1Lz+1A+SEQ']);
});

test.describe('Connection layout', () => {
  test.use({hasTouch:true});
  test('Gold sequence action stays accessible in all three languages',async ({page})=>{
    await openPlanner(page);
    await page.getByLabel('Language').selectOption('en');
    await selectCategory(page,'Adult Gold');
    for(const [locale,undoLabel] of Object.entries({
      de:'Letzten Teil zurücknehmen', en:'Undo last part', ru:'Отменить последнюю часть'
    })){
      await page.getByLabel('Language').selectOption(locale);
      for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]] as const){
        await page.setViewportSize({width,height});
        await page.getByTestId('open-element-picker').tap();
        const dialog=page.getByRole('dialog');
        await dialog.getByRole('searchbox').fill('1Lz+1A+SEQ');
        const choice=dialog.locator('.completion');
        await expect(choice).toContainText(locale==='en'?'1.70':'1,70');
        const undo=dialog.getByRole('button',{name:undoLabel,exact:true});
        await expect(undo).toHaveText(undoLabel);
        await expect(undo).toBeInViewport({ratio:1});
        const button=choice.getByRole('button');
        await expect(button).toBeInViewport({ratio:1});
        expect((await choice.boundingBox())!.width).toBeGreaterThan(width<600?width*0.8:480);
        expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
        await page.goBack();
        await expect(dialog).toBeHidden();
      }
    }
  });
});

test.describe('connection parts in Bronze',()=>{
 test.use({hasTouch:true,viewport:{width:390,height:844}});
 test('both builders offer only first jumps that permit a pair and explain when none exists',async({page})=>{
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  await openPicker(page);
  // W stays available as an individual movement without value.
  await page.getByTestId('element-query').fill('W');
  await expect(page.getByTestId('repertoire').locator('li').filter({has:page.getByTestId('add-W')})).toContainText('0.00');
  await page.getByTestId('element-query').fill('');
  const entry=page.getByTestId('program-connection-builder');
  const exclusions=page.getByTestId('connection-exclusions');
  const parts=(builder:Locator)=>builder.getByRole('button',{name:/^Next part: /});
  const none='No jump combination or sequence is possible with these settings. Check the jumps and the rotation direction in Ability.';
  // Adult announcement, p. 9. Bronze permits single jumps except Axel.
  const all=['1F','1Lo','1Lz','1S','1T'];
  await entry.getByText('Combinations & sequences',{exact:true}).tap();
  await expect(parts(entry)).toHaveCount(all.length);
  for(const code of all)await expect(entry.getByRole('button',{name:'Next part: '+code,exact:true})).toBeVisible();
  await page.getByTestId('close-element-picker').tap();
  await navigate(page,'exclusions');
  await exclusions.getByText('Add exclusion',{exact:true}).tap();
  await expect(parts(exclusions)).toHaveCount(all.length);
  await exclusions.getByRole('button',{name:'Next part: 1Lz',exact:true}).tap();
  await expect(exclusions.locator('[data-prefix]')).toHaveCount(1);
  // The exclusion builder stays open while the limits change. A stale 1Lz must not hide the reason.
  for(const kind of ['T','Lo'])await setEnabled(page,kind,false);
  await navigate(page,'exclusions');
  await expect(exclusions.getByText(none,{exact:true})).toBeVisible();
  await expect(parts(exclusions)).toHaveCount(0);
  await expect(exclusions.locator('[data-prefix]')).toHaveCount(0);
  await openPicker(page);
  await entry.getByText('Combinations & sequences',{exact:true}).tap();
  await expect(entry.getByText(none,{exact:true})).toBeVisible();
  await expect(parts(entry)).toHaveCount(0);
  await page.getByTestId('close-element-picker').tap();
  await setEnabled(page,'Lo',true);
  await openPicker(page);
  await entry.getByText('Combinations & sequences',{exact:true}).tap();
  await entry.getByRole('button',{name:'Next part: 1Lz',exact:true}).tap();
  await expect(parts(entry)).toHaveCount(1);
  await entry.getByRole('button',{name:'Next part: 1Lo',exact:true}).tap();
  // Communication 2786. 0.60 + 0.50 = 1.10.
  await expect(entry.locator('.completion')).toContainText('1.10');
  await expect(parts(entry)).toHaveCount(0);
 });
});

test('Silver keeps W+1T until Axel is off and Gold keeps the triple after its pair is excluded',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await selectCategory(page,'Adult Silver');
 await openPicker(page);
 const entry=page.getByTestId('program-connection-builder');
 await page.getByTestId('element-query').fill('W+1T');
 // Communication 2786. W counts as 1A<<. 0.00 + 0.40 = 0.40.
 await expect(entry.locator('.completion')).toContainText('0.40');
 await page.getByTestId('close-element-picker').click();
 await setEnabled(page,'A',false);
 await openPicker(page);
 await entry.getByText('Combinations & sequences',{exact:true}).click();
 await expect(entry.getByRole('button',{name:'Next part: 1Lz',exact:true})).toBeVisible();
 for(const code of ['W','1A'])await expect(entry.getByRole('button',{name:'Next part: '+code,exact:true})).toHaveCount(0);
 await page.getByTestId('close-element-picker').click();
 await setEnabled(page,'A',true);
 await selectCategory(page,'Adult Gold');
 await openPicker(page);
 await page.getByTestId('element-query').fill('1Lz+1Lo');
 await entry.getByRole('button',{name:'Add connection 1Lz+1Lo',exact:true}).click();
 await page.getByTestId('close-element-picker').click();
 await navigate(page,'exclusions');
 const exclusions=page.getByTestId('connection-exclusions');
 await exclusions.getByText('Add exclusion',{exact:true}).click();
 await exclusions.getByRole('searchbox').fill('1Lz+1Lo');
 await exclusions.getByRole('button',{name:'Exclude connection 1Lz+1Lo',exact:true}).click();
 await openPicker(page);
 for(const code of ['1Lz','1Lo'])await expect(page.getByTestId('add-'+code)).toBeVisible();
 await page.getByTestId('element-query').fill('1Lz+1Lo+1Lo');
 await entry.getByRole('button',{name:'Add connection 1Lz+1Lo+1Lo',exact:true}).click();
 await expect(page.getByTestId('program-entry').locator('code')).toHaveText(['1Lz+1Lo','1Lz+1Lo+1Lo']);
});
