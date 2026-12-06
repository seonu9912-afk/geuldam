import {describe,it,expect} from 'vitest';
import {validateEditorConfig,editableContent,validContent,mergePublished,currentEditor,loginEditor,logoutEditor,submitProposal,decideProposal,publishedEdits} from '../../src/learning/editor-api.js';
const config=validateEditorConfig({enabled:true,url:'https://test-project.supabase.co',publishableKey:'sb_publishable_test'});
const w={id:'tb-1',word:'정수리',order:1,pos:'명사',definition:'머리의 꼭대기.',examples:['정수리를 만졌다.','정수리에 빛이 닿았다.'],hanja:'',synonyms:[],antonyms:[],related:[],explanation:''};
const book={mode:'release',lessons:[{id:'one',words:[w]}]};
const updated={...editableContent(w),explanation:'머리 맨 위의 가운데 부분이에요.'};
const json=(data,status=200)=>({ok:status>=200&&status<300,status,json:async()=>data});
const login=role=>async(url,options)=>{
 if(url.includes('/token?'))return json({access_token:'test-token',expires_in:3600,user:{id:'u1'}});
 if(url.includes('/eohwi_editors')){expect(options.headers.Authorization).toBe('Bearer test-token');return json(role?[{role}]:[]);}
 throw Error('unexpected request');
};
describe('manuscript editing API',()=>{
 it('accepts only HTTPS project publishable keys, not secrets',()=>{
  expect(validateEditorConfig({enabled:false})).toBeNull();
  expect(()=>validateEditorConfig({enabled:true,url:'https://example.com',publishableKey:'sb_publishable_test'})).toThrow();
  expect(()=>validateEditorConfig({enabled:true,url:'https://test-project.supabase.co',publishableKey:'sb_secret_test'})).toThrow();
 });
 it('merges approved content without modifying stable IDs or original data',()=>{
  const edited=mergePublished(book,[{word_id:w.id,revision:1,content:updated}]);
  expect(edited.lessons[0].words[0]).toMatchObject({id:w.id,word:w.word,revision:1,explanation:updated.explanation});
  expect(book.lessons[0].words[0].explanation).toBe('');
  expect(()=>mergePublished(book,[{word_id:'unknown',revision:1,content:updated}])).toThrow();
  expect(validContent({...updated,examples:['','']})).toBe(false);
  expect(validContent({...updated,word:'changed'})).toBe(false);
 });
 it('rejects unauthorized users and lets collaborators submit but not approve',async()=>{
  await expect(loginEditor(config,'x@example.invalid','password',login(null))).rejects.toThrow();
  expect(currentEditor()).toBeNull();
  await loginEditor(config,'x@example.invalid','password',login('editor'));
  const proposal=await submitProposal(config,w,updated,async(url,options)=>{
   expect(options.headers.Authorization).toBe('Bearer test-token');
   expect(JSON.parse(options.body)).toEqual({word_id:w.id,base_revision:0,content:updated});return json([{id:'p1',status:'pending'}],201);
  });
  expect(proposal.status).toBe('pending');
  await expect(decideProposal(config,'p1','approved',async()=>{throw Error('must not send')})).rejects.toThrow('관리자 권한');
  await logoutEditor(config,async()=>json(null,204));expect(currentEditor()).toBeNull();
 });
 it('requires an authenticated admin and verifies a single approved row',async()=>{
  await loginEditor(config,'x@example.invalid','password',login('admin'));
  const result=await decideProposal(config,'p1','approved',async(url,options)=>{
   expect(url).toContain('status=eq.pending');expect(options.method).toBe('PATCH');expect(JSON.parse(options.body)).toEqual({status:'approved'});return json([{id:'p1',status:'approved',approved_revision:1}]);
  });expect(result.approved_revision).toBe(1);
  await expect(decideProposal(config,'p1','approved',async()=>json([]))).rejects.toThrow();
  await logoutEditor(config,async()=>json(null,204));
 });
 it('reads every approved page, including a server-imposed smaller page limit',async()=>{
  const rows=await publishedEdits(config,async(url,options)=>{
   expect(options.headers.Authorization).toBeUndefined();const offset=Number(new URL(url).searchParams.get('offset'));return json(offset<3?[{word_id:'w'+offset}]:[]);
  });expect(rows).toHaveLength(3);
 });
});
