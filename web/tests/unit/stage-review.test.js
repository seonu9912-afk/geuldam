import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {classifyVocabulary} from '../../src/learning/curriculum-classifier.js';
import {TAXONOMY} from '../../src/learning/curriculum.js';
const read=(path)=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const r=(id,word,definition,field='일반어')=>({id,word,definition,field,origin:'',grade:5,word_type:'한자어',homonym:'0',pos:'명사'});
describe('stage redistribution',()=>{it('distinguishes educational anchors and preserves review reasons',()=>{const rows=[r(1,'가성비','가격 대비 성능의 비율.'),r(2,'관성','운동 상태를 지속하려는 성질.','전문어(물리)'),r(3,'외부효과','시장에 나타나는 경제적 효과.','전문어(경제)'),r(4,'가공인물','꾸며 낸 인물.'),r(5,'경험주의','인식의 바탕이 경험이라고 보는 이론.','전문어(철학)'),r(6,'다뉴세문경','청동기 시대의 유물.','전문어(역사)')];const result=classifyVocabulary(rows);expect(result.out.map(x=>x[1])).toEqual([3,4,5,5,5,4]);expect(result.out[3][2]).toBe(2);expect(result.out.every(x=>typeof x[5]==='string')).toBe(true);expect(result.summary.grade5Stages.reduce((a,b)=>a+b,0)).toBe(rows.length);});});

it('protects foundational curriculum vocabulary from automatic high-school promotion',()=>{const r=(id,word,definition,field)=>({id,word,definition,field,origin:'',grade:5,word_type:'한자어',homonym:'0',pos:'명사'});const rows=[r(1,'진분수','분자가 분모보다 작은 분수.','전문어(수학)'),r(2,'단락','내용상 하나의 단위를 이루는 글의 부분.','일반어'),r(3,'메탄','탄소와 수소로 이루어진 화합물.','전문어(화학)')];const result=classifyVocabulary(rows);expect(result.out[0][1]).toBe(3);expect(result.out[1][1]).toBe(3);expect(result.out[2][1]).toBe(4);});

it('applies v1.5 semantic review: expands high-school vocabulary, fixes homonym collisions, and respects teacher ratings',()=>{
 const records=[];for(let n=1;n<=5;n++)records.push(...read('../../public/curriculum/grade-'+n+'.json'));
 const byId=new Map(records.map(x=>[x[0],x]));
 const summary=read('../../public/curriculum/summary.json');
 expect(summary.stages.reduce((a,b)=>a+b,0)).toBe(40000);
 expect(summary.stages[4]).toBeGreaterThanOrEqual(3000);
 expect(summary.teacherAgreement).toBeGreaterThanOrEqual(26);
 // Homonym / curated-topic collision fixes
 expect(byId.get(2441)[1]).toBe(1);   // 선물(3) gift
 expect(byId.get(1091)[1]).toBe(1);   // 대화(6) everyday conversation
 expect(byId.get(9615)[1]).toBe(3);   // 번역 language translation
 expect(byId.get(18719)[1]).toBe(3);  // 양력(2) solar calendar
 expect(byId.get(19579)[1]).toBe(4);  // 유연성(2) physical flexibility
 expect(byId.get(21457)[1]).toBe(4);  // 추상화(2) abstract painting
 expect(byId.get(21457)[3].some(([,t])=>TAXONOMY[t].subject==='미술')).toBe(true);
 expect(byId.get(24398)[1]).toBe(4);  // 공채(3) open recruitment
 expect(byId.get(25370)[1]).toBe(4);  // 기표(2) marking a ballot
 expect(byId.get(30322)[1]).toBe(4);  // 사채(1) private loan
 // Teacher rating alignment
 expect(byId.get(24754)[1]).toBe(4);  // 구비하다 (teacher=4)
 // False-positive demotions
 expect(byId.get(35443)[1]).toBe(3);  // 전기장판
 expect(byId.get(27393)[1]).toBe(2);  // 라(1) musical note
 // Genuine Stage 5 semantic promotions & homonym traps preserved in Stage 4
 for(const id of [13242,26440,24396,26531,31424,37377,23255,31262])expect(byId.get(id)[1]).toBe(5);
 for(const id of [27990,30734,31388,31647])expect(byId.get(id)[1]).toBe(4);
});
