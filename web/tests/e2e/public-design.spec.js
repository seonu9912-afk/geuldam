import {test,expect} from '@playwright/test';
test('unified home, navigation, textbook glossary, growth and information',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await expect(page.locator('.daily-brandtext')).toHaveText('오늘의 어휘력');
 await expect(page.locator('#dailyNav button')).toHaveCount(6);
 await expect(page.locator('#quickGame,#quickLearn,.daily-kicker')).toHaveCount(0);
 await expect(page.locator('#textbookWordCount')).toHaveText('3,109개');
 await expect(page.locator('.home-stage')).toHaveCount(5);
 await page.locator('.home-stage').first().click();await expect(page.locator('.tb-card')).toHaveCount(40);
 await page.locator('.tb-card').first().click();await expect(page.locator('.tb-entry').first()).toContainText('정수리');
 await page.getByRole('button',{name:'정수리 복습 표시'}).click();
 await page.getByRole('button',{name:'확인 학습',exact:true}).click();
 await page.getByRole('button',{name:'뜻 확인하기'}).click();await page.getByRole('button',{name:'알고 있어요'}).click();
 await page.locator('#dailyNav [data-nav="record"]').click();
 await expect(page.locator('#recordCount')).toHaveText('3,109개 어휘');
 await page.getByRole('button',{name:'복습할 어휘',exact:true}).click();
 await expect(page.locator('.glossary-entry')).toHaveCount(1);await expect(page.locator('.glossary-entry')).toContainText('정수리');
 await page.getByRole('button',{name:'학습한 어휘',exact:true}).click();await expect(page.locator('.glossary-entry')).toHaveCount(1);
 await page.getByRole('button',{name:'전체',exact:true}).click();await page.getByRole('searchbox',{name:'어휘 또는 뜻 검색'}).fill('정수리');
 await expect(page.locator('.glossary-entry').first()).toContainText('정수리');
 await page.locator('#dailyNav [data-nav="growth"]').click();await expect(page.locator('#growthRows .growth-stage')).toHaveCount(5);
 await expect(page.locator('#growthSummary>div').first()).toContainText('1개');
 await expect(page.locator('.growth-stage').first()).toContainText('1 / 230개 어휘 확인');
 await page.locator('#dailyNav [data-nav="info"]').click();await expect(page.locator('#infoCounts')).toHaveText('280회차 · 3,109개 어휘');
 await expect(page.locator('.info-contact')).toHaveAttribute('href',/^mailto:/);
 for(const nav of ['home','games','record','growth','info']){
  await page.locator('#dailyNav [data-nav="'+nav+'"]').click();
  await expect(page.locator('.simple-page')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 }
 expect(errors).toEqual([]);
});

test('original illustrated home remains visible and links to the new textbook',async({page})=>{
 await page.goto('/');
 const image=page.locator('.daily-heroart img');
 await expect(image).toBeVisible();
 await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
 await expect(page.getByRole('button',{name:'오늘의 학습 시작 ›',exact:true})).toBeVisible();
 await expect(page.locator('#textbookWordCount')).toHaveText('3,109개');
 await expect(page.locator('#homeCompleted')).toHaveText('0회');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
 await page.locator('#startLearn').click();await expect(page.locator('.tb-card').first()).toBeVisible();
});
