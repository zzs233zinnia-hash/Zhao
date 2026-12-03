function openPlanPicker(){
 const original=state.plan||defaultPlan(),currentHouse=state.house;
 const recorded=new Map(tasks().filter(x=>x.version>0).map(x=>[x.id,x]));
 const removed=new Set(state.removedTasks||[]);
 const drafts=new Map([[original.type,new Set(original.selected)]]);
 edit=null;
 dialog('选择施工方案','<p class="sub">'+esc(house().name)+' · 已编辑、已完成和自行添加的事项会保留。</p>'+field('planType','装修类型',original.type,'text',planTypes)+'<div id="planItems"></div>',btn('取消','close')+'<button type="button" id="applyPlan" class="primary">应用到这套房</button>');
 function list(){
  const type=$('#f-planType').value;
  if(!drafts.has(type))drafts.set(type,new Set(progressTemplates[type].map(x=>x.id)));
  const selected=drafts.get(type),catalog=progressTemplates[type];
  $('#planItems').innerHTML=[...new Set(catalog.map(x=>x.stage))].map(stage=>'<fieldset class="planGroup"><legend>'+esc(stage)+'</legend>'+catalog.filter(x=>x.stage===stage&&!removed.has(x.id)).map(x=>{
   const existing=recorded.get(x.id);
   return '<label><input type="checkbox" value="'+x.id+'" '+(selected.has(x.id)||existing?'checked ':'')+(existing?'disabled':'')+'><span>'+esc(existing?.name||x.name)+(existing?'（已有记录）':'')+'</span></label>';
  }).join('')+'</fieldset>').join('');
 }
 $('#f-planType').onchange=list;
 $('#planItems').onchange=e=>{const selection=drafts.get($('#f-planType').value);if(e.target.checked)selection.add(e.target.value);else selection.delete(e.target.value)};
 $('#applyPlan').onclick=()=>{const type=$('#f-planType').value;const selected=progressTemplates[type].filter(x=>!removed.has(x.id)&&(drafts.get(type).has(x.id)||recorded.has(x.id))).map(x=>x.id);stageFilter='';save({...original,type,selected},currentHouse)};
 list();
}
