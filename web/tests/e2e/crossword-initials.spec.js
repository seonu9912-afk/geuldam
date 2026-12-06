import {test,expect} from '@playwright/test';
test('initials default on and can be toggled without replacing the puzzle or answers',async({page})=>{
 await page.goto('/');await page.locator('#dailyNav [data-nav="games"]').click();await page.locator('#cross').click();
 const toggle=page.getByRole('checkbox',{name:'초성 표시'});
 await expect(toggle).toBeChecked();
 await expect(page.locator('#crossLevel')).toHaveValue('easy');
 await expect(page.locator('#board .cell').first()).toBeVisible({timeout:30000});
 const cells=page.locator('#board .cell'),initials=page.locator('#board .cross-initial');
 const snapshot=async()=>cells.evaluateAll(list=>list.map(el=>[el.dataset.position,el.style.gridRow,el.style.gridColumn]));
 const original=await snapshot(),count=original.length;
 await expect(initials).toHaveCount(count);
 expect((await initials.allTextContents()).every(ch=>/^[ㄱ-ㅎ]$/.test(ch))).toBe(true);
 const clues=await page.locator('#cluelist').textContent();
 await page.locator('#crossInput').fill('가');
 await expect(page.locator('#board .cross-letter:not(.cross-initial)').first()).toHaveText('가');
 await toggle.uncheck();
 await expect(initials).toHaveCount(0);
 await expect(page.locator('#crossInput')).toHaveValue('가');
 expect(await snapshot()).toEqual(original);expect(await page.locator('#cluelist').textContent()).toBe(clues);
 await toggle.check();
 await expect(initials).toHaveCount(count-1);
 await page.locator('#crossInput').fill('');
 await expect(initials).toHaveCount(count);
 await page.locator('#crossHint').click();
 await expect(initials).toHaveCount(count-1);
 const revealed=await page.locator('#board .cell.filled .cross-letter').first().textContent();
 expect(revealed).toMatch(/^[가-힣]$/);
 await toggle.uncheck();
 await expect(initials).toHaveCount(0);await expect(page.locator('#board .cell.filled .cross-letter').first()).toHaveText(revealed);
 expect(await snapshot()).toEqual(original);
 await page.reload();await page.locator('#dailyNav [data-nav="games"]').click();await page.locator('#cross').click();
 await expect(toggle).not.toBeChecked();
 await expect(page.locator('#board .cell').first()).toBeVisible({timeout:30000});
 await expect(initials).toHaveCount(0);
 await toggle.check();await expect(initials).toHaveCount(await cells.count());
});
test('all difficulties retain unlimited letter hints and bounded word counts',async({page})=>{
 await page.goto('/');await page.locator('#dailyNav [data-nav="games"]').click();await page.locator('#cross').click();
 for(const [level,max] of [['easy',8],['normal',12],['hard',18]]){
  await page.locator('#crossLevel').selectOption(level);
  await expect(page.locator('#board .cell').first()).toBeVisible({timeout:30000});
  const clues=await page.locator('#cluelist button[data-word]').count();
  expect(clues).toBeGreaterThan(1);expect(clues).toBeLessThanOrEqual(max);
  await expect(page.locator('#crossHint')).toHaveText('힌트 · 무제한');
  await expect(page.locator('#board .cross-initial')).toHaveCount(await page.locator('#board .cell').count());
 }
});
