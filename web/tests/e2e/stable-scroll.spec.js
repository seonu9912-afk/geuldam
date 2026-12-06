import {test,expect} from '@playwright/test';
test('scrollbar appearance never shifts header, navigation or main content',async({page})=>{
 await page.goto('/');await expect(page.locator('#textbookWordCount')).toHaveText('3,109개');
 const scroll=page.locator('#contentScroll');
 await expect(scroll).toBeVisible();
 // Emulate classic desktop scrollbars even on overlay-scrollbar CI.
 await page.addStyleTag({content:'.daily-content::-webkit-scrollbar{width:15px;height:15px}'});
 const geometry=()=>page.evaluate(()=>{
  const region=document.querySelector('#contentScroll'),app=document.querySelector('#app');
  const box=el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
  return {header:box(document.querySelector('.daily-header')),nav:box(document.querySelector('.daily-sidebar')),width:app.getBoundingClientRect().width,x:app.getBoundingClientRect().x,client:region.clientWidth};
 });
 const short=await page.evaluate(()=>{
  const app=document.querySelector('#app');app.replaceChildren();document.querySelector('.footer').style.display='none';
  return document.querySelector('#contentScroll').scrollHeight===document.querySelector('#contentScroll').clientHeight;
 });expect(short).toBe(true);
 const before=await geometry();
 await page.evaluate(()=>{const el=document.createElement('div');el.style.height='3000px';document.querySelector('#app').append(el)});
 const after=await geometry();expect(after).toEqual(before);
 await scroll.evaluate(el=>el.scrollTop=500);await expect.poll(()=>scroll.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
 expect(await page.evaluate(()=>window.scrollY)).toBe(0);
 expect((await geometry()).header).toEqual(before.header);expect((await geometry()).nav).toEqual(before.nav);
 await page.locator('#dailyNav [data-nav="learn"]').click();await expect(page.locator('.tb-card').first()).toBeVisible();
 await expect.poll(()=>scroll.evaluate(el=>el.scrollTop)).toBe(0);
 await scroll.evaluate(el=>el.scrollTop=500);
 await page.locator('.tb-card').last().click();await expect(page.locator('.tb-entry').first()).toBeVisible();
 await expect.poll(()=>scroll.evaluate(el=>el.scrollTop)).toBe(0);
 for(const nav of ['home','games','record','growth','info','learn']){
  await page.locator('#dailyNav [data-nav="'+nav+'"]').click();
  await expect(page.locator('#app')).not.toBeEmpty();
  expect(await scroll.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 }
});
test('print does not clip the scroll region',async({page})=>{
 await page.goto('/');await page.locator('#dailyNav [data-nav="learn"]').click();await page.locator('.tb-card').first().click();await expect(page.locator('.tb-entry').first()).toBeVisible();
 await page.emulateMedia({media:'print'});
 expect(await page.locator('#contentScroll').evaluate(el=>getComputedStyle(el).overflowY)).toBe('visible');
 expect(await page.locator('body').evaluate(el=>getComputedStyle(el).overflowY)).toBe('visible');
});
