import page from "./index.html";
const headers={"X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Cache-Control":"no-store"};
const json=(data,status=200)=>Response.json(data,{status,headers});
const toList=x=>Array.isArray(x)?x:x?[x]:[];
const clean=x=>String(x??"").normalize("NFC").replace(/[-^]/g,"");
export default {
  async fetch(request,env,ctx){
    const url=new URL(request.url);
    if(request.method!=="GET"&&request.method!=="HEAD")return new Response("Method Not Allowed",{status:405,headers:{...headers,Allow:"GET, HEAD"}});
    if(url.pathname==="/api/health")return json({status:"ok",service:"geuldam",dictionaryConfigured:!!env.STDICT_API_KEY});
    if(url.pathname==="/api/dictionary"||url.pathname==="/api/dictionary/prefix"){
      if(request.method!=="GET")return json({error:"method_not_allowed"},405);
      const q=(url.searchParams.get("q")||"").normalize("NFC").trim();
      const prefix=url.pathname.endsWith("/prefix");
      if(!(prefix?/^[가-힣]$/:/^[가-힣]{2,30}$/).test(q))return json({error:"invalid_word"},400);
      if(!env.STDICT_API_KEY)return json({error:"dictionary_not_configured"},503);
      let stage="rate_limit";
      try {
        const ip=request.headers.get("CF-Connecting-IP")||"unknown";
        if(!(await env.DICTIONARY_IP_LIMIT.limit({key:ip})).success)return json({error:"rate_limited"},429);
        const pageNumber=prefix?Number(url.searchParams.get("page")||1):1;
        if(!Number.isInteger(pageNumber)||pageNumber<1||pageNumber>3)return json({error:"invalid_page"},400);
        stage="cache";
        const cacheKey=new Request(url.origin+url.pathname+"?v=2&q="+encodeURIComponent(q)+(prefix?"&page="+pageNumber:""));
        const hit=await caches.default.match(cacheKey).catch(()=>null);
        if(hit)return json(await hit.json());
        if(!(await env.DICTIONARY_UPSTREAM_LIMIT.limit({key:"dictionary"})).success)return json({error:"rate_limited"},429);
        stage="upstream";
        const upstream=new URL("https://stdict.korean.go.kr/api/search.do");
        upstream.search=new URLSearchParams({key:env.STDICT_API_KEY,q,req_type:"json",advanced:"y",method:prefix?"start":"exact",type1:"word",num:prefix?"100":"10",...(prefix?{start:String(1+(pageNumber-1)*100),pos:"1",letter_s:"2",letter_e:"4"}:{})}).toString();
        let response=await fetch(upstream,{signal:AbortSignal.timeout(8000),redirect:"manual",headers:{Accept:"application/json"}});
        for(let i=0;i<3&&[301,302,303,307,308].includes(response.status);i++){
          const loc=response.headers.get("location");
          if(!loc)return json({error:"dictionary_unavailable",stage:"redirect_missing"},502);
          const target=new URL(loc,upstream);
          if(target.protocol!=="https:"||!["stdict.korean.go.kr","kdict.korean.go.kr"].includes(target.hostname)||target.port||target.username||target.password||!target.pathname.includes("/api/"))return json({error:"dictionary_unavailable",stage:"redirect_unsupported",host:["stdict.korean.go.kr","kdict.korean.go.kr"].includes(target.hostname)?target.hostname:"other",path:target.pathname.replace(/[^a-zA-Z0-9/_.-]/g,"").slice(0,120)},502);
          for(const [k,v] of upstream.searchParams)if(!target.searchParams.has(k))target.searchParams.set(k,v);
          response=await fetch(target,{signal:AbortSignal.timeout(8000),redirect:"manual",headers:{Accept:"application/json"}});
        }
        if(!response.ok)return json({error:"dictionary_unavailable",stage:"upstream_http",status:response.status},502);
        stage="parse";
        const raw=await response.text();
        let body;try{body=JSON.parse(raw.replace(/^\uFEFF/,""));}catch{
          const code=raw.match(/<error_code>\s*(\d{1,3})\s*<\/error_code>/i)?.[1];
          return json({error:"dictionary_unavailable",stage:code?"upstream_api":"upstream_format",...(code?{code}:{}),format:raw.trim().startsWith("<")?"xml_or_html":"other"},502);
        }
        const err=body.error||body.channel?.error;
        if(err||!body.channel||!Number.isFinite(Number(body.channel.total))){
          const code=String(err?.error_code??err?.code??"");
          return json({error:"dictionary_unavailable",stage:"upstream_api",...(/^\d{1,3}$/.test(code)?{code}:{}),shape:Object.keys(body).filter(k=>["channel","error","result","message","code"].includes(k))},502);
        }
        stage="result";
        if(prefix){
          const seen=new Set(),items=[];
          for(const item of toList(body.channel.item)){
            const word=clean(item.word);
            const sense=toList(item.sense).find(s=>s.definition&&s.type==="일반어"&&!s.cat);
            if(!/^[가-힣]{2,4}$/.test(word)||!word.startsWith(q)||seen.has(word)||(sense?.pos||item.pos)!=="명사"||!sense)continue;
            const definition=String(sense.definition).replace(/<[^>]*>/g,"").slice(0,1000);
            if(/방언|옛말|비속어|욕설|낮잡아|은어|속되게|성교|성기|음경|질^|자위|강간/.test(definition))continue;
            seen.add(word);items.push({word,definition});
          }
          const result={items,more:Number(body.channel.total)>pageNumber*100,limited:pageNumber===3&&Number(body.channel.total)>300,source:"국립국어원 표준국어대사전"};
          ctx.waitUntil(caches.default.put(cacheKey,Response.json(result,{headers:{"Cache-Control":"public,max-age=86400"}})).catch(()=>{}));
          return json(result);
        }
        const item=toList(body.channel.item).find(x=>clean(x.word)===q);
        const sense=toList(item?.sense).find(s=>s.definition);
        const result={found:!!item,word:q,definition:sense?String(sense.definition).replace(/<[^>]*>/g,"").slice(0,1000):null,pos:item?.pos||sense?.pos||null,source:"국립국어원 표준국어대사전"};
        if(Number(body.channel.total)>0&&!item)return json(result);
        ctx.waitUntil(caches.default.put(cacheKey,Response.json(result,{headers:{"Cache-Control":"public,max-age=86400"}})).catch(()=>{}));
        return json(result);
      }catch(e){return json({error:"dictionary_unavailable",stage,kind:e?.name==="TimeoutError"?"timeout":e?.name==="AbortError"?"abort":"request_failed"},502);}
    }
    if(url.pathname==="/"||url.pathname==="/index.html")return new Response(request.method==="HEAD"?null:page,{headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
    return new Response("Not Found",{status:404,headers});
  }
};
