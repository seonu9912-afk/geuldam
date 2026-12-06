import {scrollContentToTop} from '../layout-scroll.js';
import {validateBank,newSession,pickItem,recordAnswer,placement,shouldFinish,startStage,MAX_ITEMS} from './diagnostic-engine.js';
const el=(tag,cls,label)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(label!==undefined)n.textContent=label;return n};
const button=(cls,label,fn)=>{const n=el('button',cls,label);n.type='button';n.onclick=fn;return n};
export function renderDiagnostic(root,{home,learn}={}){
 const shell=el('section','diagnostic-shell');root.replaceChildren(shell);
 let school=null,grade=null,bank=null,session=null,busy=false;
 const alive=()=>shell.parentNode===root;
 const top=scrollContentToTop;
 function panel(title){
  shell.replaceChildren();const p=el('div','diagnostic-card'),h=el('h1','diagnostic-title',title);p.append(h);shell.append(p);return p;
 }
 function setup(){
  const p=panel('어휘력 진단');const label=el('h2','diagnostic-label','현재 몇 학년인가요?');p.append(label);
  const schools=el('div','diagnostic-choices');schools.setAttribute('aria-label','학교급');
  for(const [id,title] of [['elementary','초등학교'],['middle','중학교'],['high','고등학교']]){
   const b=button('diagnostic-choice',title,()=>{school=id;grade=null;setup();shell.querySelector('[data-school="'+id+'"]')?.focus();});b.dataset.school=id;b.setAttribute('aria-pressed',String(school===id));schools.append(b);
  }p.append(schools);
  if(school){const grades=el('div','diagnostic-choices');grades.setAttribute('aria-label','학년');
   for(let i=1;i<=(school==='elementary'?6:3);i++){const b=button('diagnostic-choice',i+'학년',()=>{grade=i;setup();shell.querySelector('[data-grade="'+i+'"]')?.focus();});b.dataset.grade=i;b.setAttribute('aria-pressed',String(grade===i));grades.append(b);}p.append(grades);}
  const start=button('diagnostic-primary','진단 시작하기',begin);start.id='diagnosticStart';start.disabled=!startStage(school,grade)||busy;p.append(start);
 }
 async function begin(){
  if(busy||!startStage(school,grade))return;busy=true;const p=panel('어휘력 진단');p.append(el('p','diagnostic-note','문항을 불러오는 중…'));
  try{const response=await fetch('/diagnostic/bank.json');if(!response.ok)throw Error('missing');bank=validateBank(await response.json());}
  catch{if(alive()){const p=panel('어휘력 진단');p.append(el('p','diagnostic-note','진단 문항을 준비하고 있어요.'),button('diagnostic-primary','어휘 학습',()=>learn?.()),button('diagnostic-secondary','돌아가기',()=>{busy=false;setup()}));}return;}
  if(!alive())return;session=newSession(school,grade);busy=false;question();
 }
 function question(){
  if(shouldFinish(session)){result();return}
  const item=pickItem(bank,session);if(!item){result();return}
  const p=panel('어휘력 진단'),head=el('div','diagnostic-progress');
  head.append(el('span','',session.history.length+1+'번째 문항'));p.append(head);
  const meter=el('progress','diagnostic-meter');meter.max=MAX_ITEMS;meter.value=session.history.length;meter.setAttribute('aria-label','최대 문항 수 기준 진행률');p.append(meter);
  const prompt=el('h2','diagnostic-prompt',item.prompt);prompt.tabIndex=-1;p.append(prompt);
  const opts=el('div','diagnostic-options');let selected=null,submitted=false;
  const next=button('diagnostic-primary','다음',()=>{if(selected===null||submitted)return;submitted=true;recordAnswer(session,item,selected);question();top();});next.disabled=true;
  const choices=item.options.map((label,i)=>({label,i}));for(let j=choices.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[choices[j],choices[k]]=[choices[k],choices[j]];}choices.push({label:'잘 모르겠어요',i:4});
  for(const {label,i} of choices){const b=button('diagnostic-option',label,()=>{selected=i;next.disabled=false;for(const c of opts.children)c.setAttribute('aria-pressed',String(c===b));});b.setAttribute('aria-pressed','false');opts.append(b);}
  p.append(opts,next);prompt.focus({preventScroll:true});
 }
 function result(){
  const r=placement(session),p=panel('진단 결과');
  p.append(el('p','diagnostic-note','추천 학습 단계'),el('strong','diagnostic-result',r.stage+'단계'));
  if(!r.clear)p.append(el('p','diagnostic-note','추천 단계는 잠정적인 결과예요. 인접 단계의 어휘도 함께 확인해 보세요.'));
  p.append(button('diagnostic-primary',r.stage+'단계 학습 시작하기',()=>learn?.(r.stage)),button('diagnostic-secondary','다른 단계 선택하기',()=>learn?.()),button('diagnostic-secondary','홈으로',()=>home?.()),el('p','diagnostic-disclaimer','학습 단계 선택을 돕기 위한 참고용 검사이며 표준화된 검사가 아닙니다.'));
 }
 setup();
}
