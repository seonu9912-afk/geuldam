import {test,expect} from '@playwright/test';
test('expression games have separate entries, clues and progress categories',async({page})=>{
 await page.goto('/');
 await page.locator('#dailyNav [data-nav="games"]').click();
 await expect(page.locator('#complete')).toHaveCount(0);
 for(const [id,title,cat] of [['proverb','속담','속담'],['idiom','한자성어','사자성어']]){
  await page.locator('#dailyNav [data-nav="games"]').click();
  await page.locator('#'+id).click();
  await expect(page.locator('#app h2')).toHaveText(title);
  await expect(page.locator('#completeCat')).toHaveCount(0);
  await expect(page.locator('#completeProgress')).toHaveText('1 / 10');
  await expect(page.locator('#completeHint')).not.toBeEmpty();
  await page.locator('#completePass').click();
  await expect(page.locator('#completeExplain')).toBeVisible();
  const items=await page.evaluate(()=>JSON.parse(localStorage.getItem('dailyvocab.progress.v1')).items);
  expect(items.some(w=>w.cat===cat&&w.games.includes(title))).toBe(true);
  expect(items.some(w=>w.cat==='관용 표현')).toBe(false);
  await page.locator('#completeNext').click();
  await expect(page.locator('#completeProgress')).toHaveText('2 / 10');
 }
});
