import {renderGradeStudy,readStudyProgress,gradeStudyStats} from './grade-study.js';
// Official vocabulary catalog: grade metadata is distinct from game difficulty.
const COUNTS=[5000,2500,5500,10000,17000];
const SOURCE='https://www.korean.go.kr/front/reportData/reportDataView.do?report_seq=1160';
const cache=new Map();
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
export function renderGradeCatalog(root,back,initialGrade=1){
 const panel=el('section','daily-library');const head=el('section','daily-pagehead');
 head.append(el('span','daily-kicker','VOCABULARY'),el('h1','','등급별 어휘'),el('p','','국립국어원 기초 어휘 목록 40,000개 · 공식 1~5등급'));
 const backBtn=el('button','ghost','영역별 어휘로 돌아가기');backBtn.type='button';backBtn.onclick=back;head.append(backBtn);root.replaceChildren(head,panel);
 const tabs=el('div','daily-filters'),input=el('input');input.type='search';input.placeholder='낱말 또는 뜻 검색';input.setAttribute('aria-label','등급별 어휘 검색');
 const actions=el('div','grade-actions'),study=el('button','primary','이 등급 10개 학습'),summary=el('span','muted');study.type='button';study.disabled=true;actions.append(study,summary);
 const status=el('p','daily-listcount'),list=el('div','daily-list study-list'),more=el('button','ghost daily-more','더 보기');more.type='button';more.hidden=true;
 const attribution=el('p','note');attribution.append('출처: 국립국어원(2023), ');const link=el('a','','국어 기초 어휘 선정 및 어휘 등급화 목록 전체');link.href=SOURCE;link.target='_blank';link.rel='noopener noreferrer';attribution.append(link,' · 공공누리 제1유형 · 일부 가공. 등급은 권장 습득 수준이며 개인의 어휘력이나 게임 난도와 같지 않습니다.');
 panel.append(tabs,actions,input,status,list,more,attribution);
 let grade=initialGrade,items=[],limit=24,request=0,loaded=false;
 function draw(){if(!loaded)return;const q=input.value.normalize('NFC').trim();const pool=items.filter(w=>!q||w.word.includes(q)||w.definition.includes(q));status.textContent=grade+'등급 · '+pool.length.toLocaleString('ko-KR')+'개 어휘';list.replaceChildren();if(!pool.length)list.append(el('p','muted','해당하는 어휘가 없어요.'));
 for(const w of pool.slice(0,limit)){const card=el('article','daily-word'),title=el('div','daily-wordhead');title.append(el('strong','',w.word+(w.homonym&&w.homonym!=='0'?' '+w.homonym:'')),el('span','daily-wordcat',w.pos||'어휘'));card.append(title);if(w.origin)card.append(el('small','muted study-origin',w.origin));const meaning=el('p','',w.definition);meaning.style.whiteSpace='pre-line';card.append(meaning);if(w.field)card.append(el('small','muted',w.field));list.append(card);}
 more.hidden=pool.length<=limit;more.classList.toggle('hidden',more.hidden);}
 async function load(n){grade=n;const token=++request;loaded=false;study.disabled=true;summary.textContent='';items=[];limit=24;list.replaceChildren();more.hidden=true;more.classList.add('hidden');status.textContent=n+'등급 자료 불러오는 중…';for(const b of tabs.children){b.classList.toggle('active',Number(b.dataset.grade)===n);b.setAttribute('aria-pressed',String(Number(b.dataset.grade)===n));}
 try{let rows=cache.get(n);if(!rows){const res=await fetch('/grades/grade-'+n+'.json');if(!res.ok)throw Error('fetch');rows=await res.json();if(!Array.isArray(rows)||rows.length!==COUNTS[n-1])throw Error('count');cache.set(n,rows);}if(token!==request||!panel.isConnected)return;items=rows;loaded=true;study.disabled=false;const stats=gradeStudyStats(rows,readStudyProgress());summary.textContent='학습한 어휘 '+stats.seen.toLocaleString('ko-KR')+'개 · 복습 표시 '+stats.review.toLocaleString('ko-KR')+'개';draw();}catch{if(token!==request||!panel.isConnected)return;status.textContent='등급 자료를 아직 불러올 수 없어요.';const retry=el('button','ghost','다시 시도');retry.onclick=()=>load(n);list.replaceChildren(retry);}}
 for(let i=1;i<=5;i++){const b=el('button','daily-filter',i+'등급');b.type='button';b.dataset.grade=String(i);b.onclick=()=>{input.value='';load(i);};tabs.append(b);}
 study.onclick=()=>{if(loaded)renderGradeStudy(root,items,grade,()=>renderGradeCatalog(root,back,grade));};input.oninput=()=>{limit=24;draw();};more.onclick=()=>{limit+=24;draw();};load(initialGrade);
}
