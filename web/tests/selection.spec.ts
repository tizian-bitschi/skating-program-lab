import {test,expect} from './search-fixture';
import {openPlanner,navigate,setEnabled} from './picker';

test.use({hasTouch:true,viewport:{width:390,height:844}});

test('selection leaves the last suggestion accessible above navigation',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 const list=page.locator('.planning-search>.result-browser');
 const boxes=list.getByRole('checkbox');
 const compare=page.getByTestId('open-comparison');
 const capture=(name:string)=>page.screenshot({path:test.info().outputPath(name+'.png')});
 await expect(boxes).toHaveCount(8,{timeout:20000});
 await capture('none');
 await expect(compare).toHaveCount(0);
 await expect(page.getByText('Select to compare',{exact:true})).toHaveCount(0);
 await boxes.first().press('Space');
 await expect(boxes.first()).toBeFocused();
 await expect(boxes.first()).toBeChecked();
 await expect(compare).toBeDisabled();
 await expect(compare).toHaveAccessibleName('Compare (1)');
 await capture('one');
 await boxes.last().tap();
 await expect(compare).toBeEnabled();
 const adopt=list.getByTestId('adopt-result').last();
 for(const [language,label] of [['de','Vergleichen'],['ru','Сравнить'],['en','Compare']]){
  await page.getByLabel('Language').selectOption(language);
  await expect(compare).toHaveAccessibleName(label+' (2)');
  for(const [width,height] of [[390,844],[320,568],[844,390],[1280,900]] as const){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
   await capture(language+'-'+width);
   const bar=(await compare.boundingBox())!,last=(await adopt.boundingBox())!;
   const nav=(await page.locator('.panel-navigation').boundingBox())!;
   await expect(compare).toBeInViewport({ratio:1});
   expect(bar.width).toBeGreaterThanOrEqual(44);
   expect(bar.height).toBeGreaterThanOrEqual(44);
   expect(bar.y+bar.height).toBeLessThanOrEqual(height);
   expect(last.y+last.height).toBeLessThanOrEqual(bar.y);
   if(width<1100)expect(bar.y+bar.height).toBeLessThanOrEqual(nav.y);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
   await expect(adopt).toBeInViewport({ratio:1});
   await adopt.click({trial:true});
  }
 }
 await page.setViewportSize({width:320,height:568});
 const last=list.getByTestId('result-details').last();
 await last.locator('summary').click();
 await last.getByRole('button',{name:'Make a copy · Suggestion 8'}).click();
 const dialog=page.getByRole('dialog',{name:'Make a copy'});
 await dialog.getByRole('textbox').fill('Summer');
 await dialog.getByRole('textbox').press('Enter');
 const notice=page.locator('.app-toast');
 await expect(notice).toBeVisible();
 await capture('saved');
 const toast=(await notice.boundingBox())!;
 expect(toast.y+toast.height).toBeLessThanOrEqual((await adopt.boundingBox())!.y);
 expect(toast.y+toast.height).toBeLessThanOrEqual((await compare.boundingBox())!.y);
});
