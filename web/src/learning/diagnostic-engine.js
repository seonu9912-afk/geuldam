// Rule-based placement, not a standardized or calibrated CAT.
export const MIN_ITEMS=25,MAX_ITEMS=40;
const validText=x=>typeof x==='string'&&x.trim().length>0;
export function startStage(school,grade){
 if(!Number.isInteger(grade)||grade<1||grade>(school==='elementary'?6:3))return null;
 return school==='elementary'?Math.ceil(grade/2):school==='middle'?3:school==='high'?4:null;
}
export function validateBank(data){
 if(data?.schemaVersion!==1||data.mode!=='release'||!validText(data.version)||!Array.isArray(data.items))throw Error('unpublished bank');
 const ids=new Set(),words=new Set(),counts=[0,0,0,0,0,0];
 for(const q of data.items){
  if(!validText(q.id)||ids.has(q.id)||!validText(q.wordId)||words.has(q.wordId)||!Number.isInteger(q.stage)||q.stage<1||q.stage>5||!validText(q.area)||!validText(q.type)||!validText(q.prompt)||!Array.isArray(q.options)||q.options.length!==4||!q.options.every(validText)||new Set(q.options.map(x=>x.trim())).size!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3)throw Error('invalid item');
  ids.add(q.id);words.add(q.wordId);counts[q.stage]++;
 }
 if(counts.slice(1).some(n=>n<MAX_ITEMS))throw Error('insufficient bank');
 return data;
}
export function newSession(school,grade){
 const stage=startStage(school,grade);if(!stage)throw Error('invalid grade');
 return {stage,history:[],run:0,runCorrect:null};
}
export function pickItem(bank,session,rng=Math.random){
 const used=new Set(session.history.map(h=>h.id));
 const prev=session.history.filter(h=>h.stage===session.stage);
 const count=(key,val)=>prev.filter(h=>h[key]===val).length;
 const pool=bank.items.filter(q=>q.stage===session.stage&&!used.has(q.id));
 if(!pool.length)return null;
 const score=q=>count('area',q.area)+count('type',q.type);
 const low=Math.min(...pool.map(score)),eligible=pool.filter(q=>score(q)===low);
 return eligible[Math.min(eligible.length-1,Math.floor(rng()*eligible.length))];
}
export function recordAnswer(session,item,choice){
 if(item.stage!==session.stage||session.history.some(h=>h.id===item.id)||!Number.isInteger(choice)||choice<0||choice>4)throw Error('invalid response');
 const correct=choice===item.answer;
 session.history.push({id:item.id,stage:item.stage,area:item.area,type:item.type,correct,unknown:choice===4});
 session.run=session.runCorrect===correct?session.run+1:1;session.runCorrect=correct;
 const move=correct&&session.run>=3?1:!correct&&session.run>=2?-1:0;
 if(move){session.stage=Math.max(1,Math.min(5,session.stage+move));session.run=0;session.runCorrect=null;}
 return session;
}
export function placement(session){
 const stats=Array.from({length:5},(_,i)=>{const a=session.history.filter(h=>h.stage===i+1);return {stage:i+1,n:a.length,correct:a.filter(h=>h.correct).length};});
 // Recommend the first adequately sampled stage that is not yet mastered.
 // At least 6 independent items per relevant stage; 80% is a provisional mastery rule.
 const mastered=s=>s.n>=6&&s.correct/s.n>=.8;
 const adequate=s=>s.n>=6;
 const highest=stats.filter(mastered).at(-1)?.stage??0;
 const stage=Math.min(5,highest+1);
 const target=stats[stage-1];
 const contradictory=stats.some(s=>s.stage<highest&&adequate(s)&&!mastered(s));
 const clear=highest===5?!contradictory:adequate(target)&&!mastered(target)&&!contradictory;
 return {stage:clear?stage:Math.max(1,Math.min(5,session.stage)),clear,stats};
}
export function shouldFinish(session){
 if(session.history.length>=MAX_ITEMS)return true;
 if(session.history.length<MIN_ITEMS)return false;
 return placement(session).clear;
}
