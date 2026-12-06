import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync, readdirSync, renameSync, existsSync, mkdtempSync, rmSync} from 'node:fs';
import {join, dirname, basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {sensesOf} from '../src/learning/curriculum-classifier.js';
import {TAXONOMY, TEACHER_RATINGS} from '../src/learning/curriculum.js';

const script = fileURLToPath(import.meta.url);
const web = join(dirname(script), '..');
const dir = join(web, 'data/editorial');
const batchDir = join(dir, 'batches');
const read = path => readFileSync(path, 'utf8');
const json = path => JSON.parse(read(path));
const pretty = value => JSON.stringify(value, null, 2) + '\n';
const print = value => process.stdout.write(pretty(value));
const ensure = (condition, message) => assert.ok(condition, message);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const stageOK = value => Number.isInteger(value) && value >= 1 && value <= 5;
const key = (id, index, stage) => [id, index, stage].join('/');
const slug = value => typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(value);
const stages = json(join(dir, 'curriculum.json'));
const topics = new Map();
const baseline = json(join(dir, 'baseline.json'));
const alternate = new Map(read(join(dir,'alternate-stages.tsv')).trim().split('\n').slice(1).map(l => l.split('\t').map(Number)));
const legacy = json(join(web,'data/curriculum/stage4-core-draft.json'));
const draftWords = new Map();
const teacherWords = new Map();
function append(map, id, entry) {
  if (!map.has(id)) map.set(id, []);
  map.get(id).push(entry);
}
for (const l of legacy.lessons) for (const item of l.items) {
  if (item.sourceId) append(draftWords,item.sourceId,{lesson:l.id,word:item.headword,focus:item.meaningHint});
}
for (const record of TEACHER_RATINGS) append(teacherWords,record.word,{source:'단계 평정', ...record});
for (const r of legacy.reviewDecisions) for (const decision of ['selected','excluded','hold']) {
  for (const word of r[decision]) append(teacherWords,word,{source:'4단계 핵심어 판정',round:r.round,decision});
}

const rows = new Map();
const classifications = new Map();
const senses = new Map();
const gradeCounts = [0,0,0,0,0];
for (let grade=1; grade<=5; grade++) {
  for (const row of json(join(web,'public/grades/grade-'+grade+'.json'))) {
    ensure(!rows.has(row.id) && row.grade===grade, '원본 ID/등급 '+row.id);
    rows.set(row.id,row);
    senses.set(row.id,sensesOf(row));
  }
  for (const record of json(join(web,'public/curriculum/grade-'+grade+'.json'))) {
    ensure(!classifications.has(record[0]) && stageOK(record[1]),'분류 ID/단계 '+record[0]);
    classifications.set(record[0],record);
    gradeCounts[record[1]-1]++;
  }
}
const facts = {sourceWords:rows.size,sourceSenses:0,linkedWords:0,sourceLinks:0,linkedTopics:0,baselineStages:gradeCounts};
const linkedTopics = new Set();
for (const [id] of rows) {
  const record = classifications.get(id);
  ensure(record, '분류 누락 '+id);
  facts.sourceSenses += senses.get(id).length;
  facts.linkedWords += Number(record[3].length>0);
  for (const [i,t] of record[3]) {
    ensure(senses.get(id)[i] && TAXONOMY[t], '원본 분류 연결 '+id);
    linkedTopics.add(t);
    facts.sourceLinks++;
  }
}
facts.linkedTopics = linkedTopics.size;
ensure(classifications.size===rows.size && rows.size===40000,'원본 범위');
ensure(alternate.size===baseline.alternateStageDifferences && [...alternate].every(([id,v])=>rows.has(id)&&stageOK(v)&&v!==classifications.get(id)[1]),'브랜치 단계 대조표');
for (const [path,hash] of Object.entries(baseline.hashes)) {
  ensure(createHash('sha256').update(readFileSync(join(web,path))).digest('hex')===hash, '기준 원본 변경 '+path);
}

for (const [si,s] of stages.entries()) {
  ensure(s.stage===si+1 && s.areas.length===[5,6,6,6,5][si],'교육과정 영역 '+s.stage);
  let lesson=0, count=0;
  for (const [ai,area] of s.areas.entries()) {
    let areaLessons=0;
    for (const t of area.topics) {
      count++;
      ensure(t.id==='S'+s.stage+'-T'+String(count).padStart(2,'0') && !topics.has(t.id),'주제 ID '+t.id);
      ensure([t.title,t.scope,t.boundary].every(nonempty) && t.searchSeeds.length && t.searchSeeds.every(nonempty),'주제 정의 '+t.id);
      ensure(Number.isInteger(t.lessons) && t.lessons>0,'회차 계획 '+t.id);
      topics.set(t.id,{...t,area:area.title,stage:s.stage,firstLesson:lesson+1,per:s.wordsPerLesson});
      lesson+=t.lessons; areaLessons+=t.lessons;
    }
    if(s.stage===4) ensure(areaLessons===[12,20,16,16,12,4][ai],'중학교 영역 회차 '+area.title);
  }
  ensure(s.anchors.length>0 && s.anchors.every(a=>rows.get(a.sourceId)?.word===a.word && senses.get(a.sourceId)?.[a.senseIndex]),'기준 어휘 '+s.stage);
  ensure(count===[18,21,22,35,24][si] && lesson===s.lessonTarget && lesson===[40,40,40,80,80][si] && s.wordsPerLesson===[6,8,10,15,15][si] && s.wordTarget===lesson*s.wordsPerLesson,'단계 목표 '+s.stage);
}
ensure(stages.length===5 && topics.size===120,'교육과정 단계/주제');
const batches = readdirSync(batchDir).filter(f=>f.endsWith('.json')).sort().map(f=>{
  const b=json(join(batchDir,f));
  ensure(f===b.id+'.json' && slug(b.id) && nonempty(b.owner),'작업 묶음 이름 '+f);
  return b;
});
const claims = new Map(), reviews = new Map(), finalRows = new Map(), selected = new Map(), lessons = new Map(), placements = new Map();
const headwords = new Map();
const holds = [];
for (const b of batches) {
  ensure(['in-review','verified'].includes(b.state) && b.sourceIds.length>=1 && b.sourceIds.length<=200,'작업량/상태 '+b.id);
  const owned=new Set(b.sourceIds);
  for(const id of b.sourceIds){
    ensure(rows.has(id) && !claims.has(id),'중복 선점 또는 원본 없음 '+id);
    claims.set(id,b.id);
  }
  const covered=new Set();
  for (const r of b.reviews) {
    const {sourceId:id,senseIndex:i,stage,topic,decision}=r;
    const k=key(id,i,stage);
    ensure(owned.has(id) && Number.isInteger(i) && i>=0 && senses.get(id)[i],'학습 뜻 '+k);
    ensure(stageOK(stage) && (topic===null ? decision!=='선정' : topics.get(topic)?.stage===stage),'대표 주제 '+k);
    ensure(['선정','제외','보류'].includes(decision) && nonempty(r.reason) && !reviews.has(k),'판정 '+k);
    ensure((r.otherTopics??[]).every(t=>topics.has(t)&&t!==topic) && new Set(r.otherTopics??[]).size===(r.otherTopics??[]).length,'복수 주제 '+k);
    reviews.set(k,r); covered.add(id);
    if (b.state!=='verified') continue;
    append(finalRows,id,r);
    if(decision==='보류') holds.push({batch:b.id,...r});
    if(decision==='선정'){
      const word=rows.get(id).word;
      append(headwords,word,r);
      selected.set(k,r);
    }
  }
  if(b.state==='verified') ensure(covered.size===owned.size,'판정 누락 '+b.id);
}
for(const [word,rs] of headwords) if(rs.length>1) {
  for(const r of rs) ensure(nonempty(r.repeatReason),'표제어 반복 근거 필요 '+word);
}
for(const b of batches) for(const l of b.lessons) {
  const t=topics.get(l.topic);
  ensure(t && Number.isInteger(l.slot) && l.slot>=1 && l.slot<=t.lessons && nonempty(l.title),'회차 정보 '+l.topic);
  const lid=l.topic+'/'+l.slot;
  ensure(!lessons.has(lid) && l.items.length===t.per,'회차 중복/분량 '+lid);
  for(const item of l.items){
    ensure(Array.isArray(item)&&item.length===2,'학습 참조 '+lid);
    const k=key(...item,t.stage);
    const r=reviews.get(k);
    ensure(r?.decision==='선정' && r.topic===l.topic && !placements.has(k),'중복 또는 선정되지 않은 배치 '+k);
    if(b.state==='verified') ensure(selected.has(k),'미검증 판정 편성 '+k);
    placements.set(k,lid);
  }
  lessons.set(lid,{topic:l.topic,stage:t.stage,lesson:t.firstLesson+l.slot-1,title:l.title,items:l.items,verified:b.state==='verified'});
}
const textbook=[...lessons.values()].filter(l=>l.verified).sort((a,b)=>a.stage-b.stage || a.lesson-b.lesson).map(({verified,...l})=>l);
const formed = new Set(textbook.flatMap(l=>l.items.map(it=>key(...it,l.stage))));
const statsFor = ts => {
  const good=ts.filter(r=>r.decision==='선정'), waiting=ts.filter(r=>r.decision==='보류');
  return {reviewedWords:new Set(ts.map(r=>r.sourceId)).size,selected:good.length,excluded:ts.filter(r=>r.decision==='제외').length,held:waiting.length};
};
const verified=[...finalRows.values()].flat();
const decisionCounts=statsFor(verified);
const completed=ts=>ts.filter(t=>t.compiled===t.target).length;
const percent=(a,b)=>Number((a*100/b).toFixed(2));
const byTopic=[...topics.values()].map(t=>{
  const subset=verified.filter(r=>r.topic===t.id);
  const units=textbook.filter(l=>l.topic===t.id);
  return {id:t.id,title:t.title,...statsFor(subset),lessons:units.length,lessonTarget:t.lessons,compiled:units.length*t.per,target:t.lessons*t.per};
});
const stageStats=stages.map(s=>{
  const subset=byTopic.filter(t=>topics.get(t.id).stage===s.stage);
  const units=textbook.filter(l=>l.stage===s.stage);
  const reviewedFromBaseline=[...finalRows.keys()].filter(id=>classifications.get(id)[1]===s.stage).length;
  return {stage:s.stage,...statsFor(verified.filter(r=>r.stage===s.stage)),reviewedFromBaseline,reviewPercent:percent(reviewedFromBaseline,gradeCounts[s.stage-1]),completedTopics:completed(subset),topics:subset.length,compiled:units.length*s.wordsPerLesson,target:s.wordTarget,compilationPercent:percent(units.length*s.wordsPerLesson,s.wordTarget)};
});
const progress={...facts,...decisionCounts,reviewDecisions:verified.length,changedStageWords:new Set(verified.filter(r=>r.stage!==classifications.get(r.sourceId)[1]).map(r=>r.sourceId)).size,
  pendingWords:rows.size-finalRows.size,claimedUnverified:claims.size-finalRows.size,reviewPercent:percent(finalRows.size,rows.size),completedTopics:completed(byTopic),compiledLessons:textbook.length,compiled:formed.size,wordTarget:stages.reduce((sum,s)=>sum+s.wordTarget,0),compilationPercent:percent(formed.size,stages.reduce((sum,s)=>sum+s.wordTarget,0)),validationErrors:0,byStage:stageStats,byTopic};
const byWord=new Map();
for(const [id,r] of rows) append(byWord,r.word,id);
const teacherReferences=[...teacherWords].map(([word,records])=>({word,records,candidateIds:byWord.get(word)??[]}));
const draftStatus=legacy.lessons.map(l=>({legacyLesson:l.id,items:l.items.map(it=>({word:it.headword,sourceId:it.sourceId??null,decisions:(finalRows.get(it.sourceId)??[]).map(r=>({decision:r.decision,stage:r.stage,topic:r.topic,senseIndex:r.senseIndex})),status:!it.sourceId?'원본 대조 대기':finalRows.has(it.sourceId)?'판정 연결':'미검토'}))}));
function readingReport() {
  const lines=['# 오늘의 어휘력 편찬 현황','',
    `원본 ${facts.sourceWords.toLocaleString('ko-KR')}개 중 ${finalRows.size.toLocaleString('ko-KR')}개의 대표 학습 뜻과 단계를 검토했다. 선정 ${decisionCounts.selected}건, 제외 ${decisionCounts.excluded}건, 보류 ${decisionCounts.held}건이다. 단계를 조정한 원본은 ${progress.changedStageWords}개다.`,
    '',`회차 편성은 ${textbook.length}/280회, ${formed.size}/${progress.wordTarget}개(${progress.compilationPercent}%)다. 목표 회차를 채운 주제는 ${progress.completedTopics}/120개다. 마지막 구조 검증 오류는 0건이다.`,
    '','| 단계 | 원본 검토율¹ | 선정 | 제외 | 보류 | 편성 / 목표 | 완료 주제 |','|---|---:|---:|---:|---:|---:|---:|'];
  for(const s of stageStats) lines.push(`| ${s.stage} | ${s.reviewPercent}% | ${s.selected} | ${s.excluded} | ${s.held} | ${s.compiled} / ${s.target} | ${s.completedTopics} / ${s.topics} |`);
  lines.push('','¹ 검토율의 분모는 종전 분류 단계별 원본 수다. 선정·제외·보류는 이번 판정 단계별 의미 건수다. 고등학교 분량은 잠정안이다.',
    '','## 편성한 회차','','| 단계 | 회차 | 학습 주제 | 학습 흐름 | 어휘 |','|---|---:|---|---|---|');
  for(const l of textbook) lines.push(`| ${l.stage} | ${l.lesson} | ${topics.get(l.topic).title} | ${l.title} | ${l.items.map(([id])=>rows.get(id).word).join(' · ')} |`);
  return lines.join('\n')+'\n';
}
const reports = new Map([['PROGRESS.md',readingReport()]]);
const derived = new Map([['textbook.json',textbook],['progress.json',progress],['holds.json',holds],['teacher-references.json',teacherReferences],['legacy-reconciliation.json',draftStatus]]);

function candidates(topic, limit, query='') {
  const t=topic ? topics.get(topic) : null;
  if(topic) ensure(t,'알 수 없는 주제 '+topic);
  const terms=t?[...t.searchSeeds,...t.title.split(/과 |와 | 및 | /).filter(x=>x.length>1)]:[];
  const out=[];
  for(const [id,r] of rows) {
    if(claims.has(id)) continue;
    const record=classifications.get(id);
    const targets=record[3].map(([i,j])=>[i,TAXONOMY[j].id]);
    const legacyLabels=targets.map(x=>x[1]).join(' ');
    if(query && ![r.word,r.definition,legacyLabels,r.origin].some(x=>x?.includes(query))) continue;
    const exact=terms.includes(r.word);
    const inSense=terms.filter(term=>r.definition.includes(term));
    const inTax=terms.filter(term=>legacyLabels.includes(term));
    if(t && !exact && !inSense.length && !inTax.length) continue;
    const score=(exact?100:0)+Math.min(inSense.length,3)*6+Math.min(inTax.length,3)*3+(t?.stage===record[1]?8:0)+(teacherWords.has(r.word)?15:0)+(draftWords.has(id)?10:0)+(alternate.has(id)?3:0);
    out.push({id,word:r.word,stage:record[1],score});
  }
  return out.sort((a,b)=>b.score-a.score || a.id-b.id).slice(0,limit);
}
function describe(id){
  const r=rows.get(id), rec=classifications.get(id);
  return {id,word:r.word,pos:r.pos,origin:r.origin,homonym:r.homonym,officialGrade:r.grade,provisionalStage:rec[1],alternateStage:alternate.get(id)??rec[1],classificationReason:rec[5],senses:senses.get(id).map(({meaning},i)=>({index:i,meaning,links:rec[3].filter(x=>x[0]===i).map(x=>TAXONOMY[x[1]].id)})),priorStage4Draft:draftWords.get(id)??[],teacher:teacherWords.get(r.word)??[]};
}
const [cmd='check',...args]=process.argv.slice(2);
switch(cmd) {
  case 'build': {
    const temp=mkdtempSync(join(dir,'.build-'));
    try{
      for(const [name,v] of derived) writeFileSync(join(temp,name),pretty(v));
      for(const [name,v] of reports) writeFileSync(join(temp,name),v);
      for(const name of [...derived.keys(),...reports.keys()]) renameSync(join(temp,name),join(dir,name));
    }finally{rmSync(temp,{recursive:true,force:true});}
    break;
  }
  case 'check':
    for(const [name,v] of reports) ensure(read(join(dir,name))===v,'보고서 갱신 필요 '+name);
    for(const [name,v] of derived) ensure(existsSync(join(dir,name)) && read(join(dir,name))===pretty(v),'산출물 갱신 필요 '+name);
    print({sourceWords:rows.size,sourceSenses:facts.sourceSenses,topics:topics.size,reviewed:finalRows.size,lessons:textbook.length,compiled:formed.size,errors:0});
    break;
  case 'next': {
    const [topic='all',size='150',q='']=args;
    const limit=Number(size);
    ensure(Number.isInteger(limit)&&limit>=1&&limit<=200,'묶음 크기 1~200');
    print(candidates(topic==='all'?null:topic,limit,q));
    break;
  }
  case 'claim': {
    const git=spawnSync('git',['-C',web,'rev-parse','--absolute-git-dir'],{encoding:'utf8'});
    ensure(git.status===0,'git 작업 경로');
    const child=spawnSync('flock',['-n',join(git.stdout.trim(),'editorial-claim.lock'),process.execPath,script,'_claim',...args],{stdio:'inherit'});
    process.exitCode=child.status??1;
    break;
  }
  case '_claim': {
    const [id,owner,topic='all',size='150']=args;
    ensure(slug(id)&&slug(owner),'작업 ID/담당자');
    const n=Number(size); ensure(Number.isInteger(n)&&n>=1&&n<=200,'묶음 크기');
    const ids=candidates(topic==='all'?null:topic,n).map(x=>x.id);
    ensure(ids.length,'남은 후보 없음');
    const b={id,owner,state:'in-review',sourceIds:ids,reviews:[],lessons:[]};
    writeFileSync(join(batchDir,id+'.json'),pretty(b),{flag:'wx'});
    print({batch:id,count:ids.length});
    break;
  }
  case 'packet': {
    const batch=batches.find(b=>b.id===args[0]);ensure(batch,'작업 묶음 없음');
    print(batch.sourceIds.map(describe));break;
  }
  case 'lookup': {
    ensure(args.length===1,'원본 ID 또는 표제어');
    const ids=[...rows].filter(([id,r])=>String(id)===args[0]||r.word===args[0]).map(([id])=>id);
    print(ids.map(describe));break;
  }
  case 'pool': {
    const [topic]=args;ensure(!topic || topics.has(topic),'주제 ID');
    print([...selected].filter(([k,r])=>!formed.has(k) && (!topic || r.topic===topic)).map(([,r])=>({
      ...r,word:rows.get(r.sourceId).word,meaning:senses.get(r.sourceId)[r.senseIndex].meaning
    })));
    break;
  }
  case 'audit': {
    const summarize=r=>({word:rows.get(r.sourceId).word,sourceId:r.sourceId,senseIndex:r.senseIndex,stage:r.stage,topic:r.topic});
    const families=new Map();
    for(const r of selected.values()){
      const word=rows.get(r.sourceId).word;
      const stem=word.replace(/(?:하다|되다|시키다|스럽다)$/u,'');
      if(stem.length>=2) append(families,stem,r);
    }
    print({
      unfilledTopics:byTopic.filter(t=>t.compiled<t.target).map(t=>({id:t.id,selected:t.selected,needed:t.target-t.compiled})),
      repeatedHeadwords:[...headwords].filter(([,rs])=>rs.length>1).map(([word,rs])=>({word,entries:rs.map(summarize)})),
      relatedForms:[...families].filter(([,rs])=>new Set(rs.map(r=>rows.get(r.sourceId).word)).size>1).map(([stem,rs])=>({stem,entries:rs.map(summarize)})),
      wideStageChanges:[...selected.values()].filter(r=>Math.abs(r.stage-classifications.get(r.sourceId)[1])>=2).map(summarize),
      teacherComparisons:[...selected.values()].flatMap(r=>{
        const matching=teacherWords.get(rows.get(r.sourceId).word)??[];
        const compare=matching.filter(t=>(stageOK(t.stage)&&r.stage!==t.stage)||(r.stage===4 && ['excluded','hold'].includes(t.decision)));
        return compare.length?[{...summarize(r),teacher:compare}]:[];
      }),
      absentTeacherHeadwords:teacherReferences.filter(t=>!t.candidateIds.length).map(t=>t.word)
    });
    break;
  }
  case 'status': {const {byTopic,...summary}=progress;print(summary);break;}
  default: throw Error('check | build | next [all|주제ID] [1~200] [검색어] | claim 묶음 담당 [all|주제ID] [크기] | packet 묶음 | lookup ID/표제어 | pool [주제ID] | audit | status');
}
