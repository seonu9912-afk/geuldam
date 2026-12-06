import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {validateExpressions,expressionGroups,expressionRows,expressionGameBank} from '../../src/learning/expressions.js';
const source=JSON.parse(readFileSync(new URL('../../public/expressions/manuscript.json',import.meta.url),'utf8'));
describe('complete expression manuscript',()=>{
 it('preserves all 400 original numbered entries and ten topics per type',()=>{
  expect(validateExpressions(source)).toBe(source);
  const rows=expressionRows(source);expect(rows).toHaveLength(400);expect(new Set(rows.map(w=>w.id)).size).toBe(400);
  expect(rows.every(w=>w.status==='검토 중')).toBe(true);
  for(const kind of ['proverb','idiom']){
   const groups=expressionGroups(source,kind);expect(groups).toHaveLength(10);expect(groups.every(g=>g.words.length===20)).toBe(true);
   const pool=expressionGameBank(source,kind);expect(pool).toHaveLength(200);
   for(const q of pool)expect((q.a+q.b).replace(/\s/g,'')).toBe(q.word.replace(/\s/g,''));
   expect(expressionGameBank(source,kind,groups[0].topic)).toHaveLength(20);
  }
  expect(source.proverb[0]).toMatchObject({number:'P-001',word:'천 리 길도 한 걸음부터'});
  expect(source.idiom[0]).toMatchObject({number:'I-001',word:'고진감래',hanja:'苦盡甘來'});
  expect(source.idiom.filter(w=>[...w.hanja].length!==4)).toHaveLength(8);
 });
 it('rejects missing core content and duplicate IDs',()=>{
  const broken=structuredClone(source);broken.proverb[0].example1='';expect(()=>validateExpressions(broken)).toThrow();
  const dup=structuredClone(source);dup.idiom[0].id=dup.proverb[0].id;expect(()=>validateExpressions(dup)).toThrow();
 });
});
