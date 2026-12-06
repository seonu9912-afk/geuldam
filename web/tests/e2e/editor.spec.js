import {test,expect} from '@playwright/test';
const config={enabled:true,url:'https://test-project.supabase.co',publishableKey:'sb_publishable_test'};
async function mockEditor(page,role){
 const proposals=[],updates=[];
 await page.route('**/editor-config.json',r=>r.fulfill({json:config}));
 await page.route('https://test-project.supabase.co/**',async route=>{
  const req=route.request(),url=new URL(req.url()),method=req.method();
  const headers={'access-control-allow-origin':'*','access-control-allow-headers':'apikey,authorization,content-type,prefer,accept','access-control-allow-methods':'GET,POST,PATCH,OPTIONS'};
  const reply=(json,status=200)=>route.fulfill({json,status,headers});
  if(method==='OPTIONS')return route.fulfill({status:204,headers});
  if(url.pathname==='/auth/v1/token')return reply({access_token:'test-token',expires_in:3600,user:{id:'test-user'}});
  if(url.pathname==='/auth/v1/logout')return route.fulfill({status:204,headers});
  if(url.pathname.endsWith('/eohwi_editors'))return reply([{role}]);
  if(url.pathname.endsWith('/eohwi_word_updates'))return reply(Number(url.searchParams.get('offset'))?[]:updates);
  if(url.pathname.endsWith('/eohwi_word_proposals')){
   if(method==='GET')return reply(Number(url.searchParams.get('offset'))?[]:proposals);
   if(method==='POST'){const body=req.postDataJSON(),p={...body,id:'p'+(proposals.length+1),status:'pending',submitted_at:'2026-12-06T00:00:00Z'};proposals.unshift(p);return reply([{id:p.id,status:p.status}],201);}
   if(method==='PATCH'){const p=proposals.find(p=>'eq.'+p.id===url.searchParams.get('id'));if(role!=='admin'||!p)return reply([],403);p.status=req.postDataJSON().status;if(p.status==='approved'){p.approved_revision=p.base_revision+1;updates.push({word_id:p.word_id,revision:p.approved_revision,content:p.content});}return reply([{id:p.id,status:p.status,approved_revision:p.approved_revision}]);}
  }
  return reply({},404);
 });
 return {proposals,updates};
}
for(const role of ['admin','editor']){
 test('manuscript '+role+' workflow',async({page})=>{
  const {proposals,updates}=await mockEditor(page,role);await page.goto('/');
  await page.locator('#dailyNav [data-nav="info"]').click();await page.getByRole('button',{name:'편집 계정 로그인'}).click();
  await page.getByLabel('이메일',{exact:true}).fill('test@example.invalid');await page.getByLabel('비밀번호',{exact:true}).fill('test-password');
  await page.getByRole('button',{name:'로그인',exact:true}).click();
  await page.getByRole('searchbox',{name:'원고 검색'}).fill('정수리');await page.getByRole('button',{name:'정수리 수정',exact:true}).first().click();
  await page.getByLabel('추가 설명',{exact:true}).fill('머리 맨 위의 가운데 부분이에요.');
  await page.getByRole('button',{name:role==='admin'?'저장 및 반영':'수정 제안',exact:true}).click();
  await expect(page.locator('.editor-state').first()).toHaveText(role==='admin'?'반영 완료':'검토 대기');
  expect(proposals.length).toBe(1);expect(updates.length).toBe(role==='admin'?1:0);
  await page.locator('#dailyNav [data-nav="learn"]').click();await page.getByRole('button',{name:'1단계',exact:true}).click();await page.locator('.tb-card').first().click();
  await expect(page.getByRole('button',{name:'정수리 원고 편집'})).toBeVisible();
  if(role==='admin')await expect(page.locator('.tb-entry').first()).toContainText('머리 맨 위의 가운데 부분이에요.');
  else await expect(page.locator('.tb-entry').first()).not.toContainText('머리 맨 위의 가운데 부분이에요.');
 });
}
test('editing is not exposed when the dedicated database is disabled',async({page})=>{
 await page.goto('/');await page.locator('#dailyNav [data-nav="info"]').click();
 await expect(page.locator('#infoCounts')).toHaveText('280회차 · 3,109개 어휘');
 await expect(page.getByRole('button',{name:'편집 계정 로그인'})).toHaveCount(0);
 await page.locator('#dailyNav [data-nav="learn"]').click();await page.locator('.tb-card').first().click();
 await expect(page.locator('.tb-edit')).toHaveCount(0);
});
