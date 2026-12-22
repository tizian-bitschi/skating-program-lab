import {expect,test,type Locator,type Page} from '@playwright/test';
import {libraryKey} from '../src/library';
import {adoptFirst,enterWinter,navigate,saveVersion} from './picker';

test.use({hasTouch:true,viewport:{width:390,height:844}});
const toast=(page:Page)=>page.locator('.app-toast');
const entries=(page:Page)=>page.getByTestId('program-entry').locator('.entry-line code');
/** Positions of all visible controls outside the message. */
const positions=(page:Page)=>page.evaluate(()=>[...document.querySelectorAll('button,select,input,summary')]
 .filter(el=>!el.closest('.app-toast')&&el.getClientRects().length)
 .map(el=>{const box=el.getBoundingClientRect();return [el.textContent,box.x,box.y,box.width,box.height];}));
const openers:[string,(page:Page)=>Promise<void>][]=[
 ['Program menu',page=>page.getByTestId('program-menu').tap()],
 ['Category',page=>page.getByTestId('category').tap()],
 ['Adult Bronze · 2026/27',async page=>{await page.getByTestId('program-menu').tap();await page.getByTestId('menu-rules').tap();}],
 ['Rename',async page=>{await page.getByTestId('program-menu').tap();await page.getByRole('button',{name:'Rename',exact:true}).tap();}]
];
for(const [width,height] of [[320,568],[390,844]] as const){
 for(const [name,open] of openers){
  test(`${name} opens at the bottom edge and closes in three ways at ${width}px`,async({page},info)=>{
   await page.setViewportSize({width,height});
   await enterWinter(page);
   const library=()=>page.evaluate(key=>localStorage.getItem(key),libraryKey);
   const before=await library(),dialog=page.getByRole('dialog',{name,exact:true});
   const dismiss:((sheet:Locator)=>Promise<unknown>)[]=[
    sheet=>sheet.getByRole('button',{name:'Close',exact:true}).tap(),
    ()=>page.touchscreen.tap(width/2,10),
    ()=>page.goBack()
   ];
   for(const close of dismiss){
    await open(page);
    await expect(dialog).toBeVisible();
    const box=(await dialog.boundingBox())!;
    expect(box.x).toBe(0);
    expect(box.width).toBe(width);
    expect(Math.round(box.y+box.height)).toBe(height);
    // The page above the dialog must leave space for a tap.
    expect(box.y).toBeGreaterThanOrEqual(44);
    await page.screenshot({path:info.outputPath('sheet.png')});
    await close(dialog);
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId('panel-program')).toHaveAttribute('aria-current','page');
   }
   await expect(entries(page)).toHaveText(['1Lz','SSp1','ChSq1']);
   expect(await library()).toBe(before);
  });
 }
}

test('a text selection that ends outside does not close the name dialog',async({page})=>{
 await enterWinter(page);
 await openers[3]![1](page);
 const dialog=page.getByRole('dialog',{name:'Rename'}),field=(await dialog.getByRole('textbox').boundingBox())!;
 await page.mouse.move(field.x+20,field.y+20);
 await page.mouse.down();
 await page.mouse.move(200,20);
 await page.mouse.up();
 await expect(dialog).toBeVisible();
});

test('the program menu changes the category and opens the versions',async({page})=>{
 await enterWinter(page);
 const menu=page.getByTestId('program-menu');
 await menu.tap();
 await expect(page.getByTestId('menu-versions')).toHaveCount(0);
 await page.getByTestId('menu-category').tap();
 await page.keyboard.press('Escape');
 await expect(menu).toBeFocused();
 await saveVersion(page);
 await navigate(page,'program');
 await menu.tap();
 await page.getByTestId('menu-versions').tap();
 await expect(page.locator('.library li')).toHaveCount(1);
 await page.goBack();
 await expect(page.getByTestId('library-new')).toBeVisible();
 await page.goBack();
 await expect(page.locator('#area-program')).toBeVisible();
});

test('a saved version shows a message that moves no control and disappears',async({page})=>{
 await enterWinter(page);
 await expect(page.getByTestId('assessment')).toContainText('5.70');
 await page.getByTestId('program-menu').tap();
 await page.getByTestId('save-version').tap();
 await expect(toast(page)).toHaveText('Version saved.');
 const during=await positions(page);
 await expect(toast(page)).toHaveCount(0);
 expect(await positions(page)).toEqual(during);
});

test('the adoption message disappears and the undo symbol still restores the program',async({page},info)=>{
 test.setTimeout(60000);
 await enterWinter(page);
 await adoptFirst(page);
 await expect(page.getByTestId('undo-adoption')).toBeVisible();
 await expect(page.getByTestId('assessment')).toContainText('Construction complies');
 await page.screenshot({path:info.outputPath('adopted.png')});
 const during=await positions(page);
 await expect(toast(page)).toHaveCount(0,{timeout:15000});
 expect(await positions(page)).toEqual(during);
 // The keyboard position stays in the program.
 await expect(page.locator('#area-program')).toBeFocused();
 await page.getByTestId('undo').tap();
 await expect(toast(page)).toHaveText('Previous program restored.');
 await expect(entries(page)).toHaveText(['1Lz','SSp1','ChSq1']);
});

test('the undo action stays while it has the keyboard focus',async({page})=>{
 test.setTimeout(60000);
 await enterWinter(page);
 await adoptFirst(page);
 await page.getByTestId('undo-adoption').focus();
 await page.waitForTimeout(11000);
 await page.keyboard.press('Enter');
 await expect(entries(page)).toHaveText(['1Lz','SSp1','ChSq1']);
});
