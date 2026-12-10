function ledgerPayments(item) {
  return item.payments ?? [{label:'一次付款',amount:item.amount,date:item.date}];
}
function paymentRows(items) {
  return items.flatMap(item => ledgerPayments(item).map(payment => ({
    ...payment, item, id:item.id, category:item.category, note:item.note,
    name:item.name + ' · ' + payment.label
  })));
}
function ledgerItems() { return state.items.filter(item => item.kind === 'expense'); }
function budgetPanel(items) {
  const grouped = items.filter(item => item.total != null);
  const total = grouped.reduce((sum,item) => sum + item.total,0);
  const pending = items.reduce((sum,item) => sum + pendingAmount(item),0);
  const rows = items.map(item => {
    const balance = item.budgetOnly ? '预算 '+currency(item.total)+' · 已列待付款 '+currency(pendingAmount(item)) : item.total == null ? '总费用待设置' :
      '总费用 '+currency(item.total)+' · '+(item.total>=item.amount?'待付 ':'超付 ')+currency(Math.abs(item.total-item.amount));
    return listRow(item.name,balance+' · 已付 '+currency(item.amount),btn('管理付款','edit','',item.id));
  }).join('');
  return '<div class="stack">'+card('小项汇总','<p class="sub">小项预算及总费用合计 '+currency(total)+' · 待付合计 '+currency(pending)+'</p>'+rows+(rows?'':empty('添加装修小项后，可以分次登记付款。')),btn('＋ 添加小项','newItem','primary'))+
    card('房屋账本',btn('下载 Excel','exportBudget')+' '+btn('设置房屋预算','budget'))+'</div>';
}
function addPaymentLine(payment) {
  const line=document.createElement('fieldset');
  line.className='paymentLine';
  line.innerHTML='<legend>付款记录</legend><label>款项名称<input data-key="label" required maxlength="60"></label>'+
    '<label>金额（元）<input data-key="amount" required type="number" min=".01" max="9999999999.99" step=".01" inputmode="decimal"></label>'+
    '<label>实付日期（待付请留空）<input data-key="date" type="date"></label><label><span><input data-key="unknown" type="checkbox"> 已付，日期未知</span></label>'+btn('移除此笔','removePayment','linkbtn');
  for(const key of ['label','amount','date'])line.querySelector('[data-key="'+key+'"]').value=key==='amount'&&payment.amount?payment.amount/100:payment[key]||'';
  const unknown=line.querySelector('[data-key="unknown"]');
  const dateField=line.querySelector('[data-key="date"]');
  unknown.checked=payment.paidDateUnknown===true;
  dateField.disabled=unknown.checked;
  unknown.onchange=()=>{dateField.disabled=unknown.checked};
  $('#paymentLines').append(line);
  return line;
}
function openBudgetItem(item) {
  const h=house();
  edit={house:h.id,existing:!!item,record:item||{kind:'expense',id:crypto.randomUUID(),version:0},ledger:true};
  const rows=item?ledgerPayments(item):[];
  const cost=item?.total == null ? '' : item.total/100;
  dialog(item?'管理小项付款':'添加装修小项',
    field('name','装修小项',item?.name||'')+field('total',item?.budgetOnly?'小项预算（元）':'小项总费用（元）',cost,'number',null,false)+
    field('category','类别',item?.category||categories[0],'text',categories)+
    '<div id="paymentLines"></div>'+btn('＋ 添加付款','addPayment')+
    field('note','备注（选填）',item?.note||'','textarea',null,false),
    (item?btn('删除小项','delete','danger'):'')+btn('取消','close')+'<button class="primary" type="submit">保存</button>');
  rows.forEach(addPaymentLine);
}
function readBudgetItem(form) {
  const values=new FormData(form);
  const payments=[...form.querySelectorAll('.paymentLine')].map(line=>{
    const value=key=>line.querySelector('[data-key="'+key+'"]').value.trim();
    const unknown=line.querySelector('[data-key="unknown"]').checked;
    return {...(unknown?{paidDateUnknown:true}:{}),label:value('label'),amount:Math.round(Number(value('amount'))*100),date:unknown?'':value('date')};
  });
  const paid=payments.filter(paymentIsPaid);
  return {...edit.record,name:values.get('name').trim(),category:values.get('category'),note:values.get('note').trim(),
    total:values.get('total')===''?null:Math.round(Number(values.get('total'))*100),payments,
    amount:paid.reduce((sum,p)=>sum+p.amount,0),date:paid.map(p=>p.date).sort().pop()||''};
}
function nextPaymentName() {
  const labels=[...document.querySelectorAll('.paymentLine [data-key="label"]')].map(input=>input.value);
  if(!labels.includes('定金'))return '定金';
  let i=1;
  while(labels.includes('尾款'+i))i++;
  return '尾款'+i;
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-act]');
  if(!button||busy)return;
  switch(button.dataset.act){
    case 'newItem': openBudgetItem();break;
    case 'addPayment': addPaymentLine({label:nextPaymentName()}).querySelector('[data-key="amount"]').focus();break;
    case 'removePayment': button.closest('fieldset').remove();break;
    case 'exportBudget': downloadBudget();break;
  }
});
function chooseExpenseItem(){
  const items=ledgerItems();
  if(!items.length)return formFor('expense');
  edit=null;
  dialog('这笔支出属于哪个小项？',
    '<div class="field"><label for="paymentItem">装修小项</label><select id="paymentItem">'+items.map(item=>'<option value="'+esc(item.id)+'">'+esc(item.name)+'</option>').join('')+'</select></div>',
    btn('单独记一笔','quickExpense')+btn('给所选小项记账','paySelected','primary'));
}
document.addEventListener('click',e=>{
  if(!e.target.closest('[data-act="paySelected"]')||busy)return;
  const item=ledgerItems().find(item=>item.id===$('#paymentItem').value);
  if(!item)return;
  openBudgetItem(item);
  const unpaid=[...document.querySelectorAll('.paymentLine')].find(line=>!line.querySelector('[data-key="unknown"]').checked&&!line.querySelector('[data-key="date"]').value);
  if(unpaid){unpaid.querySelector('[data-key="date"]').focus();return}
  addPaymentLine({label:nextPaymentName(),date:today()}).querySelector('[data-key="amount"]').focus();
});
