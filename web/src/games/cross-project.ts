export function crossProject(answer: string, known: string[], raw: string){
 const target=[...answer],chars=[...String(raw||'').normalize('NFC').replace(/\s+/g,'')],n=target.length;
 const blanks=known.map((v,i)=>v?-1:i).filter(i=>i>=0);
 const valid=chars.every(ch=>/^[가-힣]$/.test(ch)),short=blanks.map(i=>target[i]).join(''),text=chars.join('');
 const correct=valid&&(text===answer||text===short);
 const full=text===answer||(!correct&&chars.length>blanks.length)||(!correct&&chars.length>0&&known[0]===chars[0]&&blanks.length>0);
 const display=known.slice(),inputIndices=Array(n).fill(-1);let nextIndex=-1;
 if(full){for(let i=0;i<n;i++){if(!known[i]){display[i]=chars[i]||'';inputIndices[i]=i;if(!display[i]&&nextIndex<0)nextIndex=i;}}}
 else{blanks.forEach((i,j)=>{display[i]=chars[j]||'';inputIndices[i]=j;if(!display[i]&&nextIndex<0)nextIndex=i;});}
 if(correct){for(let i=0;i<n;i++)display[i]=target[i];nextIndex=-1;}
 return {correct,complete:chars.length>=blanks.length,display,inputIndices,nextIndex};
}
