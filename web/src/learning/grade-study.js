// Local self-assessment is intentionally separate from scored game answers.
export const STUDY_KEY='dailyvocab.grade-study.v1';
export function readStudyProgress(storage=globalThis.localStorage){try{const p=JSON.parse(storage.getItem(STUDY_KEY)||'null');if(p?.version===1&&p.entries&&typeof p.entries==='object'&&!Array.isArray(p.entries))return p;}catch{}return {version:1,entries:{}};}
export function gradeStudyStats(rows,progress){const found=rows.map(w=>progress.entries[w.studyKey||String(w.id)]).filter(Boolean);return {seen:found.length,review:found.filter(v=>v.lastResult==='review').length};}
export function selectStudyWords(rows,progress,limit=10,rng=Math.random){
 const review=[],fresh=[],known=[];
 for(const w of rows){const p=progress.entries[w.studyKey||String(w.id)];(p?.lastResult==='review'?review:p?known:fresh).push(w);}
 function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 const queue=[],used=new Set();
 for(const group of [shuffle(review),shuffle(fresh),shuffle(known)])for(const w of group){if(queue.length>=limit)return queue;if(!used.has(w.word)){used.add(w.word);queue.push(w);}}
 return queue;
}
export function markStudyWord(progress,row,result,storage=globalThis.localStorage){
 if(!['known','review'].includes(result))throw Error('Invalid self-assessment');
 const key=row.studyKey||String(row.id),previous=progress.entries[key];progress.entries[key]={grade:row.grade,seen:(previous?.seen||0)+1,lastResult:result,last:Date.now()};
 try{storage.setItem(STUDY_KEY,JSON.stringify(progress));return true;}catch{return false;}
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
export function renderGradeStudy(root,rows,grade,back,options={}){
 const progress=readStudyProgress(),queue=selectStudyWords(rows,progress);let index=0,known=0,review=0,saveFailed=false;
 const head=el('section','daily-pagehead'),exit=el('button','ghost',options.backLabel||'등급별 어휘로 돌아가기');exit.type='button';exit.onclick=back;head.append(el('span','daily-kicker','STUDY'),el('h1','',options.title||grade+'등급 어휘 학습'),el('p','','뜻을 먼저 떠올리고 확인한 뒤, 스스로 학습 상태를 표시해요.'),exit);
 const card=el('section','daily-library grade-study');root.replaceChildren(head,card);
 function draw(){
  card.replaceChildren();if(index>=queue.length){card.append(el('h2','','학습 완료'),el('p','',queue.length+'개 어휘 · 알고 있어요 '+known+'개 · 복습할래요 '+review+'개'),el('p','note','자기 평가 기록이며 실제 어휘력 점수는 아니에요.'));if(saveFailed)card.append(el('p','note','이 기기에 기록을 저장하지 못했어요.'));const again=el('button','primary',options.backLabel||'등급별 어휘로 돌아가기');again.onclick=back;card.append(again);return;}
  const w=queue[index],indicator=el('p','daily-listcount',(index+1)+' / '+queue.length),meter=el('progress','grade-study-progress');meter.max=queue.length;meter.value=index;meter.setAttribute('aria-label','학습 진행률');
  const term=el('h2','grade-study-word',w.word);const detail=el('p','muted',[w.homonym&&w.homonym!=='0'?'동형어 '+w.homonym:'',w.pos,w.origin].filter(Boolean).join(' · '));
  const reveal=el('button','primary','뜻 확인하기');reveal.type='button';const definition=el('div','grade-study-definition hidden');definition.append(el('h3','','뜻풀이'),el('p','',w.definition));definition.style.whiteSpace='pre-line';
  const actions=el('div','grade-study-actions hidden');const yes=el('button','primary','알고 있어요'),no=el('button','ghost','복습할래요');yes.type=no.type='button';actions.append(yes,no);
  let answered=false;reveal.onclick=()=>{reveal.classList.add('hidden');definition.classList.remove('hidden');actions.classList.remove('hidden');yes.focus();};
  function next(result){if(answered||definition.classList.contains('hidden'))return;answered=true;if(result==='known')known++;else review++;if(!markStudyWord(progress,w,result))saveFailed=true;index++;draw();}
  yes.onclick=()=>next('known');no.onclick=()=>next('review');card.append(indicator,meter,term,detail,reveal,definition,actions,el('p','note','출처: 국립국어원(2023) 국어 기초 어휘 선정 및 어휘 등급화 목록 전체 · 공공누리 제1유형. 기기 내 저장.'));
 }
 draw();
}
