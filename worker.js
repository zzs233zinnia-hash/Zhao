import {paymentIsPaid,initial,seedTasks,stages,categories,rooms,merge} from './model.js';
import {planTypes,allStages,progressTemplates,resolveProgress} from './plans.js';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
const safeId=x=>typeof x==='string'&&/^[a-zA-Z0-9-]{1,64}$/.test(x);
const str=(s,max=120)=>typeof s==='string'&&s.length<=max;
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const money=n=>Number.isSafeInteger(n)&&n>=0&&n<=999999999999;
const link=s=>{if(s==='')return true;try{return str(s,1600)&&['https:','http:'].includes(new URL(s).protocol)}catch{return false}};
function valid(r){
 if(r.kind==='plan')return r.id==='active-plan'&&!r.deleted&&planTypes.includes(r.type)&&Array.isArray(r.selected)&&r.selected.length<=progressTemplates[r.type].length&&new Set(r.selected).size===r.selected.length&&r.selected.every(id=>progressTemplates[r.type].some(x=>x.id===id));
 if(!str(r.name)||!r.name.trim())return false;
 if(r.kind==='house')return money(r.budget);
 if(!str(r.note,600))return false;
 if(r.kind==='task')return allStages.includes(r.stage)&&(r.done===''||date(r.done))&&(r.due===''||date(r.due));
 if(r.kind==='expense'&&r.payments!==undefined){
   if(!categories.includes(r.category)||!(r.total===null||money(r.total))||!Array.isArray(r.payments)||r.payments.length>200)return false;
   if(!r.payments.every(p=>p&&str(p.label,60)&&p.label.trim()&&money(p.amount)&&p.amount>0&&(p.date===''||date(p.date))&&(p.paidDateUnknown===undefined||(p.paidDateUnknown===true&&p.date===''))))return false;
   const paid=r.payments.filter(paymentIsPaid);
   return money(r.amount)&&r.amount===paid.reduce((sum,p)=>sum+p.amount,0)&&r.date===(paid.map(p=>p.date).sort().pop()||'');
 }
 if(r.kind==='expense')return money(r.amount)&&r.amount>0&&categories.includes(r.category)&&date(r.date);
 if(r.kind==='price')return str(r.city,50)&&r.city.trim()&&str(r.unit,16)&&r.unit.trim()&&money(r.amount)&&r.amount>0&&date(r.date)&&str(r.source,120);
 return r.kind==='style'&&rooms.includes(r.room)&&link(r.url);
}
async function records(db,house){const q=await db.prepare('SELECT id,kind,version,data FROM family_records WHERE house=? ORDER BY rowid').bind(house).all();return q.results.map(({id,kind,version,data})=>({...JSON.parse(data),id,kind,version}))}
export function api(request,db){
 return recordsApi(request,{list:house=>records(db,house),write:async(h,r)=>{
 const data=JSON.stringify(r);
 const query=r.version===0?db.prepare('INSERT OR IGNORE INTO family_records(house,kind,id,version,data) VALUES(?,?,?,1,?)').bind(h,r.kind,r.id,data):db.prepare('UPDATE family_records SET data=?,version=version+1 WHERE house=? AND kind=? AND id=? AND version=?').bind(data,h,r.kind,r.id,r.version);
 const result=await query.run();return result.meta.changes;
 }});
}
export async function recordsApi(request,storage){
 const url=new URL(request.url);
 if(url.pathname!=='/api')return json({error:'找不到页面'},404);
 const houses=merge([initial],await storage.list('_homes'));
 if(request.method==='GET'){const house=url.searchParams.get('house')||houses[0].id;if(!houses.some(x=>x.id===house))return json({error:'找不到这套房'},404);return json({houses,house,...resolveProgress(await storage.list(house))})}
 if(request.method!=='POST')return json({},405);
 if(request.headers.get('origin')&&request.headers.get('origin')!==url.origin)return json({},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return json({},415);
 const body=await request.text();if(body.length>64000)return json({},413);
 let v;try{v=JSON.parse(body)}catch{return json({},400)}
 if(!v?.record)return json({},400);
 const r=v.record;
 if(!safeId(r.id)||!Number.isSafeInteger(r.version)||r.version<0||!['house','task','expense','price','style','plan'].includes(r.kind)||!valid(r))return json({error:'请检查名称、日期、金额和必填项'},400);
 if(r.kind==='house'&&r.deleted)return json({},400);
 const h=r.kind==='house'?'_homes':v.house;
 if(h!=='_homes'&&!houses.some(x=>x.id===h)||h==='_homes'&&r.kind!=='house')return json({error:'找不到这套房'},404);
 const changed=await storage.write(h,r);
 return changed?json({ok:true}):json({error:'家人刚更新了这条记录，请关闭窗口查看最新内容再修改。'},409)
}
