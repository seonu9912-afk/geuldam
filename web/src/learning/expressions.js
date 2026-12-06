import {readTextbookProgress,setWordProgress,exampleParts} from './textbook.js';
import {scrollContentToTop} from '../layout-scroll.js';
export const expressionLabels={proverb:'속담',idiom:'사자성어'};
const text=v=>typeof v==='string'&&v.trim().length>0;
let cache;
export function validateExpressions(data){
 if(data?.schemaVersion!==1)throw Error('표현 교재 형식 오류');
 const ids=new Set();
 for(const kind of ['proverb','idiom']){
  const rows=data[kind];if(!Array.isArray(rows)||rows.length!==200)throw Error('표현 수량 오류');
  const topics=new Map();
  for(const [i,w] of rows.entries()){
   if(w.number!==(kind==='proverb'?'P-':'I-')+String(i+1).padStart(3,'0')||w.id!=='expr-'+kind+'-'+w.number||ids.has(w.id)||!['topic','word','definition','example1','example2','status'].every(k=>text(w[k]))||!['similar','related','memo'].every(k=>typeof w[k]==='string')||!(kind==='proverb'?text(w.literal):text(w.hanja)&&text(w.readings)))throw Error('표현 원고 형식 오류');
   ids.add(w.id);topics.set(w.topic,(topics.get(w.topic)||0)+1);
  }
  if(topics.size!==10||[...topics.values()].some(n=>n!==20))throw Error('주제 분류 오류');
 }
 return data;
}
export async function loadExpressions(fetcher=globalThis.fetch){
 const response=await fetcher('/expressions/manuscript.json');
 if(!response.ok)throw Error('표현 교재를 불러오지 못했어요.');
 return validateExpressions(await response.json());
}
export function expressionBook(){return cache??=(loadExpressions().catch(e=>{cache=null;throw e;}));}
export function expressionGroups(data,kind){
 const groups=new Map();
 for(const w of data[kind]){if(!groups.has(w.topic))groups.set(w.topic,[]);groups.get(w.topic).push(w);}
 return [...groups].map(([topic,words],i)=>({topic,number:i+1,words}));
}
export function expressionRows(data){
 return ['proverb','idiom'].flatMap(kind=>expressionGroups(data,kind).flatMap(g=>g.words.map(w=>({...w,kind,stage:0,round:g.number,pos:expressionLabels[kind],hanja:w.hanja||''}))));
}
// Preserve the manuscript's spelling; only choose a split point for game presentation.
export function expressionGameBank(data,kind,topic=''){
 return data[kind].filter(w=>!topic||w.topic===topic).map(w=>{
  const parts=w.word.split(/\s+/),chars=[...w.word];let a,b,joined=false;
  if(parts.length>1){const mid=Math.ceil(parts.length/2);a=parts.slice(0,mid).join(' ');b=parts.slice(mid).join(' ');}
  else{const mid=Math.max(1,Math.floor(chars.length/2));a=chars.slice(0,mid).join('');b=chars.slice(mid).join('');joined=true;}
  return {...w,a,b,joined,cat:expressionLabels[kind],meaning:w.definition,example:w.example1,accepted:[]};
 }).filter(w=>w.a&&w.b);
}
const el=(tag,cls,label)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(label!==undefined)n.textContent=label;return n};
const button=(cls,label,fn)=>{const n=el('button',cls,label);n.type='button';n.onclick=fn;return n};
export async function renderExpressions(root,kind,{game,initialTopic}={}){
 const label=expressionLabels[kind],shell=el('section','tb-shell expression-shell');
 root.replaceChildren(shell);const alive=()=>shell.parentNode===root;
 shell.append(el('p','tb-notice','교재를 불러오는 중…'));
 let data;try{data=await expressionBook();}catch(e){if(alive())shell.replaceChildren(el('p','tb-notice',e.message));return;}
 if(!alive())return;
 const groups=expressionGroups(data,kind),progress=readTextbookProgress();
 const checked=w=>!!progress.entries['w:'+w.id]?.checked;
 const save=(w,patch)=>{if(!setWordProgress(progress,w.id,patch)){const n=el('p','tb-notice','이 기기에 학습 기록을 저장하지 못했어요.');shell.append(n);return false;}return true;};
 function catalog(){
  shell.replaceChildren();
  const summary=el('div','tb-summary'),done=groups.filter(g=>g.words.every(checked)).length;
  summary.append(el('span','',groups.length+'개 주제 · '+data[kind].length+'개 '+label),el('strong','',done+'/'+groups.length+'회 완료'));shell.append(summary);
  const meter=el('progress','tb-meter');meter.max=groups.length;meter.value=done;meter.setAttribute('aria-label',label+' 학습 진행률');shell.append(meter);
  const grid=el('div','tb-grid expression-grid');for(const g of groups){
   const b=button('tb-card',undefined,()=>{detail(g);scrollContentToTop()});const head=el('span','tb-cardhead');head.append(el('span','tb-number',g.number+'회'));if(g.words.every(checked))head.append(el('span','tb-check','✓'));
   b.append(head,el('span','tb-cardtitle',g.topic),el('span','tb-cardmeta',g.words.filter(checked).length+' / '+g.words.length+'개 확인'));grid.append(b);
  }shell.append(grid);
 }
 function meaning(w,parent){
  if(kind==='proverb'){
   for(const [l,v] of [['겉뜻',w.literal],['속뜻',w.definition]]){const box=el('div','expression-meaning');box.append(el('strong','',l),el('p','',v));parent.append(box);}
  }else parent.append(el('p','',w.definition));
 }
 function hanja(w,parent){
  if(kind!=='idiom')return;
  const chars=[...w.hanja],readings=w.readings.split(',').map(s=>s.trim());
  if(chars.length!==readings.length){parent.append(el('p','tb-wordmeta',w.hanja+' · '+w.readings));return;}
  const grid=el('div','expression-hanja');for(let i=0;i<chars.length;i++){const item=el('div');item.append(el('strong','',chars[i]),el('small','',readings[i]));grid.append(item);}parent.append(grid);
 }
 function detail(g,mode='read',index=0){
  shell.replaceChildren();
  const nav=el('div','tb-detailnav'),back=button('tb-icon','←',()=>{catalog();scrollContentToTop()});back.setAttribute('aria-label','단어장 목록');const print=button('tb-icon tb-print','',()=>window.print());print.setAttribute('aria-label','인쇄');print.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z"/></svg>';
  nav.append(back,el('span','',label+' · '+g.number+'회'),print);
  const h=el('div','tb-heading');h.append(el('h1','',g.topic),el('span','',g.words.length+'개 '+label));const tabs=el('div','tb-modes');for(const [id,title] of [['read','어휘 학습'],['check','확인 학습'],['game','어휘 게임']]){const b=button('tb-stage',title,()=>{detail(g,id);scrollContentToTop()});b.setAttribute('aria-pressed',String(mode===id));tabs.append(b);}shell.append(nav,h,tabs);
  const paper=el('div','tb-paper');
  if(mode==='game'){paper.append(button('tb-action',g.topic+' '+label+' 게임',()=>game?.(kind,g.topic)));shell.append(paper);return;}
  if(mode==='check'){
   paper.classList.add('tb-recall');
   if(index>=g.words.length){paper.append(el('h2','','확인 학습 완료'),button('tb-action','단어장 목록',()=>{catalog();scrollContentToTop()}));shell.append(paper);return;}
   const w=g.words[index];paper.append(el('span','tb-cardmeta',(index+1)+' / '+g.words.length),el('h2','tb-word',w.word));
   const reveal=button('tb-action','뜻 확인하기',()=>{reveal.remove();meaning(w,paper);const actions=el('div','tb-footer');for(const [title,review] of [['복습할래요',true],['알고 있어요',false]])actions.append(button(review?'ghost':'tb-action',title,()=>{if(save(w,{checked:true,review})){detail(g,'check',index+1);scrollContentToTop()}}));paper.append(actions)});paper.append(reveal);shell.append(paper);return;
  }
  for(const [i,w] of g.words.entries()){
   const article=el('article','tb-entry expression-entry'),left=el('div','tb-entryleft'),right=el('div','tb-entryright'),term=el('div','tb-term');
   term.append(el('span','tb-number tb-wordnumber',String(i+1)),el('h2','tb-word',w.word));left.append(term);hanja(w,left);
   const line=el('div','tb-definition'),definitions=el('div','expression-definitions');
   meaning(w,definitions);const star=button('tb-star','',()=>{if(save(w,{saved:!progress.entries['w:'+w.id]?.saved}))paint()});function paint(){const saved=!!progress.entries['w:'+w.id]?.saved;star.textContent=saved?'★':'☆';star.setAttribute('aria-label',w.word+' 복습 표시');star.setAttribute('aria-pressed',String(saved));}paint();line.append(definitions,star);right.append(line);
   const examples=el('div','tb-examples');for(const e of [w.example1,w.example2]){const p=el('p');for(const part of exampleParts(e,w.word))p.append(part.hit?el('strong','tb-highlight',part.value):document.createTextNode(part.value));examples.append(p);}right.append(examples);
   if(w.similar)right.append(el('p','tb-related',(kind==='proverb'?'유의 속담':'유의·반의 성어')+' · '+w.similar));if(w.related)right.append(el('p','tb-related',(kind==='proverb'?'관련 사자성어':'관련 속담')+' · '+w.related));
   article.append(left,right);paper.append(article);
  }
  const footer=el('div','tb-footer');footer.append(button('tb-action','확인 학습 시작하기 →',()=>{detail(g,'check');scrollContentToTop()}));shell.append(paper,footer);
 }
 const initial=groups.find(g=>g.topic===initialTopic);if(initial)detail(initial);else catalog();
}
