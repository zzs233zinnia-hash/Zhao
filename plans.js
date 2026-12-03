import {seedTasks,merge} from './model.js';
function makeTemplate(prefix,groups){
 return groups.flatMap(([stage,entries])=>entries.map(([key,name,note])=>({kind:'task',id:prefix+'-'+key,version:0,name,note,stage,due:'',done:''})));
}
export const progressTemplates={
 '新房毛坯':seedTasks,
 '精装房改造':makeTemplate('fit',[
  ['交付验房',[
   ['inspect','逐间验房，记录交付问题','和家人检查门窗、墙地面和厨卫，拍照并列出整改项。'],
   ['retain','列出要保留和更换的部件','按房间标清地板、柜体、洁具和设备的去留。']
  ]],
  ['成品保护',[
   ['protect','保护保留的地板、柜门和洁具','开工前和施工方一起检查保护范围。'],
   ['remove','拆除选定的旧柜或饰面','核对拆除清单和垃圾清运安排。']
  ]],
  ['局部改造',[
   ['points','复核需要调整的灯位和插座','结合家具尺寸，与电工确认哪些点位需要移动。'],
   ['cabinet','复尺增配的柜体和收纳','核对柜门开启空间、收口和安装日期。'],
   ['finish','确认局部墙面和地面修补','把新旧材料交接、色差和修补范围记下来。']
  ]],
  ['安装与复验',[
   ['install','安装灯具、窗帘及选配家具','逐间核对选购清单，检查使用是否顺手。'],
   ['accept','复查交付整改与成品保护','核对整改记录，检查保留部件和新装设备。']
  ]]
 ]),
 '老房翻新':makeTemplate('old',[
  ['旧房勘查',[
   ['survey','排查渗漏、空鼓和老旧管线','请专业人员检查现状，标明需要修复的房间和位置。'],
   ['scope','确定翻新范围和临时居住安排','列好保留物品、分区施工和搬离计划。']
  ]],
  ['腾空与拆旧',[
   ['move','搬离家具，保护保留物品','为要保留的门窗、家具和公共通道做好保护。'],
   ['strip','核对拆旧范围和清运','与施工方确认墙体性质、物业要求和清运安排。']
  ]],
  ['管线更新',[
   ['water','确认给排水改造和检测记录','核对更新范围、排水情况和验收记录。'],
   ['power','确认配电回路和用电点位','由专业电工复核线路和设备负荷，保存隐蔽工程资料。']
  ]],
  ['基层与饰面',[
   ['wet','复查厨卫防水和渗漏','记录闭水验收结果，核对楼下反馈。'],
   ['base','修复墙地基层，确认找平','复查拆旧后发现的空鼓、开裂和潮湿位置。'],
   ['finish','验收贴砖、地板与墙面','逐间确认铺装、色差和边角收口。']
  ]],
  ['安装与复验',[
   ['fixtures','安装洁具、灯具和适老设施','核对安装清单，检查家人使用是否方便。'],
   ['accept','复查整改，安排搬回','逐项确认用水、用电和设备，整理交付记录。']
  ]]
 ])
};
export const planTypes=Object.keys(progressTemplates);
export const allStages=[...new Set(Object.values(progressTemplates).flat().map(x=>x.stage))];
export function defaultPlan(type=planTypes[0]){
 return {id:'active-plan',kind:'plan',version:0,name:'施工方案',type,selected:progressTemplates[type].map(x=>x.id)};
}
export function resolveProgress(rows){
 const plan=rows.find(x=>x.kind==='plan')||defaultPlan();
 const base=progressTemplates[plan.type].filter(x=>plan.selected.includes(x.id));
 return {plan,items:merge(base,rows.filter(x=>x.kind!=='plan')),removedTasks:rows.filter(x=>x.kind==='task'&&x.deleted).map(x=>x.id)};
}
