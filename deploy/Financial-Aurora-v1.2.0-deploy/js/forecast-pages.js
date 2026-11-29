/* Annual company pages backed by the supplied financial PDFs. */
(() => {
 'use strict';
 const F=window.AuroraForecast;
 if(!F?.active)return;
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const copyLabel=value=>String(value??'').replace(/（预算反推）/g,'').replace(/预算等效量/g,'年度等效量').replace(/预测单价/g,'参考单价').replace(/预测/g,'').replace(/测算/g,'').replace(/当前情景/g,'').replace(/控制预算/g,'合计').replace(/原计划/g,'原方案');
 const money=value=>Number.isFinite(value)?'¥'+value.toLocaleString('zh-CN',{maximumFractionDigits:2}):'—';
 const compact=value=>Number.isFinite(value)?(value/10000).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})+' 万元':'—';
 const index=year=>F.source.years.indexOf(year);
 const sections=()=>F.source.sections||[];
 const section=title=>sections().find(s=>s.title===title)||{title,rows:[],pages:[]};
 const rows=title=>section(title).rows||[];
 const clean=value=>String(value??'').replace(/\s/g,'');
 const find=(title,label)=>rows(title).find(r=>clean(r.label)===clean(label));
 const number=(title,label,year=F.year)=>find(title,label)?.values?.[index(year)];
 const amount=(title,label,year=F.year)=>{const value=number(title,label,year);return Number.isFinite(value)?value*10000:null};
 const printed=(row,year=F.year)=>{const i=index(year);return row.display?.[i]??(Number.isFinite(row.values?.[i])?row.values[i].toLocaleString('zh-CN',{maximumFractionDigits:3}):'—')};
 const pageReference=(row,fallback=[])=>{const pages=row.pages?.length?row.pages:fallback;return pages?.length?'第 '+pages.join('、')+' 页':'—'};
 const pick=(title,labels)=>labels.map(label=>find(title,label)).filter(Boolean);
 const financialRows=kind=>F.source.statements?.[kind]?.rows||[];
 const chosenStatement=(kind,labels)=>labels.map(label=>financialRows(kind).find(r=>clean(r.label)===clean(label)||clean(r.label).replace(/^(?:[一二三四五六七八九十]+、|减：|加：)/,'')===clean(label))).filter(Boolean);
 const metric=(label,value,hint='')=>`<div class="suite-metric"><span>${esc(label)}</span><strong>${esc(value)}</strong>${hint?`<small>${esc(hint)}</small>`:''}</div>`;
 const metrics=items=>`<div class="suite-metrics">${items.map(item=>metric(...item)).join('')}</div>`;
 const card=(title,content)=>`<section class="suite-card forecast-card"><h2>${esc(title)}</h2>${content}</section>`;
 const go=(route,label)=>`<button class="button" data-module="${esc(route)}">${esc(label||route)} →</button>`;
 const sourceName=kind=>kind==='income'?'利润表':kind==='cashflow'?'现金流量表':kind==='balance'?'资产负债表':'经营明细与投资回报';
 let exports=[];
 function table(list,title,options={}){
  const all=list.filter(r=>Array.isArray(r.values));
  exports.push({title,rows:all,source:options.source||'经营明细与投资回报'});
  const prior=F.year-1,current=F.year;
  return `<div class="suite-table-scroll forecast-table-scroll" tabindex="0" aria-label="${esc(title)}"><table class="suite-table forecast-table"><thead><tr><th>项目</th><th>${prior} 年</th><th>${current} 年</th><th>单位</th><th>来源</th></tr></thead><tbody>${all.map(r=>`<tr${/合计|总计|净利润|净流量|营业收入|可动用现金/.test(r.label)?' class="forecast-total"':''}><td>${esc(copyLabel(r.label))}</td><td>${esc(printed(r,prior))}</td><td class="forecast-current ${Number(r.values[index(current)])<0?'negative':''}">${esc(printed(r,current))}</td><td>${esc(r.unit||'万元')}</td><td><small>${esc(pageReference(r,options.pages))}</small></td></tr>`).join('')||'<tr><td colspan="5">该附表未提供独立明细。</td></tr>'}</tbody></table></div>`;
 }
 function fullSection(title,label=title){const s=section(title);return `<details class="forecast-details"><summary>${esc(copyLabel(label))} · 完整附表</summary>${table(s.rows||[],label,{pages:s.pages})}</details>`}
 const statementButtons=()=>`<div class="suite-pill-row">${[['income','利润表'],['cashflow','现金流量表'],['balance','资产负债表']].map(([kind,label])=>`<button class="button statement-detail" data-kind="${kind}">${label} · 明细 / 导出</button>`).join('')}</div>`;
 const simpleRows=(title,test)=>rows(title).filter(r=>test(r.label,r));
 function renderPage(page,route){
  if(!F.active)return false;
  const handled=['报表中心','工资与薪酬','研发成本','采购与供应商','库存台账','SKU 与销售','收支流水','赞助与应收','项目预算','报销与付款','待办中心','业务联动'];
  if(!handled.includes(route))return false;
  exports=[];
  const d=F.current(),year=F.year;
  let content='',title=route,caption='';
  if(route==='报表中心'){
   caption='三大报表与经营明细';
   content=metrics([['营业收入',compact(d.revenue)],['净利润',compact(d.profit),'净利率 '+Number(d.margin||0).toFixed(2)+'%'],['可动用现金',compact(d.availableCash)],['资产总额',compact(d.assets)]])+card('年度三大报表',statementButtons())+
    card('利润与费用',table(chosenStatement('income',['营业收入','营业成本','毛利润','销售费用','管理费用','研发费用（开发、试制及测试）','财务费用（借款利息）','所得税费用','净利润']),'利润与费用',{source:'利润表'}))+
    card('现金与营运资金',table(chosenStatement('cashflow',['自有经营现金流入小计','自有经营现金流出小计','自有经营活动现金净流量（付息前）','商户代收代付净增加（受限）','经营活动现金净流量','投资活动现金净流量','筹资活动现金净流量','现金及银行存款净增加额','期末货币资金','其中：可动用现金','其中：商户代收受限资金']),'现金与营运资金',{source:'现金流量表'}))+
    card('经营明细',fullSection('收入测算总表','收入总表')+fullSection('采购及库存')+fullSection('团队薪酬与编制')+fullSection('研发费用明细')+fullSection('设备购置与折旧')+fullSection('营运与资产')+fullSection('现金衔接与勾稽'));
  }
  if(route==='工资与薪酬'){
   caption='年度职能薪酬、岗位投入与应付薪酬';
   const s='团队薪酬与编制';
   content=metrics([['职能薪酬合计',compact(d.payrollCost)],['薪酬支付现金',compact(amount(s,'本期薪酬支付现金'))],['期末应付薪酬',compact(d.payrollPayable)],['全年等效编制',Number.isFinite(d.fte)?d.fte.toLocaleString('zh-CN')+' FTE':'—']])+
    card('职能薪酬与付款',table(pick(s,['销售薪酬预算','管理薪酬预算','研发薪酬预算','职能薪酬合计','期初应付薪酬','期末应付薪酬','本期薪酬支付现金']),'职能薪酬与付款'))+
    card('岗位薪酬构成',table(simpleRows(s,label=>label.includes('/ 全年薪酬')),'岗位薪酬构成'))+card('薪酬与编制明细',fullSection(s));
  }
  if(route==='研发成本'){
   caption='人员、试制材料、外协开发与验证投入';
   const s='研发费用明细';
   content=metrics([['研发费用',compact(d.rd)],['研发团队薪酬',compact(amount(s,'研发团队薪酬'))],['非薪酬研发',compact(amount(s,'非薪酬研发预算'))],['研发费用率',d.revenue?(d.rd/d.revenue*100).toFixed(2)+'%':'—']])+
    card('研发费用构成',table(simpleRows(s,label=>!label.includes('比例')&&!label.includes('－')&&!label.includes('当前营业收入')&&!label.includes(' / 收入')),'研发费用构成'))+
    card('相关成本',`<div class="suite-pill-row">${go('工资与薪酬','研发人员薪酬')}${go('采购与供应商','材料与外协投入')}${go('项目预算','设备与期间费用')}${go('整车成本 / BOM','工程部件成本')}</div>`+fullSection(s));
  }
  if(route==='采购与供应商'){
   caption='采购投入、配件成本与供应商往来';
   const s='采购及库存';
   content=metrics([['采购及履约投入',compact(d.procurement)],['供应商应付',compact(d.payables)],['供应商预付款',compact(amount('营运与资产','期末供应商预付款'))],['存货净额',compact(d.inventory)]])+
    card('采购配件与履约投入',table(pick(s,['制动及安全配件采购','避震与悬架配件采购','轻量化与空气动力学配件','电机、电控及结构材料','外协加工与装配','出厂检测、标定与质检','商品运输与包装','产品运输包装及交付','自营商品本期购入成本','自研产品本期投入成本','本期采购及履约成本投入合计']),'采购配件与履约投入'))+
    card('供应商往来',table(pick('营运与资产',['期末供应商预付款','期末供应商应付账款','供应商应付增加']),'供应商往来'))+card('采购与库存明细',fullSection(s));
  }
  if(route==='库存台账'){
   caption='自营商品与自研产品的库存滚动';
   const s='采购及库存';
   content=metrics([['存货原值',compact(amount(s,'期末存货原值合计'))],['跌价准备',compact(amount(s,'期末存货跌价准备'))],['存货净额',compact(d.inventory)],['采购及履约投入',compact(d.procurement)]])+
    card('商品与产品库存',table(pick(s,['自营商品期初库存原值','自营商品本期购入成本','自营商品成本合计','自营商品期末库存原值','自研产品期初库存原值','自研产品本期投入成本','已售自研产品成本','自研产品期末库存原值','期末存货原值合计','期末存货跌价准备','期末存货净额','当期存货减值损失']),'商品与产品库存'))+
    card('相关明细',`<div class="suite-pill-row">${go('采购与供应商','采购投入')}${go('SKU 与销售','商品与产品销售')}</div>`+fullSection(s));
  }
  if(route==='SKU 与销售'){
   title='商品、产品与销售';caption='业务收入、自营商品、自研产品与平台交易';
   const s='采购及库存';
   content=metrics([['营业收入',compact(d.revenue)],['自营商品收入',compact(amount(s,'自营商品收入'))],['自研产品收入',compact(amount(s,'自研产品收入'))],['期末存货净额',compact(d.inventory)]])+
    card('收入构成',table(financialRows('income').filter(r=>/收入|销售（总额）/.test(r.label)&&!r.label.includes('营业外')),'收入构成',{source:'利润表'}))+
    card('商品与产品毛利',table(pick(s,['自营商品收入','自营商品成本预算','自营商品成本合计','自研产品收入','自研产品成本预算','已售自研产品成本']),'商品与产品毛利'))+
    card('平台交易与交付',fullSection('平台电商与自研','平台、电商与自研产品')+fullSection('收入测算总表','收入与检测服务'));
  }
  if(route==='收支流水'){
   title='年度收支';caption='经营、投资和筹资现金流';
   content=metrics([['自有经营收款',compact(d.income)],['自有经营付款',compact(d.operatingOut)],['经营净现金流',compact(d.operating)],['货币资金净增加',compact(d.netCash)]])+
    card('年度现金收支',table(financialRows('cashflow'),'年度现金收支',{source:'现金流量表'}))+
    card('年末资金',table(chosenStatement('balance',['货币资金','其中：可动用现金','其中：商户代收受限资金']),'年末资金',{source:'资产负债表'}));
  }
  if(route==='赞助与应收'){
   title='收入与应收';caption='业务收入、回款、应收与预收';
   content=metrics([['营业收入',compact(d.revenue)],['自有经营收款',compact(d.income)],['期末应收净额',compact(d.receivables)],['客户预收款',compact(amount('营运与资产','期末合同负债 / 预收款'))]])+
    card('业务收入',table(financialRows('income').filter(r=>/收入|销售（总额）/.test(r.label)&&!r.label.includes('营业外')),'业务收入',{source:'利润表'}))+
    card('应收与回款',table(pick('营运与资产',['营业收入','期末应收 / 营业收入','等效账期（天）','期初应收原值','期末应收原值','当前坏账准备率','期末坏账准备','当年信用减值损失','期末应收净额','期末合同负债 / 预收款']),'应收与回款'))+
    card('门票、体验与合作',fullSection('门票体验及赞助'));
  }
  if(route==='项目预算'){
   title='年度费用与投入';caption='销售、管理、研发与资本开支';
   content=metrics([['销售费用',compact(d.salesExpense)],['管理费用',compact(d.managementExpense)],['研发费用',compact(d.rd)],['资本开支',compact(-d.investing)]])+
    card('期间费用',table(chosenStatement('income',['销售费用','其中：品牌、渠道与销售费用','其中：自研产品质保费用','管理费用','其中：薪酬、办公及行政','其中：外购软件 / 专利摊销','研发费用（开发、试制及测试）','财务费用（借款利息）']),'期间费用',{source:'利润表'}))+
    card('设备与资本投入',table(simpleRows('设备购置与折旧',label=>/购置|设备|工具|资本开支合计|本年外购软件/.test(label)&&!label.includes('已分配')&&!label.includes('尚未分配')),'设备与资本投入'))+
    card('费用分项',fullSection('市场推广和渠道')+fullSection('场地租金及物业费')+fullSection('设备购置与折旧'));
  }
  if(route==='报销与付款'){
   title='审批与付款';caption='年度付款与期末应付事项';
   content=metrics([['自有经营付款',compact(d.operatingOut)],['供应商应付',compact(d.payables)],['薪酬应付',compact(d.payrollPayable)],['投资付款',compact(-d.investing)]])+
    card('付款汇总',table(chosenStatement('cashflow',['购买商品及接受服务支付现金','支付给职工及为职工支付现金','支付税金及附加、企业所得税','支付自研产品质保款','自有经营现金流出小计','购置固定资产支付现金','外购软件 / 技术支付现金','投资活动现金流出小计']),'付款汇总',{source:'现金流量表'}))+
    card('期末应付',table(chosenStatement('balance',['应付供应商账款','应付商户待结算款','应付职工薪酬','应交税费','预计负债（质保）']),'期末应付',{source:'资产负债表'}));
  }
  if(route==='待办中心'){
   title='经营关注';caption='资金占用、到期结算与成本关注';
   content=metrics([['应收账款净额',compact(d.receivables)],['供应商应付',compact(d.payables)],['应付薪酬',compact(d.payrollPayable)],['受限资金',compact(d.restrictedCash)]])+
    card('往来与结算关注',`<div class="forecast-focus-list">${[
     ['客户回款与应收','赞助与应收',d.receivables],['供应商结算','采购与供应商',d.payables],['薪酬结算','工资与薪酬',d.payrollPayable],['库存周转','库存台账',d.inventory]
    ].map(([label,route,value])=>`<div class="suite-state"><span>${esc(label)}</span><strong>${esc(compact(value))}</strong>${go(route,'查看明细')}</div>`).join('')}</div>`)+
    card('营运资金明细',table(pick('营运与资产',['期末应收净额','期末存货净额','期末供应商预付款','期末供应商应付账款','期末合同负债 / 预收款','期末应付薪酬','期末应交税费','期末质保预计负债','商户受限资金＝待结算款']),'营运资金明细'));
  }
  if(route==='业务联动'){
   title='业务与财务';caption='采购、库存、收入、回款与成本归集';
   content=metrics([['采购及履约投入',compact(d.procurement)],['期末存货净额',compact(d.inventory)],['营业收入',compact(d.revenue)],['自有经营收款',compact(d.income)]])+
    card('经营链路',`<div class="forecast-flow">${[
     ['01','采购投入','采购与供应商',d.procurement],['02','期末库存','库存台账',d.inventory],['03','销售收入','SKU 与销售',d.revenue],['04','现金回款','收支流水',d.income]
    ].map(([no,label,route,value])=>`<button data-module="${esc(route)}"><small>${no}</small><span>${label}</span><strong>${esc(compact(value))}</strong></button>`).join('')}</div>`)+
    card('采购、销售与库存滚动',table(pick('采购及库存',['自营商品本期购入成本','自研产品本期投入成本','本期采购及履约成本投入合计','自营商品成本合计','已售自研产品成本','期末存货原值合计','期末存货跌价准备','期末存货净额','采购投入－已售成本－库存增加']),'采购、销售与库存滚动'))+
    card('应收与现金',table(pick('营运与资产',['营业收入','期初应收原值','期末应收原值','期末应收净额','期末合同负债 / 预收款','经营营运资金原值净额','经营营运资金增量']),'应收与现金'));
  }
  const actions=`<button class="button" data-annual-export>导出当前页 CSV</button>${route!=='报表中心'?go('报表中心','三大报表'):''}`;
  page.dataset.forecastRoute=route;
  page.innerHTML=`<div class="suite-head"><div><div class="eyebrow">FINANCIAL AURORA / ${year}</div><h1>${esc(title)}</h1><p>${year}年度 · ${esc(caption)}</p></div><div class="suite-actions">${actions}</div></div>${content}<div class="suite-footer-note">极光科技有限公司 · ${year}年度 · 金额单位按各表列示</div>`;
  return true;
 }
 document.addEventListener('click',event=>{
  if(!event.target.closest('[data-annual-export]'))return;
  const year=F.year,prior=year-1,quote=value=>'"'+String(value??'').replace(/"/g,'""')+'"';
  const content=[['极光科技有限公司',year+'年度'],['项目',prior+'年',year+'年','单位','来源','页码'],...exports.flatMap(group=>[[group.title],...group.rows.map(row=>[copyLabel(row.label),printed(row,prior),printed(row,year),row.unit||'万元',group.source,(row.pages||[]).join('、')])])].map(row=>row.map(quote).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\ufeff'+content],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=`极光科技_${year}_${document.querySelector('#suitePage h1')?.textContent||'经营明细'}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
 window.AuroraForecastPages=Object.freeze({renderPage});
})();
