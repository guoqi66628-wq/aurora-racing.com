'use strict';
/* Deterministic synthetic organization scenarios, requested for product presentation.
 * Amounts are CNY. These fixtures are not records of any real company and do not
 * replace the studio's uploaded workbook, local records, or accounting evidence.
 * Annual receipts = January–September receipts + October cash receipts;
 * recognized revenue is maintained separately in the statement snapshots. */
(() => {
 const copy = value => JSON.parse(JSON.stringify(value));
 const sum = (rows, field) => Math.round(rows.reduce((total, row) => total + (typeof field === 'function' ? field(row) : row[field]), 0) * 100) / 100;
 const allocate = (total, weights) => {
  const cents = Math.round(total * 100), totalWeight = weights.reduce((a,b) => a+b,0);
  const result = weights.map(weight => Math.floor(cents * weight / totalWeight));
  result[result.length-1] += cents - result.reduce((a,b) => a+b,0);
  return result.map(value => value / 100);
 };
 const organizations = [
  {id:'studio',isStudio:true,name:'极光方程式赛车队',shortName:'赛车工作室',eyebrow:'RACING STUDIO',description:'赛车研发、赛季运营与校园合作',annualReceipts:600000,priorReceipts:504000,monthlyIncome:96000,monthlyOut:57360,openingCash:90000,projectLabels:{'赛车研发':'赛车研发','赛事与测试':'赛事与测试','工作室运营':'工作室运营'},scope:'车队 · 赛季项目',scaleLabel:'60 万',budgetSpent:null,rdTestingCost:11600},
  {id:'tech',isStudio:false,name:'极光科技有限公司',shortName:'极光科技',eyebrow:'AURORA TECHNOLOGY',description:'赛车技术服务、自研产品与平台运营',annualReceipts:4571400,priorReceipts:0,monthlyIncome:4571400,monthlyOut:4006100,openingCash:6400100,reportYear:2026,dataVersion:'pdf-20261117-v1',projectLabels:{'赛车研发':'赛车部件研发','赛事与测试':'样件验证与交付','工作室运营':'公司运营'},scope:'技术服务 · 产品与平台',scaleLabel:'2026 年度',budgetSpent:{'赛车研发':2340000,'赛事与测试':890000,'工作室运营':650000},bomBaseline:2054000,rdTestingCost:146000,bomTitle:'AR-P26 小批量交付 BOM',bomScope:'10 套赛车部件交付批次',costTitle:'研发与交付成本',budgetTitle:'年度研发与交付预算'},
  {id:'industrial',isStudio:false,name:'极光赛车科技有限公司',shortName:'极光赛车科技',eyebrow:'AURORA RACING TECHNOLOGY',description:'赛车部件规模化生产与产线建设',annualReceipts:360000000,priorReceipts:312000000,monthlyIncome:48000000,monthlyOut:42600000,openingCash:62000000,projectLabels:{'赛车研发':'量产产品与工艺研发','赛事与测试':'产线建设与设备验收','工作室运营':'制造与经营运营'},scope:'规模制造 · 产线建设',scaleLabel:'3.6 亿',budgetSpent:{'赛车研发':73800000,'赛事与测试':86500000,'工作室运营':46200000},bomBaseline:70658000,rdTestingCost:2280000,bomTitle:'AR-M26 量产批次 BOM',bomScope:'400 套赛车部件生产批次',costTitle:'量产批次成本',budgetTitle:'年度制造与产线预算'}
 ];
 const find = id => organizations.find(org => org.id === id) || organizations[0];
 const fixtureProvenance = {kind:'synthetic-scenario',version:'organizations-2026.10-v1',period:'2026-10',description:'用户授权编排的虚构组织业务数据，仅用于网站功能与规模场景展示；未连接企业实账或银行账户。'};

 // Physical racing components: [name, sale price, inventory unit cost, stock, system].
 const skuRows = [
  ['双活塞制动卡钳',6800,4100,32,'BR'],['电机控制器 80 kW',12500,8200,18,'MO'],
  ['7075 铝合金立柱',2800,1620,64,'SU'],['碳纤维前翼总成',18600,11800,12,'FR'],
  ['高压配电盒 PDU',9200,5800,24,'EL'],['六点式安全带',1800,1080,48,'MS'],
  ['齿条式转向器',4800,2850,30,'ST'],['10 英寸锻造轮辋',3200,1920,80,'WT'],
  ['浮动式制动盘',1600,920,96,'BR'],['电池模组 6.4 kWh',24500,16800,12,'MO'],
  ['双通道轮速采集模块',1450,810,60,'EL'],['可调阻尼减振器',8900,5600,28,'SU']
 ];
 const supplierRows = [
  ['锐衡精密制造','7075 铝合金立柱毛坯',128000,64000,2],
  ['曜石复材技术','碳纤维前翼总成',156000,78000,3],
  ['朗驱电控技术','电机控制器 80 kW',164000,82000,1],
  ['科沐制动技术','双活塞制动卡钳',98400,49200,0],
  ['恒域储能部件','电池模组 6.4 kWh',201600,100800,9],
  ['铭衡悬架技术','可调阻尼减振器',134400,67200,11],
  ['星泊电气连接','高压连接器与屏蔽线束',48600,24300,4],
  ['钧成锻造工艺','10 英寸锻造轮辋',76800,38400,7],
  ['维准精密传动','齿条式转向器',68400,0,6],
  ['致锐测试仪器','扭矩传感器与标定模块',42600,0,10]
 ];
 const techPayroll = [
  ['陈屿','研发','机械设计',18000,2500,1600],['林知夏','研发','电控开发',19500,3000,1800],
  ['许之恒','研发','复材结构',17000,1800,1500],['周越','研发','试验验证',15000,1800,1200],
  ['顾宁','生产','样件工艺',13500,1500,1050],['沈川','生产','小批量装配',11800,1200,950],
  ['唐安','运营','供应链',12500,1000,1100],['程沐','运营','客户交付',12000,1300,1000],
  ['宋禾','管理','财务',11800,800,900],['陆景','管理','项目管理',16800,2000,1400]
 ];
 const industrialPayroll = [
  ['一车间机加工班组','生产','机加工一车间',680000,96000,62400],['二车间装配班组','生产','总成装配',520000,72000,46800],
  ['复材成型班组','生产','复材成型',390000,57000,35100],['质量与计量中心','生产','质量检测',285000,36000,25650],
  ['电控研发中心','研发','电控研发',368000,62000,33120],['结构与工艺研发组','研发','产品工艺',326000,48000,29340],
  ['设备与安全保障组','生产','设备运维',248000,32000,22320],['供应链与仓储中心','运营','供应链物流',216000,28000,19440],
  ['营销与客户交付中心','运营','客户交付',196000,35000,17640],['财务与行政中心','管理','财务行政',188000,20000,16920]
 ];
 const techExpenses = [
  ['轮毂立柱耐久验证费','周越','样件验证与交付','悬架系统',18600],['电机控制器 EMC 测试','林知夏','赛车部件研发','电机及传动',26800],
  ['前翼模具改型外协尾款','许之恒','赛车部件研发','车架与车身',32000],['小批量交付包装工装','程沐','样件验证与交付','交付工装',12400],
  ['卡钳活塞密封件加急采购','唐安','赛车部件研发','制动系统',6800],['客户试装现场差旅','陈屿','样件验证与交付','现场验证',4260],
  ['减振器台架测试耗材','周越','样件验证与交付','悬架系统',5900],['设计软件年度许可','陆景','赛车部件研发','研发工具',48000],
  ['供应商首件检验差旅','顾宁','样件验证与交付','质量检验',3680],['10 月办公场地租金','宋禾','公司运营','运营费用',24000],
  ['转向器样件热处理','顾宁','赛车部件研发','转向系统',7800],['客户技术资料印制','程沐','公司运营','客户交付',1680]
 ];
 const industrialExpenses = [
  ['二期装配线设备验收进度款','制造工程中心','产线建设与设备验收','装配产线',2800000],
  ['一车间 10 月生产班组薪酬核准','人力资源中心','制造与经营运营','生产工资',713600],
  ['伺服压装设备供应商结款','设备工程部','产线建设与设备验收','压装设备',1680000],
  ['复材固化炉安装工程款','基建工程部','产线建设与设备验收','复材产线',2360000],
  ['800 套电机定转子总成采购','战略采购部','量产产品与工艺研发','电机及传动',4120000],
  ['制动总成自动测试线预验收','质量中心','产线建设与设备验收','制动检测',960000],
  ['量产批次外协热处理结算','工艺工程部','制造与经营运营','外协加工',428000],
  ['厂区 10 月电力与空压能源费','生产保障部','制造与经营运营','能源费用',682000],
  ['400 套成品总成交付物流','供应链中心','制造与经营运营','客户交付',186000],
  ['研发样车疲劳耐久试验费','研发试验中心','量产产品与工艺研发','耐久验证',356000],
  ['产线安全防护改造验收款','安全环境部','产线建设与设备验收','安全设施',285000],
  ['客户批量质量问题返工申请','质量中心','制造与经营运营','质量改善',124000]
 ];
 function seed(id, base) {
  const org = find(id);
  if (id === 'tech' && window.AuroraForecast?.active) return window.AuroraForecast.seed(base);
  if (org.isStudio) return base;
  const industrial = id === 'industrial', prefix = industrial ? 'AM' : 'AT';
  const skus = skuRows.map(([name,price,cost,stock,system],i) => ({id:prefix+'-SKU-'+String(i+1).padStart(3,'0'),name,price:industrial?Math.round(price*.92):price,cost:industrial?Math.round(cost*.86):cost,stock:stock*(industrial?24:1),system,costConfirmed:true,priceConfirmed:true,source:'组织部件目录',category:system,unit:'件'}));
  const sales = skus.map((sku,i) => {
   const qty = [8,6,12,5,4,6,10,8,12,20,6,4][i] * (industrial?30:1);
   return {id:prefix+'-SO-1026-'+String(i+1).padStart(3,'0'),name:(industrial?['华曜赛道装备','砺行动力系统','峰驰车辆工程','启衡赛车制造'][i%4]:['星驰竞技车队','澄海汽车工程','凌峰赛车研发','弧光运动科技'][i%4])+' · '+sku.name,sku:sku.id,status:i<4?'已收款':'待收款',qty,amount:qty*sku.price,cost:qty*sku.cost};
  });
  const suppliers = supplierRows.map(([name,item,amount,paid,skuIndex],i) => ({id:prefix+'-PO-1026-'+String(i+1).padStart(3,'0'),name,item,amount:amount*(industrial?32:1),paid:paid*(industrial?32:1),date:'2026-'+(i<2?'10-'+(28+i):'11-'+String(i-1).padStart(2,'0')),received:true,sku:skus[skuIndex].id}));
  const payroll = (industrial?industrialPayroll:techPayroll).map(([name,role,department,salary,bonus,deduction],i) => ({id:prefix+'-WG-'+String(i+1).padStart(3,'0'),name,role,department,base:salary,bonus,deduction,paid:i<6?salary+bonus-deduction:0}));
  const expenses = (industrial?industrialExpenses:techExpenses).map(([purpose,person,project,system,amount],i) => ({id:prefix+'-BX-1026-'+String(i+1).padStart(3,'0'),purpose,person,project,system,amount,approval:i<4?'已通过':i<8?(industrial?'财务总监审批中':'项目负责人审批中'):i<10?'已通过':'已退回',state:i<4?'pending':i<8?'review':i<10?'paid':'rejected'}));
  const transactions = [];
  const add = (day,type,amount,label,ref,category) => {
   if (!amount) return;
   transactions.push({id:prefix+'-TX-'+String(transactions.length+1).padStart(3,'0'),day,type,amount:Math.round(amount*100)/100,label,ref:ref||'',category:category||'经营',date:'2026-10-'+String(day).padStart(2,'0')});
  };
  sales.filter(sale=>sale.status==='已收款').forEach((sale,i)=>add(2+i*3,'in',sale.amount,sale.name+'货款',sale.id));
  const receiptLabels = industrial ? ['Q4 动力总成批次预付款','制动系统批量交付回款','轻量化车身项目进度款','电池箱体年度框架回款','转向系统客户结算','减振器批次验收尾款','轮毂与立柱总成交付款','量产技术服务项目回款'] : ['控制器联合研发里程碑款','复材结构开发项目回款','小批量电池箱交付预付款','悬架系统定制项目进度款','传感器采集系统开发回款','转向器适配技术服务款','制动总成测试服务回款','下一批赛车部件订单定金'];
  const remainder = org.monthlyIncome-sum(transactions.filter(t=>t.type==='in'),'amount');
  allocate(remainder,[15,13,18,12,11,9,10,12]).forEach((amount,i)=>add([4,8,12,15,18,22,26,30][i],'in',amount,receiptLabels[i],prefix+'-CT-'+String(i+1).padStart(3,'0')));
  suppliers.filter(p=>p.paid>0).forEach((p,i)=>add([3,6,9,12,16,20,24,28][i],'out',p.paid,p.item+' · '+p.name,p.id));
  payroll.filter(row=>row.paid>0).forEach((row,i)=>add(25+i%2,'out',row.paid,row.name+' · 10 月薪酬',row.id));
  expenses.filter(row=>row.state==='paid').forEach((row,i)=>add(21+i*2,'out',row.amount,row.purpose,row.id));
  const investing = industrial?6000000:180000;
  const capitalLabels = industrial?['二期机加工产线设备进度款','自动装配与终检线设备验收款']:['动力测试台架设备验收款','高压安全检测设备交付款'];
  allocate(investing,[6,4]).forEach((amount,i)=>add(14+i*13,'out',amount,capitalLabels[i],prefix+'-CAPEX-'+(i+1),'投资'));
  const paymentLabels = industrial ? ['铝合金与钢材月度采购结算','量产电机定转子批次结款','产线安装与配套工程进度款','厂区能源与设备运维支出','10 月税费缴付','量产外协加工与交付结算'] : ['外协精加工批次结款','研发试验与标定服务费','质量检验与校准支出','仓储物流与交付运费','10 月税费缴付','技术服务与运营支出'];
  const outRemainder = org.monthlyOut-sum(transactions.filter(t=>t.type==='out'),'amount');
  allocate(outRemainder,[22,25,16,12,10,15]).forEach((amount,i)=>add([5,11,17,23,29,31][i],'out',amount,paymentLabels[i],prefix+'-PAY-'+String(i+1).padStart(3,'0')));
  transactions.sort((a,b)=>a.day-b.day||a.id.localeCompare(b.id));
  const budgets = industrial ? [{id:'赛车研发',amount:98000000,committed:6800000},{id:'赛事与测试',amount:120000000,committed:18600000},{id:'工作室运营',amount:80000000,committed:9200000}] : [{id:'赛车研发',amount:2800000,committed:320000},{id:'赛事与测试',amount:1600000,committed:185000},{id:'工作室运营',amount:1200000,committed:96000}];
  return {
   version:base?.version||1,orgId:id,tradeOpeningCash:org.openingCash,transactions,expenses,suppliers,payroll,skus,sales,budgets,bom:[],requests:[],
   sponsors:[{id:prefix+'-CT-101',name:industrial?'轻量化总成年度框架合同':'底盘控制器联合开发合同',kind:'现金',amount:industrial?26000000:640000,paid:industrial?18000000:420000,date:'2026-11-10'},{id:prefix+'-CT-102',name:industrial?'电驱系统量产交付合同':'赛车悬架定制交付合同',kind:'现金',amount:industrial?38000000:980000,paid:industrial?31000000:650000,date:'2026-11-18'},{id:prefix+'-CT-103',name:industrial?'制动系统批量采购合同':'复材车身开发合同',kind:'现金',amount:industrial?19600000:480000,paid:industrial?14800000:280000,date:'2026-11-25'}],
   tasks:(industrial?['二期装配线验收资料归档','生产工资批次复核','电机批次到货质量确认','11 月资金付款排程','量产库存月末盘点','重点客户应收对账']:['卡钳首件检验签字','控制器批次发货确认','客户验收资料归档','供应商尾款核对','11 月研发预算复核','月底部件库存盘点']).map((name,i)=>({id:prefix+'-TK-'+(i+1),name,done:i===2})),
   activities:[{action:industrial?'二期装配线验收计划已更新':'小批量交付排程已更新',time:'10:20'},{action:industrial?'生产工资批次待复核':'供应商对账单待复核',time:'09:45'}],
   settings:{name:org.name,owner:industrial?'集团财务中心':'财务与运营部',currency:'CNY',dataOrigin:'用户授权的虚构组织场景'},
   scenario:copy(fixtureProvenance),annualReceiptHistory:allocate(org.priorReceipts,[7,8,9,10,11,12,13,14,16]).map((amount,i)=>({month:i+1,amount})),
   audit:[{time:'2026-10-31 09:00:00',action:'载入组织场景初始数据',user:'工作台'}]
  };
 }

 // The same eight engineering systems are used by the component illustrations.
 // Costs below represent one complete production batch, never one 360m-yuan car.
 const systems = [['BR','制动系统','#702d8d'],['MO','电机及传动系统','#a275bd'],['FR','车架与车身','#d6b465'],['EL','电子系统','#b99cd1'],['MS','涂装与装配','#7f93ba'],['ST','转向系统','#98b6a1'],['SU','悬架系统','#c192a4'],['WT','轮辋与轮胎','#b9b3ca']];
 const partRows = {
  BR:[['双活塞制动卡钳',40,4100,'铝合金'],['浮动式制动盘',40,920,'合金钢'],['制动主缸',20,680,'铝合金'],['不锈钢编织制动油管',40,240,'不锈钢'],['制动踏板总成',10,1280,'7075 铝合金']],
  MO:[['电机控制器 80 kW',10,8200,'电子组件'],['永磁同步驱动电机',20,11800,'电机总成'],['电池模组 6.4 kWh',10,16800,'锂电模组'],['一级减速齿轮组',20,1850,'渗碳合金钢'],['半轴与等速万向节',20,1680,'合金钢']],
  FR:[['碳纤维单体壳',10,14500,'碳纤维预浸料'],['碳纤维前翼总成',10,11800,'碳纤维'],['碳纤维尾翼总成',10,9600,'碳纤维'],['防滚架焊接总成',10,2800,'铬钼钢'],['侧箱与扩散器',20,1900,'碳纤维']],
  EL:[['高压配电盒 PDU',10,5800,'电子组件'],['车辆控制器 VCU',10,4200,'电子组件'],['高低压线束总成',10,3650,'铜导体'],['轮速采集模块',40,810,'电子组件'],['绝缘监测模块',10,1600,'电子组件']],
  MS:[['六点式安全带',10,1080,'织带与钢件'],['座椅及固定组件',10,850,'碳纤维'],['全车装配紧固件包',10,780,'合金钢'],['车身涂装与标识',10,1200,'涂料与贴膜'],['运输固定工装',10,1600,'钢制工装']],
  ST:[['齿条式转向器',10,2850,'钢与铝合金'],['转向柱与万向节',10,980,'合金钢'],['碳纤维方向盘',10,1650,'碳纤维'],['转向横拉杆',20,360,'7075 铝合金'],['快拆连接器',10,620,'铝合金']],
  SU:[['7075 铝合金立柱',40,1620,'7075 铝合金'],['可调阻尼减振器',40,5600,'减振器总成'],['碳纤维悬架连杆',80,420,'碳纤维'],['摇臂与推杆总成',40,680,'7075 铝合金'],['球头与关节轴承包',40,390,'轴承钢']],
  WT:[['10 英寸锻造轮辋',40,1920,'锻造铝合金'],['赛道热熔轮胎',40,1460,'橡胶'],['轮毂中心锁紧螺母',40,260,'7075 铝合金'],['轮毂轴承',40,350,'轴承钢'],['气门嘴与动平衡配件',40,65,'金属与橡胶']]
 };
 const bomCache = {};
 function bom(id, source) {
  const org = find(id);
  if (org.isStudio) return source;
  if (bomCache[id]) return copy(bomCache[id]);
  const industrial = id==='industrial', prefix=industrial?'AM':'AT', parts=[];
  for (const [systemId,systemName] of systems) for (const [name,baseQty,baseCost,material] of partRows[systemId]) {
   const quantity=baseQty*(industrial?40:1),unitCost=industrial?Math.round(baseCost*.86):baseCost,total=quantity*unitCost,index=parts.length+1;
   const [materials,process,fastener,tooling]=allocate(total,[72,21,2,5]);
   const sourceRef={file:'组织场景成本配置',sheet:org.bomScope,row:index,totalCell:'cost['+index+']',formula:'quantity × unitCost',origin:'synthetic-scenario'};
   parts.push({id:prefix+'-BOM-'+String(index).padStart(4,'0'),code:prefix+'-'+systemId+'-'+String(index).padStart(3,'0'),name,type:'part',level:1,systemId,systemName,assembly:systemName,parentAssemblyId:null,quantity,unitCost,total,material,makeBuy:['FR','SU','ST'].includes(systemId)?'自制':'外购',description:org.bomScope+' · '+name,costs:{material:materials/quantity,processing:process/quantity,fastener:fastener/quantity,tooling:tooling/quantity},componentTotals:{material:materials,process,fastener,tooling},source:sourceRef,raw:{name,qty:quantity,unitCost,totalCost:total},children:[],fcaSheets:[],issueIds:[]});
  }
  const totals={material:0,process:0,fastener:0,tooling:0};
  parts.forEach(p=>Object.keys(totals).forEach(k=>{totals[k]=Math.round((totals[k]+p.componentTotals[k])*100)/100}));
  const sourceTotal=sum(parts,'total');
  const result={meta:{title:org.bomTitle,version:'AURORA-'+prefix+'-2026-BATCH-v1',currency:'CNY',origin:'synthetic-scenario',scenarioId:id,batchQuantity:industrial?400:10,scope:org.bomScope,sourceTotal,detailTotal:sourceTotal,componentTotal:sourceTotal,componentDifference:0,componentTotals:totals,missingCostCount:0,sourceRows:parts.length,partsCount:parts.length,notes:['用户授权编排的虚构组织场景成本，不来源于 E27 工作簿。',org.bomScope+'；不包含厂房、产线设备及期间工资，相关支出列于预算和财务模块。'],sourceTotals:[{sheet:org.bomScope,cell:'sum(parts.total)',value:sourceTotal,formula:'SUM(quantity × unitCost)'}],files:[{name:'组织场景成本配置',description:'人工编排场景种子；非 Excel 源表'}]},systems:systems.map(([systemId,name,color])=>({id:systemId,name,color,total:sum(parts.filter(p=>p.systemId===systemId),'total'),count:parts.filter(p=>p.systemId===systemId).length,components:Object.fromEntries(Object.keys(totals).map(key=>[key,sum(parts.filter(p=>p.systemId===systemId),p=>p.componentTotals[key])])),source:{file:'组织场景成本配置',sheet:org.bomScope,row:systems.findIndex(s=>s[0]===systemId)+1}})),parts,issues:[],fca:{records:[],notes:['该组织使用批次成本配置，未引用赛车比赛 FCA 工作簿。']},standards:{records:[],notes:['该组织成本来自自定义场景配置，不适用比赛标准表。'],versionLabels:[]}};
  bomCache[id]=result;return copy(result);
 }
 function statementConfig(id) {
  if(find(id).isStudio) return null;
  const industrial=id==='industrial';
  const ledger=seed(id,{version:1});
  const reconciliation={inventory:sum(ledger.skus,r=>r.stock*r.cost),salesReceivable:sum(ledger.sales.filter(r=>r.status==='待收款'),'amount'),contractReceivable:sum(ledger.sponsors,r=>r.amount-r.paid),supplierPayable:sum(ledger.suppliers,r=>r.amount-r.paid),expensePayable:sum(ledger.expenses.filter(r=>r.state==='pending'),'amount'),payrollPayable:sum(ledger.payroll,r=>r.base+r.bonus-r.deduction-r.paid)};
  const changes={receivables:industrial?900000:20000,inventory:industrial?700000:10000,payables:industrial?500000:10000};
  const opening={cash:industrial?47000000:1200000,receivables:reconciliation.salesReceivable+reconciliation.contractReceivable-6*changes.receivables,inventory:reconciliation.inventory-6*changes.inventory,fixed:industrial?96000000:1800000,payables:reconciliation.supplierPayable+reconciliation.expensePayable+reconciliation.payrollPayable-6*changes.payables,debt:industrial?48000000:650000};
  opening.equity=opening.cash+opening.receivables+opening.inventory+opening.fixed-opening.payables-opening.debt;
  const revenues=industrial?[27000000,29000000,31000000,33000000,36000000,42000000]:[780000,860000,940000,1020000,1080000,1180000];
  const cogs=industrial?[18000000,19000000,20000000,21500000,23500000,27000000]:[430000,470000,500000,550000,580000,630000];
  const operating=industrial?[5000000,6200000,6600000,7400000,8400000,11400000]:[180000,220000,200000,260000,280000,400000];
  const investing=industrial?[-3000000,-3200000,-4000000,-4000000,-4400000,-6000000]:[-100000,-100000,-100000,-120000,-120000,-180000];
  const taxes=industrial?[420000,480000,530000,580000,680000,840000]:[12000,15000,17000,21000,25000,28000];
  return {scenarioId:id,provenance:copy(fixtureProvenance),opening,reconciliation,inputs:revenues.map((revenue,i)=>({month:5+i,revenue,cogs:cogs[i],tax:taxes[i],operating:operating[i],investing:investing[i],financing:0,receivables:opening.receivables+(i+1)*changes.receivables,inventory:opening.inventory+(i+1)*changes.inventory,payables:opening.payables+(i+1)*changes.payables,depreciation:industrial?900000:20000}))};
 }
 window.AuroraScenarioData=Object.freeze({organizations:Object.freeze(organizations),seed,bom,statementConfig,provenance:Object.freeze(fixtureProvenance)});
})();
