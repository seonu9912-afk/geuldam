export function highlightExample(node,word,example){
 const text=String(example),term=String(word||'').trim();
 if(!term){node.textContent=text;return;}
 const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 let p=esc(term);
 if(term.endsWith('하다')&&term.length>2)p=esc(term.slice(0,-2))+'(?:하(?:였습니다|였다|여서|여도|여|고|는|던|도록|느라|면서|지만|면|니|지|게|기|다|십시오|세요)|했(?:습니다|었다|으며|으나|으니|는데|지만|다가|다|을|고|던|죠|어요)|해(?:서|도|야|요|라)?|한(?:다|다면|다고)?|할(?:까|지)?|함|합니다|합니까)';
 const re=new RegExp('(^|[^가-힣A-Za-z0-9])('+p+')','gu');let end=0;
 for(const m of text.matchAll(re)){const start=m.index+m[1].length;const strong=document.createElement('strong');strong.textContent=m[2];node.append(document.createTextNode(text.slice(end,start)),strong);end=start+m[2].length;}
 node.append(document.createTextNode(text.slice(end)));
}
