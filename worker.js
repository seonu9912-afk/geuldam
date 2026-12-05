import page from "./index.html";
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = {"X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Cache-Control":"no-store"};
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method Not Allowed",{status:405,headers:{...headers,Allow:"GET, HEAD"}});
    if (url.pathname === "/api/health") return Response.json({status:"ok",service:"geuldam",dictionaryConfigured:!!env.STDICT_API_KEY},{headers});
    if (url.pathname === "/" || url.pathname === "/index.html") return new Response(request.method==="HEAD"?null:page,{headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
    return new Response("Not Found",{status:404,headers});
  }
};
