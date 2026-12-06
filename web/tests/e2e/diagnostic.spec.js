import {test,expect} from '@playwright/test';
const bank={schemaVersion:1,mode:'release',version:'test',items:Array.from({length:200},(_,i)=>({id:'q'+i,wordId:'w'+i,stage:Math.floor(i/40)+1,area:'a'+i%4,type:'t'+i%3,prompt:'테스트 문항 '+i,options:['정답','오답 하나','오답 둘','오답 셋'],answer:0}))};
test('grade selection, adaptive question flow and result',async({page})=>{
 await page.route('**/diagnostic/bank.json',r=>r.fulfill({json:bank}));
 await page.goto('/');await page.locator('#openDiagnostic').click();
 await expect(page.locator('#diagnosticStart')).toBeDisabled();
 await page.getByRole('button',{name:'중학교',exact:true}).click();
 await expect(page.locator('#diagnosticStart')).toBeDisabled();
 await page.getByRole('button',{name:'2학년',exact:true}).click();await page.locator('#diagnosticStart').click();
 for(let i=0;i<25;i++){await expect(page.locator('.diagnostic-prompt')).toBeVisible();await page.getByRole('button',{name:'정답',exact:true}).click();await page.getByRole('button',{name:'다음',exact:true}).click();}
 await expect(page.locator('.diagnostic-result')).toHaveText('5단계');
});
test('unpublished bank never emits a placement result',async({page})=>{
 await page.route('**/diagnostic/bank.json',r=>r.fulfill({status:404}));
 await page.goto('/');await page.locator('#openDiagnostic').click();await page.getByRole('button',{name:'고등학교',exact:true}).click();await page.getByRole('button',{name:'1학년',exact:true}).click();await page.locator('#diagnosticStart').click();await expect(page.getByText('진단 문항을 준비하고 있어요.')).toBeVisible();
});
