export function paymentIsPaid(payment) { return Boolean(payment.date || payment.paidDateUnknown === true); }
export function pendingAmount(item) {
  if (item.budgetOnly) return (item.payments || []).filter(p => !paymentIsPaid(p)).reduce((sum,p) => sum+p.amount,0);
  return item.total == null ? 0 : Math.max(0,item.total-item.amount);
}
export const stages=['前期准备','拆改施工','水电施工','泥木施工','油漆收尾','安装入住'];
export const starter=[
 ['量房，确认家人的居住需求','列出房间用途、收纳和无障碍需求。'],['定方案和装修预算','确认设计图、施工范围和预算。'],
 ['确认拆改范围','与物业及施工负责人确认方案。'],['完成现场保护和拆改','检查门窗、公共区域保护和现场清运。'],
 ['确认插座和用水点位','逐个房间核对开关、插座和用水位置。'],['记录隐蔽工程验收','封闭之前保存验收记录和照片。'],
 ['核对防水与铺贴验收','与施工方核对防水验收及瓷砖效果。'],['确认木作尺寸','复核柜体、吊顶及设备预留空间。'],
 ['确认墙面色样','在房间自然光下查看实际色样。'],['检查墙顶面收口','记录需要补漆、修整的位置。'],
 ['安装灯具和洁具','逐项核对安装清单。'],['完成交付与整改复查','核对遗留问题、保修单和钥匙。']
];
export const seedTasks=starter.map(([name,note],i)=>({kind:'task',id:'step-'+i,version:0,name,note,stage:stages[i>>1],due:'',done:''}));
export const initial={id:'home',kind:'house',version:0,name:'我的第一套房',budget:0};
export const categories=['设计','施工','主材','定制','家具家电','其他'];
export const rooms=['客厅','餐厅','卧室','厨房','卫生间','全屋'];
export function merge(base,rows){const all=new Map(base.map(x=>[x.kind+'/'+x.id,x]));for(const x of rows)all.set(x.kind+'/'+x.id,x);return [...all.values()].filter(x=>!x.deleted)}
