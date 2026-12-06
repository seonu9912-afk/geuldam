import {test,expect} from '@playwright/test';
test('crossword and context choices come only from the selected textbook stage',async({page,request})=>{
 const response=await request.get('/textbook/stage-1.json');expect(response.ok()).toBe(true);
 const data=await response.json(),bank=data.lessons.flatMap(l=>l.words),definitions=new Set(bank.map(w=>w.definition)),words=new Set(bank.map(w=>w.word));
 await page.goto('/');await expect(page.locator('#textbookWordCount')).toHaveText('3,109개');await page.locator('#dailyNav [data-nav="games"]').click();
 await page.locator('#cross').click();await page.locator('#category').selectOption('1');
 await expect(page.locator('#crossLevelNote')).toContainText('1단계',{timeout:30000});
 const clues=await page.locator('#cluelist button[data-word]').allTextContents();
 expect(clues.length).toBeGreaterThan(1);
 expect(clues.every(c=>definitions.has(c.replace(/^\d+\. /,'').replace(/ \(\d+\)$/,'')))).toBe(true);
 await page.locator('#dailyNav [data-nav="games"]').click();await page.locator('#context').click();
 await expect(page.locator('#contextLevel')).toHaveValue('1');await expect(page.locator('#contextChoices button')).toHaveCount(4);
 const prompt=await page.locator('.contextask').textContent();expect(words.has(prompt.match(/‘(.+?)’/)?.[1])).toBe(true);
 const choices=await page.locator('#contextChoices button').allTextContents();expect(choices.every(c=>definitions.has(c.replace(/^\d+\. /,'')))).toBe(true);
});
