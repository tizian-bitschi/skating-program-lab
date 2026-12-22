import {expect,test,type Locator,type Page} from '@playwright/test';
import {selectCategory} from './category';
import {checkText} from './control-bounds';
import {add,navigate,openPicker,openPlanner,saveVersion,setEnabled,setMaximum} from './picker';
import {editorText} from '../src/manual-text';

const check=(page:Page)=>page.getByTestId('assessment').getByRole('status');
// WCAG 2.2 contrast between the text and its background.
async function contrast(area:Locator){
 return area.evaluate(el=>{
  const luminance=(color:string)=>{
   const [r,g,b]=color.match(/[\d.]+/g)!.slice(0,3).map(Number).map(v=>v/255)
    .map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
   return 0.2126*r!+0.7152*g!+0.0722*b!;
  };
  const style=getComputedStyle(el);
  const [dark,light]=[luminance(style.color),luminance(style.backgroundColor)].sort((a,b)=>a-b);
  return (light!+0.05)/(dark!+0.05);
 });
}
async function look(area:Locator){
 return {
  color:await area.evaluate(el=>getComputedStyle(el).backgroundColor),
  symbol:await area.locator('.check-state path').getAttribute('d')
 };
}

test('compliant, incomplete and noncompliant programs have different text, symbols and colors in each view',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('de');
 const views:{color:string;symbol:string|null}[]=[];
 async function inspect(label:string,total:string){
  await expect(check(page)).toContainText(label);
  await expect(check(page)).toContainText(total);
  const editor=await look(check(page));
  views.push(editor);
  expect(await contrast(check(page))).toBeGreaterThanOrEqual(4.5);
  for(const locale of ['en','ru','de'] as const){
   await page.getByLabel('Language').selectOption(locale);
   await expect(check(page)).toContainText(editorText[locale][await check(page).getAttribute('data-check') as 'compliant']);
   for(const [width,height] of [[320,568],[390,844],[844,390],[1280,900]] as const){
    await page.setViewportSize({width,height});
    await check(page).evaluate(el=>el.scrollIntoView({block:'center'}));
    await checkText(check(page));
    // One call reads all positions from the same layout.
    const {edge,offset}=await check(page).evaluate(el=>{
     const area=el.getBoundingClientRect(),icon=el.querySelector('svg')!.getBoundingClientRect();
     const text=el.querySelector('.check-state>span')!.getBoundingClientRect();
     return {edge:area.right-text.right,offset:Math.abs(icon.top+icon.height/2-text.top-text.height/2)};
    });
    expect(edge).toBeGreaterThanOrEqual(15);
    expect(offset).toBeLessThan(3);
   }
  }
  await navigate(page,'library');
  const row=page.getByRole('button').and(page.locator('[aria-current=true]')).locator('[data-check]');
  await expect(row).toContainText(label);
  expect(await look(row)).toEqual(editor);
  await navigate(page,'training');
  const sheet=page.locator('#area-training [data-check]');
  await expect(sheet).toContainText(label);
  expect(await look(sheet)).toEqual(editor);
  await navigate(page,'program');
 }
 // Communication 2786. 0.60 + 1.60 + 3.50 = 5.70.
 for(const code of ['1Lz','SSp1','ChSq1'])await add(page,code);
 await inspect('Regelkonform','5,70');
 await page.getByTestId('undo').click();
 await page.getByTestId('undo').click();
 // Silver requires a spin in one position without a flying entry.
 await selectCategory(page,'Adult Silber');
 await inspect('Unvollständig','0,60');
 await page.getByTestId('undo').click();
 await page.getByTestId('undo').click();
 // Bronze credits two occurrences of a jump.
 for(let n=0;n<3;n++)await add(page,'1T');
 await inspect('Regelverstoß','0,80');
 expect(new Set(views.map(view=>view.color)).size).toBe(3);
 expect(new Set(views.map(view=>view.symbol)).size).toBe(3);
 // A violation has priority over the missing Silver spin.
 await selectCategory(page,'Adult Silber');
 await expect(check(page)).toContainText('Regelverstoß');
 await expect(page.getByTestId('assessment')).toContainText('Ergänze eine Pirouette in einer Position ohne Einsprung.');
});

test('a personal conflict keeps the compliant result and names its cause in each language',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 for(const code of ['1Lz','SSp1','ChSq1'])await add(page,code);
 await saveVersion(page,'Winter');
 await setEnabled(page,'Lz',false);
 await navigate(page,'program');
 const row=page.getByTestId('program-entry').first();
 for(const [locale,label,cause,total] of [
  ['de','Regelkonform','In „Können“ ausgeschaltet · Lutz','5,70'],
  ['ru','Построение соответствует правилам категории','Выключено в разделе «Навыки» · Лутц','5,70'],
  ['en','Construction complies','Off in “Ability” · Lutz','5.70']
 ] as const){
  await page.getByLabel('Language').selectOption(locale);
  await expect(check(page)).toContainText(label);
  await expect(check(page)).toContainText(total);
  await expect(check(page)).toHaveAttribute('data-check','compliant');
  await expect(check(page)).not.toContainText(cause);
  await expect(page.getByTestId('assessment').locator('.personal')).toContainText(cause);
  await expect(row).toContainText(cause);
 }
 await expect(page.getByTestId('program-entry').locator('code')).toHaveText(['1Lz','SSp1','ChSq1']);
 await navigate(page,'library');
 const saved=page.getByTestId('library-open');
 await expect(saved.locator('[data-check=compliant]')).not.toContainText('Personal conflicts');
 await expect(saved).toContainText('Personal conflicts: 1');
});

test('a maximum and an exact exclusion give their own cause',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await add(page,'SSp1');
 await openPicker(page);
 await page.getByTestId('element-query').fill('1Lz+1T');
 await page.getByRole('button',{name:'Add connection 1Lz+1T',exact:true}).click();
 await page.getByTestId('close-element-picker').click();
 await setMaximum(page,'SSp',0);
 await navigate(page,'exclusions');
 const exclusions=page.getByTestId('connection-exclusions');
 await exclusions.getByText('Add exclusion',{exact:true}).click();
 await exclusions.getByRole('searchbox').fill('1Lz+1T');
 await exclusions.getByRole('button',{name:'Exclude connection 1Lz+1T',exact:true}).click();
 await navigate(page,'program');
 const rows=page.getByTestId('program-entry');
 for(const [locale,maximum,exclusion] of [
  ['de','Überschreitet dein Maximum · Sitzpirouette','Diese Sprungkombination oder Sprungsequenz ist ausgeschlossen'],
  ['ru','Превышает ваш максимум · Волчок','Этот каскад или комбинация исключены'],
  ['en','Exceeds your maximum · Sit spin','This whole connection is excluded']
 ]){
  await page.getByLabel('Language').selectOption(locale);
  await expect(rows.first()).toContainText(maximum);
  await expect(rows.last()).toContainText(exclusion);
 }
 await expect(check(page)).toHaveAttribute('data-check','compliant');
});

test('the same extra jump has one name in the editor and the search settings',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 for(let n=0;n<3;n++)await add(page,'1T');
 for(const [locale,name] of [['de','Überzähliger Sprung · 3 · 1T'],['ru','Лишний прыжок · 3 · 1T'],['en','Extra jump · 3 · 1T']] as const){
  await page.getByLabel('Language').selectOption(locale);
  await navigate(page,'program');
  await expect(page.getByTestId('assessment').getByText(name)).toBeVisible();
  await navigate(page,'suggestions');
  await expect(page.locator('.requirements li').last()).toContainText(name);
 }
});

test('a called Waltz has the code 1A in both repetition findings',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await selectCategory(page,'Adult Silver');
 // The announcement calls W as a downgraded 1A. It is the third occurrence.
 for(const code of ['1A','1A','W'])await add(page,code);
 await expect(page.getByTestId('assessment').getByText('Extra jump · 3 · 1A')).toBeVisible();
 await navigate(page,'suggestions');
 await expect(page.locator('.requirements li').last()).toContainText('Extra jump · 3 · 1A');
});

test('pending and failed checks stay neutral and a late reply cannot replace the current result',async({page})=>{
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 for(const code of ['1Lz','SSp1','ChSq1'])await add(page,code);
 await expect(check(page)).toHaveAttribute('data-check','compliant');
 let release!:()=>void,replied!:()=>void;
 const gate=new Promise<void>(resolve=>{release=resolve;});
 const late=new Promise<void>(resolve=>{replied=resolve;});
 let requests=0;
 await page.route('**/api/v1/program-assessments',async route=>{
  requests++;
  if(requests===1){
   const response=await route.fetch();
   await gate;
   await route.fulfill({response});
   replied();
  }else if(requests===2)await route.fulfill({status:500,json:{code:'worker_failure'}});
  else await route.continue();
 });
 await page.getByTestId('undo').click();
 await expect(check(page)).toHaveAttribute('data-check','checking');
 await expect(check(page).locator('.check-state svg')).toHaveCount(0);
 await expect.poll(()=>requests).toBe(1);
 await page.getByTestId('undo').click();
 await expect(check(page)).toHaveAttribute('data-check','failed');
 await expect(check(page)).toContainText('Assessment unavailable');
 release();
 await late;
 await page.evaluate(()=>new Promise(requestAnimationFrame));
 await expect(check(page)).toHaveAttribute('data-check','failed');
 await check(page).getByRole('button',{name:'Try again'}).click();
 await expect(check(page)).toHaveAttribute('data-check','compliant');
 await expect(check(page)).toContainText('0.60');
});
