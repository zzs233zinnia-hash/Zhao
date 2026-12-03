let referenceCity='杭州',referenceGroup='全部项目',priceLookupBusy=false;
const marketUpdates=new Map();
let lookupNote='资料核对日期 '+marketData.checked+'。可以联网核对已收录的来源。';
function referenceCard(){
 return '<section class="card referenceEntry"><div><h2>浙江装修参考价</h2><p class="sub">查杭州、温州的分项价格和施工范围</p></div>'+btn('查看网上参考价','reference-open','primary')+'</section>';
}
function referenceRows(){
 return marketData.rows.map((item,i)=>({...item,...marketUpdates.get(i),sourceInfo:marketData.sources[item.source]})).filter(r=>r.sourceInfo.city===referenceCity);
}
function drawReference(){
 const items=referenceRows(),groups=['全部项目',...new Set(items.map(x=>x.group))];
 if(!groups.includes(referenceGroup))referenceGroup='全部项目';
 const rows=items.filter(x=>referenceGroup==='全部项目'||x.group===referenceGroup);
 $('#refControls').innerHTML='<label>城市<select id="refCity">'+opt(['杭州','温州'],referenceCity)+'</select></label><label>施工项目<select id="refGroup">'+opt(groups,referenceGroup)+'</select></label>';
 $('#refRows').innerHTML=rows.map(r=>{
  const range=r.high!==r.low,amount=range?r.low+'–'+r.high:r.low,mid=Number(((r.low+r.high)/2).toFixed(2));
  const checked=r.checked?new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(r.checked)):marketData.checked;
  return '<article class="refRow"><div><h3>'+esc(r.name)+'</h3><p class="sub">'+esc(r.scope)+'</p></div><div class="refPrice"><strong>'+amount+' 元/'+esc(r.unit)+'</strong><small>'+(range?'区间中点 '+mid+' 元/'+esc(r.unit):'来源列示单价')+'</small></div><details><summary>查看来源与日期</summary><p>'+esc(r.period||r.sourceInfo.period)+' · 1 条公开报价 · 核对于 '+esc(checked)+'</p><a href="'+esc(r.sourceInfo.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.sourceInfo.label)+'</a></details></article>';
 }).join('');
 $('#refStatus').textContent=lookupNote;
 $('#refRefresh').disabled=priceLookupBusy;
}
function openReference(){
 edit=null;
 dialog('浙江装修参考价','<div id="refControls" class="refControls"></div><p class="sub">先看施工范围，再比单价。区间中点是高低两端的平均值；成交样本数未公开。</p><div class="refRefresh"><button type="button" id="refRefresh">联网核对报价</button><small id="refStatus" role="status"></small></div><div id="refRows"></div>',btn('关闭','close'));
 drawReference();
}
async function updateReference(){
 if(priceLookupBusy)return;
 priceLookupBusy=true;lookupNote='正在核对公开网页…';drawReference();
 try{
  const res=await fetch('/api/reference-prices',{signal:AbortSignal.timeout(18000)});
  if(!res.ok)throw Error();
  const {updates}=await res.json();
  for(const item of updates)marketUpdates.set(item.index,item);
  lookupNote=updates.length?'本次核对成功 '+updates.length+' / '+marketData.rows.length+' 条。其余显示已收录价格，每条均可查看日期。':'本次未读取到可核对的新报价，当前显示已收录价格。';
 }catch{lookupNote='暂时无法连接报价来源，当前显示已收录价格。'}
 finally{priceLookupBusy=false;if($('#modal').open&&$('#refRows'))drawReference()}
}
document.addEventListener('click',e=>{if(e.target.closest('[data-act="reference-open"]'))openReference();else if(e.target.closest('#refRefresh'))updateReference()});
document.addEventListener('change',e=>{if(e.target.id==='refCity'){referenceCity=e.target.value;referenceGroup='全部项目'}else if(e.target.id==='refGroup')referenceGroup=e.target.value;else return;const id=e.target.id;drawReference();document.getElementById(id).focus()});
