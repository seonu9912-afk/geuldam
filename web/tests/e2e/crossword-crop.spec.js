import {test,expect} from '@playwright/test';
test('crossword displays only playable cells within tight bounds',async({page})=>{
 await page.goto('/');
 await page.locator('#dailyNav [data-nav="games"]').click();
 await page.locator('#cross').click();
 for(const difficulty of ['easy','normal','hard']){
  await page.locator('#crossLevel').selectOption(difficulty);
  await expect(page.locator('#board .cell').first()).toBeVisible({timeout:30000});
  await expect(page.locator('#board .blank')).toHaveCount(0);
  const bounds=await page.locator('#board').evaluate(board=>{
   const cells=[...board.querySelectorAll('button.cell')];
   const rows=cells.map(c=>Number(c.style.gridRow));
   const cols=cells.map(c=>Number(c.style.gridColumn));
   const box=board.getBoundingClientRect();
   return {minR:Math.min(...rows),minC:Math.min(...cols),maxR:Math.max(...rows),maxC:Math.max(...cols),rows:Number(board.style.getPropertyValue('--rows')),cols:Number(board.style.getPropertyValue('--cols')),square:cells.every(c=>{const r=c.getBoundingClientRect();return Math.abs(r.width-r.height)<=1;}),within:cells.every(c=>{const r=c.getBoundingClientRect();return r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1;})};
  });
  expect(bounds.minR).toBe(1);expect(bounds.minC).toBe(1);
  expect(bounds.maxR).toBe(bounds.rows);expect(bounds.maxC).toBe(bounds.cols);
  expect(bounds.square).toBe(true);expect(bounds.within).toBe(true);
  await page.locator('#board .cell').first().click();
  await expect(page.locator('#crossInput')).toBeFocused();
 }
});
