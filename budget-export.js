function makeLedgerWorkbook(Excel,home,items) {
  const book=new Excel.Workbook();
  function sheet(title,headers,widths) {
    const ws=book.addWorksheet(title,{views:[{state:'frozen',ySplit:1}]});
    ws.columns=headers.map((header,i)=>({header,width:widths[i]}));
    ws.getRow(1).eachCell(cell=>{
      cell.font={bold:true,color:{argb:'FFFFFFFF'}};
      cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF345B43'}};
    });
    return ws;
  }
  const overview=sheet('房屋预算',['房屋','装修预算（元）','小项预算及总费用合计（元）','实际已付（元）','小项待付（元）','预算余额（元）'],[26,19,24,20,20,20]);
  const summary=sheet('小项汇总',['小项','类别','预算或总费用（元）','已付（元）','待付（元）','超付（元）','备注','金额性质'],[30,15,18,18,18,18,40,15]);
  const details=sheet('付款明细',['小项','类别','款项','金额（元）','实付日期','状态'],[30,15,22,18,18,12]);
  let costs=0,spent=0,pending=0;
  for(const item of items){
    const known=item.total!=null;
    const due=pendingAmount(item);
    costs+=item.total||0;spent+=item.amount;pending+=due;
    summary.addRow([item.name,item.category,known?item.total/100:null,item.amount/100,known?due/100:null,known&&!item.budgetOnly?Math.max(0,item.amount-item.total)/100:null,item.note,item.budgetOnly?'预算':'总费用']);
    for(const p of ledgerPayments(item))details.addRow([item.name,item.category,p.label,p.amount/100,p.date?new Date(p.date+'T00:00:00Z'):p.paidDateUnknown?'未知':null,paymentIsPaid(p)?'已付':'待付']);
  }
  overview.addRow([home.name,home.budget?home.budget/100:null,costs/100,spent/100,pending/100,home.budget?(home.budget-spent)/100:null]);
  for(const [ws,cols] of [[overview,[2,3,4,5,6]],[summary,[3,4,5,6]],[details,[4]]]){
    for(const col of cols)ws.getColumn(col).numFmt='#,##0.00;[Red]-#,##0.00;0.00';
    ws.autoFilter={from:'A1',to:{row:1,column:ws.columnCount}};
  }
  details.getColumn(5).numFmt='yyyy-mm-dd';
  return book;
}
let excelLibrary;
async function downloadBudget(){
  const h=house(),items=ledgerItems();
  try {
    if(!window.ExcelJS){
      excelLibrary??=new Promise((resolve,reject)=>{
        const script=document.createElement('script');script.src='/exceljs.min.js';script.onload=resolve;script.onerror=reject;document.head.append(script);
      });
      await excelLibrary;
    }
    const bytes=await makeLedgerWorkbook(window.ExcelJS,h,items).xlsx.writeBuffer();
    const url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    const a=document.createElement('a');a.href=url;a.download=h.name+'-装修预算与支出-'+today()+'.xlsx';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }catch{excelLibrary=null;toast('导出失败，请重新下载。')}
}
