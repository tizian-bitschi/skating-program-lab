import {expect,type Locator} from '@playwright/test';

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
