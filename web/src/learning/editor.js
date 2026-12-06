import {currentEditor,loginEditor,logoutEditor,editableContent,validContent,listProposals,submitProposal,decideProposal} from './editor-api.js';
const el=(tag,cls,label)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(label!==undefined)n.textContent=label;return n};
const button=(cls,label,fn)=>{const n=el('button',cls,label);n.type='button';n.onclick=fn;return n};
const statusLabel={pending:'검토 대기',approved:'반영 완료',rejected:'반려'};
const fields=[['pos','품사'],['hanja','한자'],['definition','뜻풀이'],['example1','예문 1'],['example2','예문 2'],['explanation','추가 설명'],['synonyms','유의어'],['antonyms','반의어'],['related','관련 어휘']];
export function renderEditor(root,{config,loadBook,refreshBook,onBack,onInfo,initialWord}){
 const shell=el('section','simple-page editor-page');root.replaceChildren(shell);
 const alive=()=>shell.parentNode===root;
 let bank=[],proposals=[],stage=0,query='',limit=30,selected=initialWord||null,tab='words',historyFilter='pending',busy=false;
 let notice='';
 function heading(title,back=onBack||onInfo){const row=el('div','editor-heading');row.append(button('tb-icon','←',back),el('h1','',title));if(currentEditor())row.append(button('ghost','로그아웃',async()=>{await logoutEditor(config);if(alive())login();}));return row}
 function showNotice(parent){const status=el('p','editor-notice',notice);status.setAttribute('role','status');parent.append(status);return status}
 function login(){
  shell.replaceChildren(heading('원고 관리',onInfo));const paper=el('section','simple-paper editor-login');
  paper.append(el('h2','','편집 계정 로그인'));
  const form=el('form','editor-form'),email=el('input'),pass=el('input');
  email.type='email';email.required=true;email.autocomplete='username';pass.type='password';pass.required=true;pass.autocomplete='current-password';
  for(const [label,input] of [['이메일',email],['비밀번호',pass]]){const wrap=el('label','editor-field',label);wrap.append(input);form.append(wrap);}
  const start=el('button','primary','로그인');start.type='submit';form.append(start);const status=showNotice(form);
  form.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;start.disabled=true;const password=pass.value;pass.value='';status.textContent='로그인 중…';try{await loginEditor(config,email.value,password);notice='';if(alive())await load();}catch(err){if(alive())status.textContent=err.message;}finally{busy=false;start.disabled=false;}};
  paper.append(form);shell.append(paper);
 }
 async function load(){
  if(!currentEditor()){login();return;}
  shell.replaceChildren(heading('원고 관리'),el('p','simple-note','원고를 불러오는 중…'));
  try{const [book,rows]=await Promise.all([loadBook(),listProposals(config)]);if(!alive())return;
   bank=book.lessons.flatMap(l=>l.words.map(w=>({...w,stage:l.stage,number:l.number,lesson:l.title})));proposals=rows;
   if(selected&&!bank.some(w=>w.id===selected))selected=null;
   if(selected){const w=bank.find(w=>w.id===selected);stage=w.stage;detail(w);}else catalog();
  }catch(err){if(alive()){shell.replaceChildren(heading('원고 관리'),el('p','editor-notice',err.message),button('ghost','다시 불러오기',load),button('ghost','다시 로그인',async()=>{await logoutEditor(config);if(alive())login();}));}}
 }
 function catalog(){
  if(!currentEditor()){login();return;}
  shell.replaceChildren(heading('원고 관리'));
  const tabs=el('div','tb-stages');for(const [id,label] of [['words','어휘 원고'],['history','수정 이력']]){const b=button('tb-stage',label,()=>{tab=id;catalog()});b.setAttribute('aria-pressed',String(tab===id));tabs.append(b);}shell.append(tabs);
  showNotice(shell);
  if(tab==='history'){history();return;}
  const filters=el('div','editor-filters'),input=el('input'),select=el('select');input.type='search';input.placeholder='어휘 또는 뜻 검색';input.setAttribute('aria-label','원고 검색');input.value=query;select.setAttribute('aria-label','편집 학습 단계');
  for(let n=0;n<=5;n++){const option=el('option','',n?n+'단계':'전체 단계');option.value=String(n);select.append(option);}select.value=String(stage);filters.append(input,select);
  const paper=el('section','simple-paper editor-list'),more=button('ghost','더 보기',()=>{limit+=30;draw()});shell.append(filters,paper,more);
  function draw(){paper.replaceChildren();const rows=bank.filter(w=>(!stage||w.stage===stage)&&(!query||w.word.includes(query)||w.definition.includes(query)));
   paper.append(el('p','simple-note',rows.length.toLocaleString('ko-KR')+'개 어휘'));
   const table=el('table','editor-table'),head=el('thead'),hr=el('tr');for(const label of ['단계·회차','어휘','뜻풀이','편집'])hr.append(el('th','',label));head.append(hr);table.append(head);const tbody=el('tbody');
   for(const w of rows.slice(0,limit)){const tr=el('tr');tr.append(el('td','editor-round',w.stage+'단계 '+w.number+'회'),el('td','editor-word',w.word),el('td','editor-definition',w.definition));const td=el('td'),edit=button('tb-icon','✎',()=>{selected=w.id;detail(w)});edit.setAttribute('aria-label',w.word+' 수정');td.append(edit);tr.append(td);tbody.append(tr);}
   table.append(tbody);paper.append(table);more.classList.toggle('hidden',rows.length<=limit);
  }
  input.oninput=()=>{query=input.value.trim();limit=30;draw()};select.onchange=()=>{stage=Number(select.value);limit=30;draw()};draw();
 }
 function detail(w){
  if(!currentEditor()){login();return;}
  selected=w.id;shell.replaceChildren(heading('어휘 수정',()=>{selected=null;catalog()}));
  const paper=el('section','simple-paper editor-detail');paper.append(el('p','simple-note',w.stage+'단계 · '+w.number+'회 · '+w.lesson),el('h2','tb-word',w.word));
  const form=el('form','editor-form'),base=editableContent(w),inputs={};
  for(const [key,label] of fields){const wrap=el('label','editor-field',label),input=['definition','example1','example2','explanation'].includes(key)?el('textarea'):el('input');const value=key==='example1'?base.examples[0]:key==='example2'?base.examples[1]:Array.isArray(base[key])?base[key].join(', '):base[key];
   input.value=value||'';input.required=['pos','definition','example1','example2'].includes(key);input.maxLength=key==='explanation'?12000:key==='pos'?100:key==='hanja'?200:['synonyms','antonyms','related'].includes(key)?20000:4000;if(input.tagName==='TEXTAREA')input.rows=key==='explanation'?5:2;
   input.setAttribute('aria-label',label);if(key==='explanation')input.placeholder='학생에게 직접 설명하듯 작성해 주세요.';inputs[key]=input;wrap.append(input);form.append(wrap);
  }
  const status=showNotice(form),submit=el('button','primary',currentEditor().role==='admin'?'저장 및 반영':'수정 제안');submit.type='submit';form.append(submit);
  form.onsubmit=async e=>{e.preventDefault();if(busy)return;const value=k=>inputs[k].value.trim().normalize('NFC'),array=k=>[...new Set(value(k).split(',').map(s=>s.trim()).filter(Boolean))];
   const content={pos:value('pos'),hanja:value('hanja'),definition:value('definition'),examples:[value('example1'),value('example2')],explanation:value('explanation'),synonyms:array('synonyms'),antonyms:array('antonyms'),related:array('related')};
   if(!validContent(content)){status.textContent='필수 항목과 글자 수를 확인해 주세요.';return;}
   if(JSON.stringify(content)===JSON.stringify(base)){status.textContent='수정된 내용이 없어요.';return;}
   busy=true;submit.disabled=true;status.textContent='저장 중…';
   try{const proposal=await submitProposal(config,w,content);if(currentEditor()?.role==='admin'){try{await decideProposal(config,proposal.id,'approved');refreshBook();notice='수정 원고를 반영했어요.';}catch(err){notice='수정 제안은 저장했지만 반영되지 않았어요. 수정 이력에서 확인해 주세요.';}}else notice='수정 제안을 저장했어요. 관리자 승인 후 반영돼요.';
    selected=null;tab='history';historyFilter=currentEditor()?.role==='admin'&&notice==='수정 원고를 반영했어요.'?'all':'pending';if(alive())await load();
   }catch(err){if(alive())status.textContent=err.message;}finally{busy=false;submit.disabled=false;}
  };
  paper.append(form);shell.append(paper);
 }
 function history(){
  const controls=el('div','editor-filters');const filter=el('select');filter.setAttribute('aria-label','수정 이력 상태');
  for(const [key,label] of [['all','전체'],...Object.entries(statusLabel)]){const op=el('option','',label);op.value=key;filter.append(op);}filter.value=historyFilter;filter.onchange=()=>{historyFilter=filter.value;catalog()};controls.append(filter,button('ghost','새로 고침',load));shell.append(controls);
  const paper=el('section','simple-paper editor-history');shell.append(paper);const rows=proposals.filter(p=>historyFilter==='all'||p.status===historyFilter);
  if(!rows.length){paper.append(el('p','simple-note','해당하는 수정 이력이 없어요.'));return;}
  for(const p of rows){const w=bank.find(w=>w.id===p.word_id),card=el('article','editor-history-row'),header=el('div','editor-history-head');header.append(el('strong','',w?.word||'어휘'),el('span','editor-state',statusLabel[p.status]||p.status));card.append(header,el('p','simple-note',new Date(p.submitted_at).toLocaleString('ko-KR')+' · 기준 버전 '+p.base_revision));
   const details=el('details','editor-history-content'),summary=el('summary','','수정 내용');details.append(summary);
   for(const [key,label] of fields){let v=key==='example1'?p.content.examples[0]:key==='example2'?p.content.examples[1]:p.content[key];if(Array.isArray(v))v=v.join(', ');if(v)details.append(el('p','',label+' · '+v));}
   card.append(details);
   if(p.status==='pending'&&currentEditor()?.role==='admin'){const actions=el('div','editor-actions');for(const [key,label] of [['rejected','반려'],['approved','승인 및 반영']])actions.append(button(key==='approved'?'primary':'ghost',label,async()=>{if(busy)return;busy=true;for(const b of actions.children)b.disabled=true;try{await decideProposal(config,p.id,key);if(key==='approved')refreshBook();notice=key==='approved'?'수정 원고를 반영했어요.':'수정 제안을 반려했어요.';if(alive())await load();}catch(err){notice=err.message;if(alive())catalog();}finally{busy=false;}}));card.append(actions);}
   paper.append(card);
  }
 }
 if(currentEditor())load();else login();
}
