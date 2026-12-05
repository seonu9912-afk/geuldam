import {test,expect} from '@playwright/test';
test('official grades are navigable and safe even before data import',async({page})=>{
 await page.route('**/grades/grade-1.json',r=>r.fulfill({json:Array.from({length:5000},(_,i)=>({id:i,word:i===0?'가격':'테스트'+i,homonym:'0',definition:'테스트 뜻',pos:'명사',origin:'',field:'일반어'}))}));
 await page.goto('/');await page.locator('#dailyNav [data-nav="learn"]').click();await page.getByRole('button',{name:'공식 등급별 어휘'}).click();await expect(page.locator('#app h1')).toHaveText('등급별 어휘');await expect(page.getByText('1등급 · 5,000개 어휘')).toBeVisible();await page.getByRole('searchbox',{name:'등급별 어휘 검색'}).fill('가격');await expect(page.locator('#app .daily-word')).toHaveCount(1);await expect(page.locator('#app .daily-word')).toContainText('가격');await page.getByRole('button',{name:'영역별 어휘로 돌아가기'}).click();await expect(page.locator('#app h1')).toHaveText('영역별 어휘');
});
