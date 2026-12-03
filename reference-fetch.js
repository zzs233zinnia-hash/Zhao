// The scraper accepts only reviewed sources and returns numeric prices and dates.
const marketCache=new Map();
const cleanMarkup=s=>s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,'').replace(/&nbsp;|&#160;|\s+/gi,'').replace(/&yen;/gi,'¥').replace(/&amp;/g,'&');
function extractMarketRows(html,source,rows){
 const text=cleanMarkup(html);
 if(!text.includes(source.marker))return [];
 if(source.table){
  const cells=Array.from(html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi),m=>Array.from(m[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi),v=>cleanMarkup(v[1])));
  return rows.flatMap(row=>{
   const hits=cells.filter(c=>c[0]===row.anchor&&c[1]===row.spec&&c[5]==='工日'&&c[6]==='温州市'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(c[7])&&c[7]>=source.period&&c[8]==='建筑工程'&&Number(c[2])>0).sort((a,b)=>b[7].localeCompare(a[7]));
   return hits.length?[{index:row.index,low:Number(hits[0][2]),high:Number(hits[0][2]),period:hits[0][7]}]:[];
  });
 }
 return rows.flatMap(row=>{
  const unit=row.unit==='㎡'?'(?:㎡|m²|平方米|平米)':row.unit;
  const prefix=row.anchor.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');
  const pattern=new RegExp(prefix+'[：:]?[¥￥]?(\\d+(?:\\.\\d+)?)[–—~～－-](\\d+(?:\\.\\d+)?)(?:元)?/'+unit,'g');
  const matches=Array.from(text.matchAll(pattern));
  if(!matches.length)return [];
  const [,a,b]=matches[0],low=Number(a),high=Number(b);
  if(low<=0||high<low||high>1000000||matches.some(m=>m[1]!==a||m[2]!==b))return [];
  return [{index:row.index,low,high}];
 });
}
async function fetchMarketSource(source,index){
 const rows=marketData.rows.map((r,index)=>({...r,index})).filter(r=>r.source===index);
 const old=marketCache.get(index);
 if(old&&Date.now()<old.expires)return old.promise;
 const promise=(async()=>{
  try{
   const res=await fetch(source.url,{redirect:'error',signal:AbortSignal.timeout(8000),headers:{Accept:'text/html'}});
   if(!res.ok||!res.body)throw Error();
   const reader=res.body.getReader(),decoder=new TextDecoder(),chunks=[];let size=0;
   for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2500000){await reader.cancel();throw Error()}chunks.push(decoder.decode(value,{stream:true}))}
   const items=extractMarketRows(chunks.join('')+decoder.decode(),source,rows);
   return items.map(x=>({...x,checked:new Date().toISOString()}));
  }catch{return []}
 })();
 marketCache.set(index,{expires:Date.now()+300000,promise});
 return promise;
}
async function marketResponse(request){
 if(request.method!=='GET')return new Response('',{status:405});
 const results=await Promise.all(marketData.sources.map(fetchMarketSource));
 return Response.json({updates:results.flat()},{headers:{'Cache-Control':'public, max-age=300'}});
}
