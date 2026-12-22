import {expect,type Locator,type Page} from '@playwright/test';

export async function checkTarget(button:Locator){
 const bounds=await button.boundingBox();
 expect(bounds!.width).toBeGreaterThanOrEqual(44);
 expect(bounds!.height).toBeGreaterThanOrEqual(44);
 await expect(button).toBeInViewport({ratio:1});
}

export async function checkText(container:Locator){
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

/** The longest given text must fit in the visible part of the list control. */
export async function checkSelectText(select:Locator,texts:string[]){
 const missing=await select.evaluate((el:HTMLSelectElement,texts)=>{
  const style=getComputedStyle(el),canvas=document.createElement('canvas').getContext('2d')!;
  canvas.font=style.font;
  const width=Math.max(...texts.map(text=>canvas.measureText(text).width));
  return width-(el.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight));
 },texts);
 expect(missing).toBeLessThanOrEqual(0);
}

export async function checkSitSpinChoices(choice:(code:string)=>Locator,checkAction:(level:Locator,code:string)=>Promise<void>){
 for(const code of ['SSpB','SSp1','CSSpB','CSSp1']){
  const level=choice(code);
  await level.evaluate(el=>el.scrollIntoView({block:'center'}));
  await checkAction(level,code);
  await checkText(level);
  await checkTarget(level);
 }
}

export async function useWideText(page:Page){
 await page.addStyleTag({content:'body * {font-family: Verdana, sans-serif !important; letter-spacing: .04em !important}'});
}

export async function tapUncovered(button:Locator){
 await expect(button).toBeVisible();
 await checkTarget(button);
 await checkText(button);
 const uncovered=await button.evaluate(el=>{
  const {left,right,top,bottom}=el.getBoundingClientRect();
  return [left+5,(left+right)/2,right-5].every(x=>
   [top+5,(top+bottom)/2,bottom-5].every(y=>el.contains(document.elementFromPoint(x,y))));
 });
 expect(uncovered).toBe(true);
 await button.tap();
}
