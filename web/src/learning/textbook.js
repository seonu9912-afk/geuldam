import {scrollContentToTop} from '../layout-scroll.js';
// Textbook UI: release data is independent of the legacy dictionary.
import {editorConfig,publishedEdits,mergePublished} from './editor-api.js';
const KEY='dailyvocab.textbook.v1';
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(cls,text,fn)=>{const n=make('button',cls,text);n.type='button';n.onclick=fn;return n;};
const text=v=>typeof v==='string'&&v.trim().length>0;
export function validateTextbook(data){
 if(data?.schemaVersion!==1||!['release','draft'].includes(data.mode)||!Array.isArray(data.lessons)||!data.lessons.length)throw Error('교재 형식 오류');
 const ids=new Set(),words=new Set(),numbers=new Set();
 for(const l of data.lessons){
  if(!text(l.id)||ids.has(l.id)||!Number.isInteger(l.stage)||l.stage<1||l.stage>5||!Number.isInteger(l.number)||l.number<1||numbers.has(l.stage+'/'+l.number)||!text(l.area)||!text(l.title)||!Array.isArray(l.words)||!l.words.length)throw Error('회차 형식 오류');
  ids.add(l.id);numbers.add(l.stage+'/'+l.number);
  const orders=new Set();
  for(const w of l.words){
   if(!text(w.id)||words.has(w.id)||!Number.isInteger(w.order)||w.order<1||orders.has(w.order)||!text(w.word)||!text(w.pos)||!text(w.definition)||!Array.isArray(w.examples)||w.examples.length!==2||!w.examples.every(text))throw Error('어휘 형식 오류');
   words.add(w.id);orders.add(w.order);
  }
 }
 return data;
}
// The distribution manifest authorizes rendering; source editorial status remains unchanged.
export async function loadTextbook(fetcher=globalThis.fetch,{includeEdits=fetcher===globalThis.fetch}={}){
 const publish=async book=>{if(!includeEdits||book.mode!=='release')return book;const config=await editorConfig(fetcher);return config?validateTextbook(mergePublished(book,await publishedEdits(config,fetcher))):book;};
 const response=await fetcher('/textbook/textbook.json');
 if(!response.ok)throw Error('not available');
 const data=await response.json();
 if(!Array.isArray(data.stageFiles))return publish(validateTextbook(data));
 if(data.schemaVersion!==1||data.mode!=='release'||data.stageFiles.length!==5)throw Error('invalid manifest');
 const files=data.stageFiles;
 if(!files.every((file,i)=>file.path==='stage-'+(i+1)+'.json'&&Number.isInteger(file.lessons)&&Number.isInteger(file.words)))throw Error('invalid stage manifest');
 const stages=await Promise.all(files.map(async(file,i)=>{
  const response=await fetcher('/textbook/'+file.path);
  if(!response.ok)throw Error('missing stage');
  const stage=validateTextbook(await response.json());
  if(stage.lessons.some(l=>l.stage!==i+1)||stage.lessons.length!==file.lessons||stage.lessons.reduce((n,l)=>n+l.words.length,0)!==file.words)throw Error('stage mismatch');
  return stage.lessons;
 }));
 return publish(validateTextbook({...data,lessons:stages.flat()}));
}
export function readTextbookProgress(storage){try{const p=JSON.parse((storage??globalThis.localStorage).getItem(KEY)||'null');if(p?.version===1&&p.entries&&typeof p.entries==='object'&&!Array.isArray(p.entries))return p;}catch{}return {version:1,entries:{}};}
export function lessonComplete(l,p){return l.words.length>0&&l.words.every(w=>p.entries['w:'+w.id]?.checked===true);}
export function setWordProgress(p,id,patch,storage){const key='w:'+id;p.entries[key]={...p.entries[key],...patch};try{(storage??globalThis.localStorage).setItem(KEY,JSON.stringify(p));return true;}catch{return false;}}
export function exampleParts(sentence,word,pos=''){
 // Exact lexical stems only; never inject manuscript HTML.
 const stem=/(동사|형용사)/.test(pos)&&word.endsWith('다')&&word.length>2?word.slice(0,-1):word;
 if(!stem)return [{value:sentence,hit:false}];
 const out=[];let cursor=0,i;
 while((i=sentence.indexOf(stem,cursor))!==-1){
  if(i>cursor)out.push({value:sentence.slice(cursor,i),hit:false});
  out.push({value:stem,hit:true});cursor=i+stem.length;
 }
 if(cursor<sentence.length)out.push({value:sentence.slice(cursor),hit:false});
 return out;
}
let stage=1;
export async function renderTextbook(root,{games,legacy,initialStage,initialLesson,edit}={}){
 if(Number.isInteger(initialStage)&&initialStage>=1&&initialStage<=5)stage=initialStage;
 const shell=make('section','tb-shell');
 root.replaceChildren(shell);
 const alive=()=>shell.parentNode===root;
 shell.append(make('p','tb-notice','교재를 불러오는 중…'));
 let data;
 try{
  data=await loadTextbook();
  if(data.mode!=='release'&&!(import.meta.env.DEV&&new URLSearchParams(location.search).get('textbookPreview')==='1'))throw Error('unpublished manuscript');
 }catch{
  if(!alive())return;
  shell.replaceChildren(make('p','tb-notice','교재가 아직 준비되지 않았어요.'));
  if(legacy)shell.append(btn('ghost','기존 어휘 자료',legacy));
  return;
 }
 if(!alive())return;
 const progress=readTextbookProgress();
 const lessons=[...data.lessons].sort((a,b)=>a.stage-b.stage||a.number-b.number);
 let warning=false;
 function save(id,patch){if(!setWordProgress(progress,id,patch))warning=true;}
 function warn(){if(warning)shell.append(make('p','tb-notice','이 브라우저에 학습 기록을 저장하지 못했어요.'));}
 function top(){scrollContentToTop();}
 function catalog(){
  shell.replaceChildren();
  const tabs=make('div','tb-stages');tabs.setAttribute('aria-label','학습 단계');
  for(let n=1;n<=5;n++){const b=btn('tb-stage',n+'단계',()=>{stage=n;catalog();});b.setAttribute('aria-pressed',String(n===stage));tabs.append(b);}
  const group=lessons.filter(l=>l.stage===stage),done=group.filter(l=>lessonComplete(l,progress)).length,total=group.reduce((n,l)=>n+l.words.length,0);
  const summary=make('div','tb-summary');summary.append(make('span','',group.length+'회차 · '+total.toLocaleString('ko-KR')+'개 어휘'),make('strong','',done+'/'+group.length+'회 완료'));
  const meter=make('progress','tb-meter');meter.max=Math.max(1,group.length);meter.value=done;meter.setAttribute('aria-label','회차 학습 진행률');
  shell.append(tabs,summary,meter);
  const areas=new Map();for(const l of group){if(!areas.has(l.area))areas.set(l.area,[]);areas.get(l.area).push(l);}
  for(const [area,rows] of areas){
   const section=make('section','tb-area'),head=make('div','tb-areahead');head.append(make('h2','',area),make('span','',rows[0].number+'~'+rows.at(-1).number+'회'));
   const grid=make('div','tb-grid');
   for(const l of rows){
    const card=btn('tb-card',undefined,()=>{detail(l);top();});const head=make('span','tb-cardhead');
    head.append(make('span','tb-number',l.number+'회'));
    if(lessonComplete(l,progress)){const check=make('span','tb-check','✓');check.setAttribute('aria-label','학습 완료');head.append(check);}
    card.append(head,make('span','tb-cardtitle',l.title),make('span','tb-cardmeta',l.words.length+'개 어휘'));grid.append(card);
   }
   section.append(head,grid);shell.append(section);
  }
  if(!group.length)shell.append(make('p','tb-notice','아직 등록된 회차가 없어요.'));
  warn();
 }
 function detail(l,mode='read',index=0){
  shell.replaceChildren();
  const nav=make('div','tb-detailnav');
  const back=btn('tb-icon','←',()=>{catalog();top();});back.setAttribute('aria-label','단어장 목록');
  const printer=btn('tb-icon tb-print','',()=>window.print());printer.setAttribute('aria-label','인쇄');printer.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z"/></svg>';
  nav.append(back,make('span','',l.stage+'단계 · '+l.number+'회'),printer);
  const heading=make('div','tb-heading');heading.append(make('h1','',l.title),make('span','',l.words.length+'개 어휘'));
  const tabs=make('div','tb-modes');for(const [id,label] of [['read','어휘 학습'],['check','확인 학습'],['game','어휘 게임']]){const b=btn('tb-stage',label,()=>detail(l,id));b.setAttribute('aria-pressed',String(id===mode));tabs.append(b);}
  shell.append(nav,heading,tabs);
  const rows=[...l.words].sort((a,b)=>a.order-b.order);
  if(mode==='game'){
   const panel=make('div','tb-paper');if(games)panel.append(btn('tb-action',l.stage+'단계 어휘 게임',()=>games(l.stage)));shell.append(panel);return;
  }
  if(mode==='check'){
   const panel=make('div','tb-paper tb-recall');
   if(index>=rows.length){panel.append(make('h2','','확인 학습 완료'),btn('tb-action','단어장 목록',()=>{catalog();top();}));shell.append(panel);warn();return;}
   const w=rows[index];
   panel.append(make('span','tb-cardmeta',(index+1)+' / '+rows.length),make('h2','tb-word',w.word));
   const reveal=btn('tb-action','뜻 확인하기',()=>{reveal.remove();panel.append(make('p','',w.definition));const actions=make('div','tb-footer');for(const [label,review] of [['복습할래요',true],['알고 있어요',false]])actions.append(btn(review?'ghost':'tb-action',label,()=>{save(w.id,{checked:true,review});detail(l,'check',index+1);}));panel.append(actions);});panel.append(reveal);shell.append(panel);warn();return;
  }
  const paper=make('div','tb-paper');
  for(const [i,w] of rows.entries()){
   const article=make('article','tb-entry'),left=make('div','tb-entryleft'),term=make('div','tb-term');
   term.append(make('span','tb-number tb-wordnumber',String(i+1)),make('h2','tb-word',w.word));left.append(term);
   const meta=[w.hanja,w.pos].filter(text).join(' · ');if(meta)left.append(make('span','tb-wordmeta',meta));
   const right=make('div','tb-entryright'),line=make('div','tb-definition');
   const star=btn('tb-star','',()=>{save(w.id,{saved:!progress.entries['w:'+w.id]?.saved});paint();if(warning&&!shell.querySelector('.tb-storagewarning'))shell.append(make('p','tb-notice tb-storagewarning','학습 기록을 저장하지 못했어요.'));});
   function paint(){const saved=!!progress.entries['w:'+w.id]?.saved;star.textContent=saved?'★':'☆';star.setAttribute('aria-pressed',String(saved));star.setAttribute('aria-label',w.word+' 복습 표시');}paint();
   line.append(make('p','',w.definition),star);if(edit){const pencil=btn('tb-icon tb-edit','✎',()=>edit(w.id,l.stage,l.id));pencil.setAttribute('aria-label',w.word+' 원고 편집');line.append(pencil);}right.append(line);
   const examples=make('div','tb-examples');
   for(const e of w.examples){const p=make('p');for(const part of exampleParts(e,w.word,w.pos))p.append(part.hit?make('strong','tb-highlight',part.value):document.createTextNode(part.value));examples.append(p);}right.append(examples);
   if(text(w.explanation)){const explanation=make('div','tb-explanation');explanation.append(make('strong','','추가 설명'),make('p','',w.explanation));right.append(explanation);}
   for(const [key,label] of [['synonyms','유의어'],['antonyms','반의어'],['related','관련 어휘']]){const values=Array.isArray(w[key])?w[key].filter(text):[];if(values.length)right.append(make('p','tb-related',label+' · '+values.join(', ')));}
   article.append(left,right);paper.append(article);
  }
  const footer=make('div','tb-footer');const previous=lessons.find(x=>x.stage===l.stage&&x.number===l.number-1);
  if(previous)footer.append(btn('ghost','이전 회차',()=>{detail(previous);top();}));
  footer.append(btn('tb-action','확인 학습 시작하기 →',()=>{detail(l,'check');top();}));
  shell.append(paper,footer);warn();
 }
 const selected=initialLesson&&lessons.find(l=>l.id===initialLesson);if(selected){stage=selected.stage;detail(selected);}else catalog();
}
