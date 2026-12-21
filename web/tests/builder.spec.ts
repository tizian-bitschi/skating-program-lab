import {expect, test} from '@playwright/test';
import {openPlanner} from './picker';

test('Gold corrections preserve the prefix and leave the program intact until replacement', async ({page},info) => {
  await page.setViewportSize({width:390,height:844});
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  await page.getByLabel('Category').selectOption({label:'Adult Gold'});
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
    await page.getByLabel('Category').selectOption({label:'Adult Gold'});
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
