import type {Page} from '@playwright/test';
import {checkTarget,checkText} from './control-bounds';
import {add,navigate,openPlanner,saveVersion} from './picker';
import {expect,test} from './search-fixture';

// The header must not move or change its controls between the views of one tool.
async function header(page:Page){
 return page.locator('header').evaluate(bar=>{
  const box=(el:Element)=>{const {x,y,width,height}=el.getBoundingClientRect();return [x,y,width,height].map(Math.round);};
  return {bar:box(bar),home:box(bar.querySelector('.home')!),language:box(bar.querySelector('select')!)};
 });
}
const sizes=[[320,568],[390,844],[844,390],[1280,900]] as const;

for(const [width,height] of sizes){
 test(`all planner views have one header and one return action at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height});
  await openPlanner(page);
  await page.getByLabel('Language').selectOption('en');
  for(const code of ['1Lz','SSp1','ChSq1'])await add(page,code);
  await saveVersion(page,'Winter');
  const starts:string[]=[];
  page.on('request',request=>{
   if(request.method()==='POST'&&new URL(request.url()).pathname==='/api/v1/searches')starts.push(request.url());
  });
  await navigate(page,'program');
  await page.evaluate(()=>window.scrollTo(0,0));
  const expected=await header(page);
  const navigation=Math.round((await page.locator('.panel-navigation').boundingBox())!.height);
  const home=page.getByTestId('home');
  async function check(nested:boolean,category:boolean){
   await page.evaluate(()=>window.scrollTo(0,0));
   const actual=await header(page);
   expect(actual).toEqual(expected);
   await expect(home).toHaveAccessibleName('Program planner · Start page');
   await checkTarget(home);
   await checkText(home);
   // A label on two lines would make the navigation higher in one view only.
   expect(Math.round((await page.locator('.panel-navigation').boundingBox())!.height)).toBe(navigation);
   await expect(page.getByTestId('category')).toHaveCount(category?1:0);
   await expect(page.locator('.return:visible')).toHaveCount(nested?1:0);
  }
  await check(false,true);
  for(const panel of ['ability','exclusions','library'])
   {await navigate(page,panel);await check(false,true);}
  await page.getByTestId('library-program').locator('summary').click();
  const versions=page.getByTestId('library-versions');
  await versions.click();
  await check(true,false);
  await page.getByRole('button',{name:'Back to library',exact:true}).click();
  await expect(versions).toBeFocused();

  await navigate(page,'training');
  await check(true,false);
  await expect(page.locator('#area-training')).toContainText('Adult Bronze');
  await page.getByRole('button',{name:'Back to program',exact:true}).click();
  await expect(page.getByTestId('program-menu')).toBeFocused();
  await expect(page.getByTestId('program-entry').locator('code')).toHaveText(['1Lz','SSp1','ChSq1']);

  await page.getByRole('button',{name:'Go to suggestions',exact:true}).click();
  await expect(page.locator('#suggestions')).toBeFocused();
  await check(false,true);
  const rules=page.getByRole('button',{name:/^Rules and sources/});
  await rules.click();
  await check(true,true);
  await page.getByRole('button',{name:'Back to search settings',exact:true}).click();
  await expect(rules).toBeFocused();
  expect(starts).toEqual([]);
  await page.getByRole('button',{name:'Calculate suggestions',exact:true}).click();
  const list=page.locator('.planning-search>.result-browser').getByRole('checkbox');
  await expect(page.getByText('All highest-value variants found.',{exact:true})).toBeVisible({timeout:20000});
  expect(starts).toHaveLength(1);
  await check(true,true);
  await list.nth(0).check();
  await list.nth(1).check();
  await page.getByTestId('open-comparison').click();
  await check(true,true);
  await page.getByRole('button',{name:'Back to results',exact:true}).click();
  await expect(page.getByTestId('open-comparison')).toBeFocused();
  await page.getByRole('button',{name:'Back to search settings',exact:true}).click();
  await expect(page.getByTestId('calculate')).toBeFocused();
  expect(starts).toHaveLength(1);
 });

 test(`practice keeps one header from the settings to the tracing at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height});
  await page.goto('/');
  await page.getByLabel('Language').selectOption('en');
  await page.locator('#open-steps').click();
  const expected=await header(page);
  const title=page.getByRole('heading',{level:1,name:'Step generator'});
  const help=page.getByRole('button',{name:'Help',exact:true});
  async function check(){
   expect(await header(page)).toEqual(expected);
   await expect(page.getByTestId('practice-home')).toHaveAccessibleName('Start page');
   await expect(title).toBeVisible();
   await expect(help).toHaveCount(1);
   await checkTarget(help);
  }
  await check();
  await page.getByRole('button',{name:'Generate pattern',exact:true}).click();
  await expect(page.getByRole('button',{name:'Next pattern',exact:true})).toBeFocused();
  await check();
  if(width>=1100){
   const panel=(await page.locator('#area-steps').boundingBox())!;
   const action=(await page.getByRole('button',{name:'Next pattern',exact:true}).boundingBox())!;
   expect(action.y+action.height).toBeLessThanOrEqual(panel.y+panel.height);
  }
  await help.click();
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await expect(help).toBeFocused();
  if(width<1100){
   await page.getByRole('button',{name:'Tracing only',exact:true}).click();
   await check();
  }
  await page.getByLabel('Language').selectOption('de');
  await page.getByTestId('practice-home').click();
  await expect(page.locator('#open-steps')).toBeFocused();
  await expect(page.getByLabel('Language')).toHaveValue('de');
  // Practice stores only the display language. It has no access to programs or training notes.
  expect(await page.evaluate(()=>Object.keys(localStorage))).toEqual(['skating-c2-language']);
 });
}

test('Go to suggestions has the same meaning in each language',async({page})=>{
 await openPlanner(page);
 for(const [locale,open,start] of [
  ['de','Zu den Vorschlägen','Vorschläge berechnen'],['ru','К вариантам','Рассчитать варианты'],['en','Go to suggestions','Calculate suggestions']
 ] as const){
  await page.getByLabel('Language').selectOption(locale);
  await page.getByRole('button',{name:open,exact:true}).click();
  await expect(page.getByRole('button',{name:start,exact:true})).toBeVisible();
  await page.goBack();
  await expect(page.getByTestId('complete-program')).toBeFocused();
 }
});

test('return actions keep their destination after a visit to the start page',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await add(page,'1Lz');
 await saveVersion(page,'Winter');
 async function visitStartPage(){
  await page.getByTestId('home').click();
  await expect(page.locator('#open-planner')).toBeFocused();
  await page.locator('#open-planner').click();
 }
 const action=(name:string)=>page.getByRole('button',{name,exact:true});
 await page.getByTestId('library-program').locator('summary').click();
 await page.getByTestId('library-versions').click();
 await visitStartPage();
 await expect(page.getByTestId('library-version')).toBeVisible();
 await action('Back to library').click();
 await expect(page.getByTestId('library-new')).toBeVisible();
 // Leave with the browser Back button. The planner opens the library, not the versions from the earlier visit.
 await page.goBack();
 await page.locator('#open-planner').click();
 await expect(page.getByTestId('library-new')).toBeVisible();
 await page.getByTestId('library-versions').click();
 await action('Back to library').click();
 await expect(page.getByTestId('library-versions')).toBeFocused();

 await navigate(page,'suggestions');
 await page.getByRole('button',{name:/^Rules and sources/}).click();
 await visitStartPage();
 await action('Back to search settings').click();
 await expect(page.getByTestId('calculate')).toBeVisible();

 await page.getByTestId('calculate').click();
 const boxes=page.locator('.planning-search>.result-browser').getByRole('checkbox');
 await expect(page.getByText('All highest-value variants found.',{exact:true})).toBeVisible({timeout:20000});
 await visitStartPage();
 await boxes.nth(0).check();
 await boxes.nth(1).check();
 await page.getByTestId('open-comparison').click();
 await visitStartPage();
 await action('Back to results').click();
 await expect(boxes.first()).toBeVisible();
 await expect(page.getByTestId('open-comparison')).toBeVisible();
 await action('Back to search settings').click();
 await expect(page.getByTestId('calculate')).toBeVisible();

 await navigate(page,'training');
 await visitStartPage();
 await action('Back to program').click();
 await expect(page.getByTestId('program-entry')).toHaveCount(1);
});
