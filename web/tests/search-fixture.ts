import {expect, type Locator,type Page, test as base} from '@playwright/test';
export {expect,type Page} from '@playwright/test';
import {navigate,setEnabled} from './picker';

// Also release sessions whose creation response arrived after input invalidation.
export const test=base.extend<{searchCleanup:void}>({
 searchCleanup:[async({page},use)=>{
  const owners:Promise<{origin:string;id:string;accessToken:string}|undefined>[]=[];
  page.on('response',response=>{
   if(response.request().method()==='POST'&&new URL(response.url()).pathname==='/api/v1/searches'&&response.status()===202)
    owners.push(response.json().then(owner=>({origin:new URL(response.url()).origin,id:owner.id,accessToken:owner.accessToken})).catch(()=>undefined));
  });
  await use();
  for(const owner of await Promise.all(owners))if(owner)await page.request.delete(`${owner.origin}/api/v1/searches/${owner.id}`,{headers:{Authorization:`Bearer ${owner.accessToken}`}});
 },{auto:true}]
});

export const searchScreens=[[320,740],[360,800],[390,844],[1280,940]] as const;

export async function checkSearchBounds(element:Locator,width:number,height:number){
 await element.evaluate(el=>el.scrollIntoView({block:'center'}));
 const box=(await element.boundingBox())!;
 expect(box.x).toBeGreaterThanOrEqual(0);
 expect(box.x+box.width).toBeLessThanOrEqual(width);
 expect(box.y+box.height).toBeLessThanOrEqual(height-64);
 expect(await element.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
 return box;
}

export async function excludeFromSettings(page:Page,code:string){
 const manager=page.getByTestId('connection-exclusions');
 await manager.getByText('Add exclusion',{exact:true}).click();
 for(const part of code.split('+').filter(part=>part!=='SEQ')){
  await manager.getByRole('button',{name:'Next part: '+part,exact:true}).click();
 }
 await manager.getByRole('button',{name:'Exclude connection '+code,exact:true}).click();
}

export const cards=(page:Page)=>page.locator('.planning-search>.result-browser');
export function exclusionAction(page:Page,code:string){
 const type=code.endsWith('SEQ')?'sequence':'combination';
 return cards(page).getByText('Exclude '+type+' '+code,{exact:true});
}
export async function findConnection(page:Page,code:string){
 const list=cards(page);
 const number=list.getByRole('spinbutton');
 if(await number.count()){
  await number.fill('1');
  await number.press('Enter');
 }
 const action=exclusionAction(page,code).first();
 while(!await action.count()){
  const next=list.getByRole('button',{name:'Next programs',exact:true});
  await expect(next).toBeEnabled();
  await next.click();
 }
 const detail=action.locator('xpath=ancestor::details');
 if(await detail.getAttribute('open')===null)await detail.locator('summary').click();
 return action;
}

export async function filterBronzeWithoutLutz(page:Page,code:string){
 await setEnabled(page,'Lz',false);
 await navigate(page,'suggestions');
 await page.getByTestId('calculate').click();
 await page.getByTestId('result-filter').fill(code);
}

// Adult announcement, 16 July 2026 and Communication 2786. Four jump slots,
// one pair ending in Lo or T. Two F and two Lo (4 × 0.50) plus S or T
// (0.40) reach the upper bound. See the enumeration in guide/suggestions.md.
export const bronzeLayouts=[
 '1F+1Lo 1F 1Lo 1S','1F+1Lo 1F 1Lo 1T',
 '1Lo+1Lo 1F 1F 1S','1Lo+1Lo 1F 1F 1T',
 '1S+1Lo 1F 1F 1Lo','1T+1Lo 1F 1F 1Lo',
 '1F+1T 1F 1Lo 1Lo','1Lo+1T 1Lo 1F 1F'
];
