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
    if(url.pathname==="/api/dictionary"){
      if(request.method!=="GET")return json({error:"method_not_allowed"},405);
      const q=(url.searchParams.get("q")||"").normalize("NFC").trim();
      if(!/^[가-힣]{2,30}$/.test(q))return json({error:"invalid_word"},400);
      if(!env.STDICT_API_KEY)return json({error:"dictionary_not_configured"},503);
      try {
        const ip=request.headers.get("CF-Connecting-IP")||"unknown";
        if(!(await env.DICTIONARY_IP_LIMIT.limit({key:ip})).success)return json({error:"rate_limited"},429);
        const cacheKey=new Request(url.origin+"/api/dictionary?q="+encodeURIComponent(q));
        const hit=await caches.default.match(cacheKey);
        if(hit)return json(await hit.json());
        if(!(await env.DICTIONARY_UPSTREAM_LIMIT.limit({key:"dictionary"})).success)return json({error:"rate_limited"},429);
        const upstream=new URL("https://stdict.korean.go.kr/api/search.do");
        upstream.search=new URLSearchParams({key:env.STDICT_API_KEY,q,req_type:"json",advanced:"y",method:"exact",type1:"word",num:"10"}).toString();
        const response=await fetch(upstream,{signal:AbortSignal.timeout(8000),redirect:"error",headers:{Accept:"application/json"}});
        if(!response.ok)return json({error:"dictionary_unavailable"},502);
        const body=await response.json();
        if(!body.channel||body.error||!Number.isFinite(Number(body.channel.total)))return json({error:"dictionary_unavailable"},502);
        const item=toList(body.channel.item).find(x=>clean(x.word)===q);
        const sense=toList(item?.sense).find(s=>s.definition);
        const result={found:!!item,word:q,definition:sense?String(sense.definition).replace(/<[^>]*>/g,"").slice(0,1000):null,pos:item?.pos||sense?.pos||null,source:"국립국어원 표준국어대사전"};
        if(Number(body.channel.total)>0&&!item)return json(result);
        ctx.waitUntil(caches.default.put(cacheKey,Response.json(result,{headers:{"Cache-Control":"public,max-age=86400"}})).catch(()=>{}));
        return json(result);
      }catch{return json({error:"dictionary_unavailable"},502);}
    }
    if(url.pathname==="/"||url.pathname==="/index.html")return new Response(request.method==="HEAD"?null:page,{headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
    return new Response("Not Found",{status:404,headers});
  }
};
