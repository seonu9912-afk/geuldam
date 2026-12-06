// The browser uses only a project publishable key. Authorization is enforced by database RLS.
const FIELDS=['pos','hanja','definition','examples','explanation','synonyms','antonyms','related'];
let session=null;
export function validateEditorConfig(value){
 if(!value?.enabled)return null;
 const url=new URL(value.url);
 if(url.protocol!=='https:'||!/^([a-z0-9-]+)\.supabase\.co$/.test(url.hostname)||url.pathname!=='/'||url.search||url.hash||url.username||url.password||url.port||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(value.publishableKey||''))throw Error('편집 연결 설정 오류');
 return {url:url.origin,key:value.publishableKey};
}
export async function editorConfig(fetcher=globalThis.fetch){
 const response=await fetcher('/editor-config.json',{cache:'no-store'});
 if(response.status===404)return null;
 if(!response.ok)throw Error('편집 연결 설정을 읽지 못했습니다.');
 return validateEditorConfig(await response.json());
}
export function editableContent(w){
 return {pos:w.pos||'',hanja:w.hanja||'',definition:w.definition||'',examples:[...(w.examples||[])],explanation:w.explanation||'',synonyms:[...(w.synonyms||[])],antonyms:[...(w.antonyms||[])],related:[...(w.related||[])]};
}
export function validContent(c){
 const size=(x,min,max)=>typeof x==='string'&&x.trim().length>=min&&x.length<=max;
 if(!c||Object.keys(c).length!==FIELDS.length||!FIELDS.every(k=>Object.hasOwn(c,k)))return false;
 return size(c.pos,1,100)&&size(c.hanja,0,200)&&size(c.definition,1,4000)&&size(c.explanation,0,12000)&&Array.isArray(c.examples)&&c.examples.length===2&&c.examples.every(x=>size(x,1,4000))&&['synonyms','antonyms','related'].every(k=>Array.isArray(c[k])&&c[k].length<=100&&c[k].every(x=>size(x,1,200)));
}
export function mergePublished(book,rows){
 const byId=new Map(),known=new Set(book.lessons.flatMap(l=>l.words.map(w=>w.id)));
 for(const row of rows){
  if(!known.has(row.word_id)||byId.has(row.word_id)||!Number.isInteger(row.revision)||row.revision<1||!validContent(row.content))throw Error('승인 원고 데이터 오류');
  byId.set(row.word_id,row);
 }
 return {...book,lessons:book.lessons.map(l=>({...l,words:l.words.map(w=>{const r=byId.get(w.id);return r?{...w,...editableContent(r.content),revision:r.revision}:w;})}))};
}
export function currentEditor(){if(!session||session.expiresAt<=Date.now()){session=null;return null;}return {role:session.role,userId:session.userId};}
function activeToken(){if(!currentEditor())throw Error('다시 로그인해 주세요.');return session.token;}
async function request(config,path,{method='GET',body,token,prefer,fetcher=globalThis.fetch}={}){
 const headers={apikey:config.key,Accept:'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 if(body!==undefined)headers['Content-Type']='application/json';
 if(prefer)headers.Prefer=prefer;
 const res=await fetcher(config.url+path,{method,headers,cache:'no-store',body:body===undefined?undefined:JSON.stringify(body)});
 if(!res.ok){const error=new Error(res.status===401?'로그인이 만료되었어요.':res.status===403?'이 작업을 수행할 권한이 없어요.':res.status===409?'다른 변경 사항이 먼저 반영되었어요. 다시 불러와 주세요.':'저장 또는 조회에 실패했어요.');error.status=res.status;throw error;}
 if(res.status===204)return null;
 return res.json();
}
export async function loginEditor(config,email,password,fetcher=globalThis.fetch){
 session=null;
 const result=await request(config,'/auth/v1/token?grant_type=password',{method:'POST',body:{email,password},fetcher});
 if(!result?.access_token||!result.user?.id||!Number.isFinite(result.expires_in))throw Error('로그인 응답 오류');
 const roles=await request(config,'/rest/v1/eohwi_editors?select=role&user_id=eq.'+encodeURIComponent(result.user.id),{token:result.access_token,fetcher});
 if(!Array.isArray(roles)||roles.length!==1||!['admin','editor'].includes(roles[0].role))throw Error('원고 편집 권한이 없는 계정이에요.');
 session={token:result.access_token,userId:result.user.id,role:roles[0].role,expiresAt:Date.now()+result.expires_in*1000};
 return currentEditor();
}
export async function logoutEditor(config,fetcher=globalThis.fetch){
 const token=session?.token;session=null;
 if(token)try{await request(config,'/auth/v1/logout?scope=local',{method:'POST',token,fetcher});}catch{}
}
async function pages(config,path,{token,fetcher=globalThis.fetch,limit=500,max=10000}={}){
 const rows=[];
 for(let offset=0;offset<=max;){
  const next=await request(config,path+'&limit='+limit+'&offset='+offset,{token,fetcher});
  if(!Array.isArray(next))throw Error('목록 응답 오류');
  if(!next.length)return rows;
  rows.push(...next);offset+=next.length;
  if(rows.length>max)throw Error('목록이 너무 큽니다.');
 }
 throw Error('목록이 너무 큽니다.');
}
export function publishedEdits(config,fetcher=globalThis.fetch){return pages(config,'/rest/v1/eohwi_word_updates?select=word_id,revision,content&order=word_id.asc',{fetcher,max:10000});}
export function listProposals(config,fetcher=globalThis.fetch){return pages(config,'/rest/v1/eohwi_word_proposals?select=id,word_id,base_revision,content,status,submitted_at,decided_at,approved_revision&order=submitted_at.desc,id.desc',{token:activeToken(),fetcher});}
export async function submitProposal(config,word,content,fetcher=globalThis.fetch){
 if(!validContent(content)||!word?.id||!Number.isInteger(word.revision??0))throw Error('필수 항목을 확인해 주세요.');
 const rows=await request(config,'/rest/v1/eohwi_word_proposals?select=id,status',{method:'POST',body:{word_id:word.id,base_revision:word.revision??0,content},token:activeToken(),prefer:'return=representation',fetcher});
 if(!Array.isArray(rows)||rows.length!==1||rows[0].status!=='pending')throw Error('제안 저장을 확인하지 못했어요.');
 return rows[0];
}
export async function decideProposal(config,id,status,fetcher=globalThis.fetch){
 if(currentEditor()?.role!=='admin'||!['approved','rejected'].includes(status))throw Error('관리자 권한이 필요해요.');
 const rows=await request(config,'/rest/v1/eohwi_word_proposals?id=eq.'+encodeURIComponent(id)+'&status=eq.pending&select=id,status,approved_revision',{method:'PATCH',body:{status},token:activeToken(),prefer:'return=representation',fetcher});
 if(!Array.isArray(rows)||rows.length!==1||rows[0].status!==status)throw Error('이미 처리되었거나 권한이 변경되었어요.');
 return rows[0];
}
