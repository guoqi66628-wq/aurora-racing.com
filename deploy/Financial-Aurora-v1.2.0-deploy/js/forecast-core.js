/* PDF source adapter. Source display values are retained without rebalancing. */
(() => {
 'use strict';
 const source=window.AuroraForecastSource;
 const active=window.AuroraOrganizations?.active.id==='tech'&&!!source;
 if(!active){window.AuroraForecast=Object.freeze({active:false});return;}
 const year=2026,years=source.years,clean=s=>String(s??'').replace(/\s/g,'');
 const findRow=(rows,label)=>rows?.find(r=>clean(r.label)===clean(label));
 const section=title=>source.sections.find(s=>s.title===title);
 const find=(title,label)=>findRow(section(title)?.rows,label);
 const val=(rows,labels,y=year)=>{for(const label of [].concat(labels)){const r=findRow(rows,label);if(r)return r.values[years.indexOf(y)]??null;}return null;};
 const amount=(title,label,y=year)=>{const n=val(section(title)?.rows,label,y);return n===null?null:Math.round(n*10000);};
 const statement=(kind,labels,y)=>{const n=val(source.statements[kind]?.rows,labels,y);return n===null?null:Math.round(n*10000);};
 const percentage=(kind,label,y)=>val(source.statements[kind]?.rows,label,y);
 const rows=years.map(y=>{
  const I=labels=>statement('income',labels,y),C=labels=>statement('cashflow',labels,y),B=labels=>statement('balance',labels,y);
  const d={year:y,revenue:I(['一、营业收入','营业收入']),cogs:I(['二、营业成本','营业成本']),profit:I(['六、净利润','净利润']),grossProfit:I(['三、毛利润','毛利润']),margin:percentage('income','净利率',y),rd:I('研发费用（开发、试制及测试）'),salesExpense:I('销售费用'),managementExpense:I('管理费用'),tax:I('减：所得税费用'),operating:C('经营活动现金净流量'),ownOperating:C('自有经营活动现金净流量（付息前）'),investing:C('投资活动现金净流量'),financing:C('筹资活动现金净流量'),netCash:C('现金及银行存款净增加额'),cash:C('期末货币资金'),availableCash:C('其中：可动用现金'),restrictedCash:C('其中：商户代收受限资金'),openingCash:C('加：期初货币资金'),income:C('自有经营现金流入小计'),operatingOut:C('自有经营现金流出小计'),assets:B('资产总计'),liabilities:B('负债合计'),equity:B('所有者权益合计'),receivables:B('应收账款（净额）'),inventory:B('存货（净额）'),fixed:B('固定资产净值'),payables:B('应付供应商账款'),payrollPayable:B('应付职工薪酬'),payrollCost:amount('团队薪酬与编制','职能薪酬合计',y),fte:val(section('团队薪酬与编制')?.rows,'全年等效编制合计（FTE）',y),procurement:amount('采购及库存','本期采购及履约成本投入合计',y)};
  d.out=d.operatingOut===null||d.investing===null?null:d.operatingOut-d.investing;
  d.openingAvailableCash=y===years[0]?0:C('加：期初货币资金')-statement('cashflow','其中：商户代收受限资金',y-1);
  return Object.freeze(d);
 });
 const current=()=>rows.find(d=>d.year===year);
 const money=n=>n===null||!Number.isFinite(n)?'—':'¥'+n.toLocaleString('zh-CN',{maximumFractionDigits:2});
 function seed(base){
  const d=current(),tx=[];
  const add=(type,value,label,category='经营')=>{if(value>0)tx.push({id:'PDF-2026-'+String(tx.length+1).padStart(3,'0'),day:31,date:'2026-12-31',type,amount:value,label,category,ref:'PDF-2026年度汇总'});};
  add('in',d.income,'全年自有经营收款');
  add('in',amount('营运与资产','商户受限资金增加'),'商户受限资金增加');
  add('out',d.operatingOut,'全年自有经营付款');add('out',-d.investing,'固定资产及软件购置','投资');
  return {version:base?.version||1,orgId:'tech',tradeOpeningCash:d.openingCash,transactions:tx,expenses:[],suppliers:[],sponsors:[],bom:[],budgets:[{id:'赛车研发',amount:d.rd,committed:0},{id:'赛事与测试',amount:d.salesExpense,committed:0},{id:'工作室运营',amount:d.managementExpense,committed:0}],payroll:[],skus:[],sales:[],requests:[],tasks:[],activities:[],settings:{name:'极光科技有限公司',owner:'财务与运营部',currency:'CNY',dataOrigin:'用户提供PDF年度资料'},scenario:{kind:'user-provided-pdf',version:source.version,period:'2026',unit:'CNY',sourceUnit:'万元'},audit:[]};
 }
 window.AuroraForecast=Object.freeze({active,year,years,source,rows,current,section,find,amount,money,seed,setYear(){return year;}});
})();
