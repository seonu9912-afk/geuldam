import {test,expect} from '@playwright/test';
const word=(id,order,word,definition,examples)=>({id,order,word,definition,examples,hanja:'',pos:'명사',synonyms:[],antonyms:[],related:[],status:'확정'});
const lesson=(stage,number,area,title,words)=>({id:stage+'-'+number,stage,number,area,title,words,target:words.length,status:'확정'});
const sample={schemaVersion:1,mode:'release',lessons:[
 lesson(1,1,'생활','시간',[word('a',1,'이튿날','어떤 날의 바로 다음 날.',['이튿날 다시 만났다.','이튿날 비가 왔다.']),word('b',2,'새벽녘','새벽 무렵.',['새벽녘에 일어났다.','새벽녘 하늘이 밝아졌다.'])]),
 lesson(1,2,'생활','장소',[word('c',1,'모퉁이','구석이나 굽은 곳.',['길모퉁이를 돌았다.','모퉁이에 가게가 있다.'])]),
 lesson(4,1,'사고와 탐구','개념과 본질',[word('d',1,'본질','어떤 대상을 그 대상이게 하는 근본적인 성질.',['문제의 본질을 파악했다.','교육의 본질을 고민했다.'])])
]};
test('textbook catalog, full lesson, responsive layout and persistent review',async({page})=>{
 await page.route('**/textbook/textbook.json',r=>r.fulfill({json:sample}));
 await page.goto('/');await page.locator('#dailyNav [data-nav="learn"]').click();
 await expect(page.locator('.tb-card')).toHaveCount(2);
 await expect(page.getByText('2회차 · 3개 어휘')).toBeVisible();
 await expect(page.locator('.tb-shell')).not.toContainText('VOCABULARY');
 await page.getByRole('button',{name:'4단계',exact:true}).click();
 await expect(page.locator('.tb-card')).toHaveCount(1);
 await page.getByRole('button',{name:/개념과 본질/}).click();
 await expect(page.locator('.tb-heading h1')).toHaveText('개념과 본질');
 await expect(page.locator('.tb-entry')).toHaveCount(1);
 await expect(page.locator('.tb-highlight')).toHaveCount(2);
 await page.getByRole('button',{name:'본질 복습 표시'}).click();
 await expect(page.getByRole('button',{name:'본질 복습 표시'})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'확인 학습',exact:true}).click();
 await page.getByRole('button',{name:'뜻 확인하기'}).click();
 await page.getByRole('button',{name:'알고 있어요'}).click();
 await expect(page.getByText('확인 학습 완료')).toBeVisible();
 await page.getByRole('button',{name:'단어장 목록',exact:true}).last().click();
 await expect(page.getByText('1/1회 완료')).toBeVisible();
 await page.reload();await page.locator('#dailyNav [data-nav="learn"]').click();
 await page.getByRole('button',{name:'4단계',exact:true}).click();
 await page.getByRole('button',{name:/개념과 본질/}).click();
 await expect(page.getByRole('button',{name:'본질 복습 표시'})).toHaveAttribute('aria-pressed','true');
 expect(await page.locator('.tb-paper').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
});
test('unpublished textbook does not expose draft content',async({page})=>{
 await page.route('**/textbook/textbook.json',r=>r.fulfill({json:{...sample,mode:'draft'}}));
 await page.goto('/');await page.locator('#dailyNav [data-nav="learn"]').click();
 await expect(page.getByText('교재가 아직 준비되지 않았어요.')).toBeVisible();
 await expect(page.locator('.tb-card')).toHaveCount(0);
 await page.getByRole('button',{name:'기존 어휘 자료'}).click();
 await expect(page.getByRole('button',{name:'공식 등급별 어휘'})).toBeVisible();
});

test('optional explanation appears only on entries with authored content',async({page})=>{
 const fixture=structuredClone(sample);fixture.lessons[0].words[0].explanation='오늘의 바로 다음 날을 뜻해요.';
 await page.route('**/textbook/textbook.json',r=>r.fulfill({json:fixture}));
 await page.goto('/');await page.locator('#dailyNav [data-nav="learn"]').click();
 await page.getByRole('button',{name:'1단계',exact:true}).click();
 await page.getByRole('button',{name:/시간/}).first().click();
 await expect(page.locator('.tb-explanation')).toHaveCount(1);
 await expect(page.locator('.tb-explanation')).toContainText('오늘의 바로 다음 날을 뜻해요.');
});

test('actual fifth-review textbook renders all five stage counts',async({page})=>{
 await page.goto('/');await page.locator('#dailyNav [data-nav="learn"]').click();
 for(const [stage,lessons,words] of [[1,40,230],[2,41,323],[3,42,407],[4,82,1184],[5,75,965]]){
  await page.getByRole('button',{name:stage+'단계',exact:true}).click();
  await expect(page.locator('.tb-card')).toHaveCount(lessons);
  await expect(page.locator('.tb-summary')).toContainText(lessons+'회차 · '+words.toLocaleString('ko-KR')+'개 어휘');
 }
 await page.getByRole('button',{name:'1단계',exact:true}).click();
 await page.locator('.tb-card').first().click();
 await expect(page.locator('.tb-entry')).toHaveCount(6);
 await expect(page.locator('.tb-entry').first()).toContainText('정수리');
});
