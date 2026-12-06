import {test,expect} from '@playwright/test';
test('all navigation and four game entry points work',async({page})=>{
const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await expect(page.locator('h1')).toContainText('오늘의 어휘력');
for(const nav of ['learn','record','growth','games']){await page.locator('#dailyNav [data-nav="'+nav+'"]').click();await expect(page.locator('#app')).not.toBeEmpty();}
await expect(page.locator('#chain')).toHaveCount(0);await expect(page.locator('.daily-game')).toHaveCount(4);
for(const [id,title] of [['cross','십자말 풀이'],['proverb','속담'],['idiom','한자성어'],['context','문맥의 달인']]){await page.locator('#dailyNav [data-nav="games"]').click();await page.locator('#'+id).click();await expect(page.locator('#app h2')).toContainText(title);if(id==='cross'){await expect(page.locator('#crossInput')).toBeVisible();await expect(page.locator('#board input')).toHaveCount(0);}}
expect(errors).toEqual([]);
});
