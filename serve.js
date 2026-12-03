export default {async fetch(req,env){try{
 const path=new URL(req.url).pathname;
 if(path==='/api/reference-prices')return await marketResponse(req);
 if(path==='/api')return await api(req,env.DB);
 if(path==='/robots.txt')return new Response('User-agent: *\nDisallow: /');
 if(path!=='/'||req.method!=='GET')return new Response('',{status:404});
 return new Response(page,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex'}});
 }catch{return json({error:'暂时无法读取共享记录，请稍后重试。'},503)}}};