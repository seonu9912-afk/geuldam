import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {validateTextbook,loadTextbook} from '../../src/learning/textbook.js';
const directory=new URL('../../public/textbook/',import.meta.url);
const read=name=>JSON.parse(readFileSync(new URL(name,directory),'utf8'));
describe('fifth review manuscript',()=>{
 it('loads all 280 lessons, 3109 unique IDs and 31 authored explanations',async()=>{
  const data=await loadTextbook(async path=>({ok:true,json:async()=>read(path.split('/').at(-1))}));
  expect(validateTextbook(data)).toBe(data);
  expect(data.lessons.length).toBe(280);
  const words=data.lessons.flatMap(l=>l.words);
  expect(words.length).toBe(3109);expect(new Set(words.map(w=>w.id)).size).toBe(3109);
  expect(words.filter(w=>w.explanation?.trim()).length).toBe(31);
  expect(words.every(w=>w.status==='검토 중')).toBe(true);
  expect(data.lessons.every(l=>l.target===l.words.length)).toBe(true);
 });
});
