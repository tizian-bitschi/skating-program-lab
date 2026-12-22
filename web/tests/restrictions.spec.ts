import {selectCategory} from './category';
import {openPlanner} from './picker';
import {test,expect} from '@playwright/test';
import {navigate,openPicker,setEnabled,setMaximum} from './picker';
import {searchScreens,checkSearchBounds} from './search-fixture';
import {checkTarget,checkText} from './control-bounds';

test.use({hasTouch:true});
test('each search setting opens its control and Back restores the caller',async({page})=>{
 await openPlanner(page);
 await navigate(page,'suggestions');
 const area=page.locator('#area-suggestions');

 for(const [locale,category,ability,rotation,exclusions,required] of [
  ['en','Rules and sources','Ability All permitted elements','Combinations and sequences · same direction','Exclusions 0','Keep for suggestions 0'],
  ['de','Regeln und Quellen','Können Alle erlaubten Elemente','Kombis und Sequenzen · gleiche Drehrichtung','Ausschlüsse 0','Für Vorschläge behalten 0'],
  ['ru','Правила и источники','Навыки Максимум категории','Каскады и комбинации · одно направление','Исключения 0','Оставить в вариантах 0']
 ]){
  await page.getByLabel('Language').selectOption(locale);
  await expect(area.getByRole('button',{name:required})).toHaveCount(0);
  for(const [width,height] of [[320,568],[844,390],...searchScreens] as const){
   await page.setViewportSize({width,height});
   for(const [name,target] of [[category,'#area-sources h1'],[ability,'.group-selector [aria-pressed=true]'],[rotation,'.rotation-preference input'],[exclusions,'#area-exclusions summary']]){
    const button=area.getByRole('button',{name});
    await expect(button).toBeVisible();
    await checkSearchBounds(button,width,height);
    await checkTarget(button);
    await checkText(button);
    if(width===390||width===320)await button.tap();
    else await button.press('Enter');
    await expect(page.locator(target).first()).toBeFocused();
    await page.goBack();
    await expect(button).toBeFocused();
   }
  }
 }
});

// Adult announcement pp. 8–11 and Sports Rules 612 pp. 70–72, see docs/rules.
test('six category summaries give the season and the jump, spin and sequence requirements',async({page},info)=>{
 await page.setViewportSize({width:1280,height:1024});
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 const rules=page.getByRole('dialog');
 const change=page.getByTestId('category');
 await change.click();
 await expect(page.getByRole('dialog',{name:'Category'})).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(change).toBeFocused();
 const senior=['6 jump elements','Required: Axel','separate flying spin','Required: StSq and ChSq1'];
 for(const [category,...facts] of [
  ['Adult Bronze','4 jump elements','except Axel','2 one-position spins','Optional: ChSq1'],
  ['Adult Silver','4 jump elements','including Axel','one-position spin','Optional: ChSq1'],
  ['Adult Gold','5 jump elements','2T, 2S, 2Lo','combination with change of foot','Optional: StSq through level 2'],
  ['Adult Masters','5 jump elements','Required: Axel','flying spin without change of foot','Optional: StSq through level 4'],
  ['Senior Women',...senior],['Senior Men',...senior]
 ]){
  await change.click();
  await rules.getByRole('button',{name:'Rules · '+category}).click();
  await expect(rules.getByRole('heading',{level:1})).toContainText(category+' · 2026/27');
  for(const fact of facts)await expect(rules).toContainText(fact);
  if(category==='Adult Bronze')await page.screenshot({path:info.outputPath('sources.png'),fullPage:true});
  await rules.getByRole('button',{name:'Back'}).click();
  await rules.getByRole('button',{name:'Close'}).click();
 }
});

// Adult Gold permits 2T and both solo components of 1Lz+1Lo.
// A ceiling of one rotation removes only 2T. Exclusions match whole codes.
test('named limits and exact exclusions preserve required connections and undo',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 const starts:string[]=[];
 page.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/searches'))starts.push(r.url())});
 await openPlanner(page);
 await page.getByLabel('Language').selectOption('en');
 await selectCategory(page,'Adult Gold');
 await setMaximum(page,'T',1);
 await navigate(page,'exclusions');
 const exclude=page.getByTestId('connection-exclusions');
 await exclude.getByText('Add exclusion',{exact:true}).click();
 for(const code of ['1Lz','1Lo'])await exclude.getByRole('button',{name:'Next part: '+code,exact:true}).click();
 await exclude.getByRole('button',{name:'Exclude connection 1Lz+1Lo',exact:true}).click();
 await openPicker(page);
 for(const code of ['1Lz','1Lo'])await expect(page.getByTestId('add-'+code)).toBeVisible();
 const builder=page.getByTestId('program-connection-builder');
 await builder.locator('summary').click();
 for(const code of ['1F','1Lo'])await builder.getByRole('button',{name:'Next part: '+code,exact:true}).click();
 await builder.getByRole('button',{name:'Add connection 1F+1Lo',exact:true}).click();
 await page.getByTestId('close-element-picker').click();
 await navigate(page,'suggestions');
 const area=page.locator('#area-suggestions');
 const ceiling=area.getByRole('button',{name:'Toe loop Maximum: Single'});
 await expect(ceiling).toBeVisible();
 await expect(area.getByRole('checkbox',{name:/1F\+1Lo/})).toBeChecked();
 const pair=area.getByRole('button',{name:/1Lz\+1Lo.*Lutz \+ Loop/});
 await expect(pair).toBeVisible();
 await expect(page.getByTestId('calculate')).toBeEnabled();
 await expect(area.getByRole('listitem')).toContainText('Flip');
 await page.screenshot({path:info.outputPath('restrictions.png')});
 // docs/rule-sources.md gives the original Adult announcement. Keep this check offline.
 const announcement='https://isu-d8g8b4b7ece7aphs.a03.azurefd.net/isudamcontainer/CMS/Fansite/Figure-Skating/2026-2027/Events/Adult-Skating/Documents/IAFSC-Technical-Announcement---2026-27--1--1786956273-6936.pdf';
 await page.context().route('https://**',route=>route.fulfill({contentType:'text/html',body:'Offline reference'}));
 await area.getByRole('button',{name:/Rules and sources/}).tap();
 await page.locator('#area-sources .sources summary').tap();
 const original=page.getByRole('link',{name:/Open original source: International Adult/}).first();
 await expect(original).toHaveAttribute('href',announcement);
 const requested=page.context().waitForEvent('request',request=>request.isNavigationRequest()&&request.url()===announcement);
 const opened=page.waitForEvent('popup');
 await original.click();
 const documentPage=await opened;
 expect((await requested).url()).toBe(announcement);
 await expect(documentPage).toHaveURL(announcement);
 await documentPage.close();
 await page.goBack();
 await expect(area.getByRole('checkbox',{name:/1F\+1Lo/})).toBeChecked();
 await pair.tap();
 await expect(exclude.getByRole('button',{name:'Restore connection 1Lz+1Lo',exact:true}).first()).toBeFocused();
 await page.goBack();
 await expect(pair).toBeFocused();
 await ceiling.press('Enter');
 await expect(page.getByTestId('fader-T')).toBeFocused();
 await page.getByTestId('fader-F').press('Home');
 await expect(page.getByTestId('program-entry').filter({hasText:'1F+1Lo'})).toContainText('Conflicts with your limits');
 await page.getByTestId('undo-ability').click();
 await page.goBack();
 await expect(ceiling).toBeFocused();
 await expect(area.getByRole('checkbox',{name:/1F\+1Lo/})).toBeChecked();
 await pair.evaluate(button=>button.scrollIntoView({block:'center'}));
 await checkTarget(pair);
 await pair.tap();
 await expect(exclude.getByRole('button',{name:'Restore connection 1Lz+1Lo',exact:true}).first()).toBeFocused();
 await exclude.locator('[data-restore]').click();
 await page.goBack();
 await expect(area.getByRole('button',{name:'Exclusions 0'})).toBeFocused();
 await ceiling.tap();
 await page.getByTestId('fader-T').press('End');
 await page.goBack();
 await expect(area.getByRole('button',{name:'Ability All permitted elements'})).toBeFocused();
 await setMaximum(page,'T',1);
 for(const id of ['Lz','S','A'])await setEnabled(page,id,false);
 await page.getByLabel('Language').selectOption('de');
 await navigate(page,'suggestions');
 await area.getByText('Meine Grenzen: 4',{exact:true}).click();
 for(const name of ['Toeloop Maximum: 1-fach','Lutz aus','Salchow aus','Axel aus'])await expect(area.getByRole('button',{name})).toBeVisible();
 expect(starts).toEqual([]);
});
