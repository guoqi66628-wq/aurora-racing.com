/* Company 2026 presentation, backed by the user's supplied annual PDF data. */
(() => {
 'use strict';
 const F=window.AuroraForecast;if(!F?.active)return;
 const q=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const short=n=>Number.isFinite(n)?(n/10000).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})+'万':'—';
 const money=F.money;
 const set=(selector,text)=>{const el=q(selector);if(el)el.textContent=text;};
 const link=(route,text)=>`<button class="text-button" data-module="${route}">${text} →</button>`;
 const list=(items)=>items.map(([name,value,route])=>`<div class="annual-summary-row"><span>${esc(name)}</span><strong>${esc(short(value))}</strong>${route?link(route,'明细'):''}</div>`).join('');
 const sourceRow=(section,label)=>F.find(section,label);
 function refresh(){
  const d=F.current();
  set('#glassBalance',money(d.availableCash));set('.glass-balance>span','可动用现金');set('#glassOpening','期初可动用现金 '+short(d.openingAvailableCash)+'元');
  [['#glassIncome',d.income],['#glassNet',d.ownOperating],['#glassOut',d.operatingOut]].forEach(([id,value])=>{set(id,'¥'+short(value));const el=q(id);if(el)el.title=money(value);});
  const circles=q('.glass-orbits')?.children;
  ['本年经营收款','自有经营净流入','本年经营付款'].forEach((label,i)=>{if(circles?.[i]){circles[i].querySelector('span').textContent=label;circles[i].querySelector('small').textContent=['销售与服务收现','收款 − 经营付款','采购 · 薪酬 · 税费'][i];}});
  set('#organizationAnnual','2026年度');const a=q('#organizationAnnual');if(a)a.title='数据来源：用户提供的2026年度经营明细与三大报表';
  const stats=q('#stats');if(stats)stats.innerHTML=[['应收账款净额',d.receivables],['应付薪酬',d.payrollPayable],['应付供应商',d.payables]].map(([label,value])=>`<article class="stat"><div class="stat-label">${label}</div><div class="stat-value">${money(value)}</div></article>`).join('');
  set('.bom-panel .panel-heading h2','工程部件 BOM');set('.bom-footer>span:first-child','既有工程清单 · 年度费用分列');
  const date=q('.workspace-period');if(date)date.innerHTML='<span>2026 年度</span>';
  const button=q('#addButton');if(button){button.innerHTML='查看收支';button.onclick=()=>q('[data-route="收支流水"]')?.click();}
  const exportButton=q('#exportButton');if(exportButton){exportButton.innerHTML='导出报表';exportButton.onclick=()=>q('[data-route="报表中心"]')?.click();}
  const taskHeading=q('.tasks-panel .panel-heading h2');if(taskHeading)taskHeading.innerHTML='经营关注 <span id="taskCount" hidden></span>';const navCount=q('#navTaskCount');if(navCount)navCount.hidden=true;
  const taskList=q('#taskList');if(taskList)taskList.innerHTML=list([['应收账款',d.receivables,'赞助与应收'],['供应商结算',d.payables,'采购与供应商'],['薪酬结算',d.payrollPayable,'工资与薪酬']]);
  const warning=q('.tasks-panel .warning');if(warning){warning.removeAttribute('data-action');warning.dataset.module='报表中心';warning.textContent='商户受限资金 '+short(d.restrictedCash)+'元';warning.onclick=()=>q('[data-route="报表中心"]')?.click();}
  set('.tasks-panel .all-tasks','查看经营明细 →');const tasks=q('.tasks-panel .all-tasks');if(tasks){tasks.removeAttribute('data-action');tasks.dataset.module='待办中心';}
  set('.glass-purchase-preview h2','采购配件与履约');
  const preview=q('#glassPurchaseList');if(preview)preview.innerHTML=list(['制动及安全配件采购','避震与悬架配件采购','轻量化与空气动力学配件','电机、电控及结构材料'].map(label=>[label,F.amount('采购及库存',label),'采购与供应商']));
  const expensePanel=q('.reimburse-panel');if(expensePanel){
   set('.reimburse-panel h2','年度付款汇总');set('.reimburse-panel .source-label','2026 年度');
   const toolbar=expensePanel.querySelector('.table-toolbar');if(toolbar)toolbar.hidden=true;
   const table=expensePanel.querySelector('table');if(table)table.innerHTML='<thead><tr><th>付款项目</th><th>年度金额</th><th>查看</th></tr></thead><tbody id="expenseRows">'+[
    ['采购及服务付款','购买商品及接受服务支付现金','采购与供应商'],['职工薪酬付款','支付给职工及为职工支付现金','工资与薪酬'],['税金及所得税','支付税金及附加、企业所得税','报表中心'],['自研产品质保款','支付自研产品质保款','研发成本'],['固定资产购置','购置固定资产支付现金','项目预算'],['软件与技术购置','外购软件 / 技术支付现金','项目预算']
   ].map(([name,label,route])=>{const row=F.source.statements.cashflow.rows.find(r=>r.label.replace(/\s/g,'')===label.replace(/\s/g,''));return `<tr><td>${name}</td><td><strong>${esc(row?.display?.[1]??'—')} 万元</strong></td><td>${link(route,'查看')}</td></tr>`;}).join('')+'</tbody>';
   const expenseNote=expensePanel.querySelector('.table-footer>span:first-child');if(expenseNote){expenseNote.id='expenseFootnote';expenseNote.textContent='2026年1—12月';}const expenseFoot=expensePanel.querySelector('.table-footer>span:last-child');if(expenseFoot)expenseFoot.innerHTML='合计 <strong id="expenseTotal">'+short(d.out)+'元</strong>';
  }
  set('.supplier-panel h2','供应商与薪酬往来');set('.supplier-panel .panel-heading small','2026 年末');
  const supplierList=q('#supplierList');if(supplierList)supplierList.innerHTML=list([['应付供应商账款',d.payables,'采购与供应商'],['应付职工薪酬',d.payrollPayable,'工资与薪酬'],['供应商预付款',F.amount('营运与资产','期末供应商预付款'),'采购与供应商']]);
  set('.supplier-total strong',money(d.payables));
  const budget=q('.budget-panel');if(budget){
   set('.budget-panel h2','年度费用构成');set('.budget-total>span','期间费用');set('.budget-total strong',money(d.rd+d.salesExpense+d.managementExpense));set('.budget-total .soft-badge','研发占收入 '+(d.rd/d.revenue*100).toFixed(0)+'%');
   const stack=budget.querySelector('.budget-stack');if(stack){const total=d.rd+d.salesExpense+d.managementExpense;stack.innerHTML=[d.rd,d.salesExpense,d.managementExpense].map(n=>`<span style="width:${n/total*100}%"></span>`).join('');stack.setAttribute('aria-label','研发、销售、管理费用占比');}
   const legend=budget.querySelector('.budget-legend');if(legend)legend.innerHTML=list([['研发费用',d.rd,'研发成本'],['销售费用',d.salesExpense,'项目预算'],['管理费用',d.managementExpense,'项目预算']]);
   const rows=budget.querySelector('.budget-rows');if(rows)rows.innerHTML=list([['年度资本开支',-d.investing,'项目预算'],['职能薪酬合计',d.payrollCost,'工资与薪酬']]);
  }
  const sponsor=q('.sponsor-panel');if(sponsor){let body=sponsor.querySelector('.annual-sponsor');if(!body){body=document.createElement('div');body.className='annual-sponsor';sponsor.querySelector('.sponsor-note').before(body);}sponsor.querySelectorAll('.sponsor-row').forEach(el=>el.remove());if(body)body.innerHTML=list([['营业收入',d.revenue,'SKU 与销售'],['经营收款',d.income,'收支流水'],['应收账款净额',d.receivables,'赞助与应收']]);set('.sponsor-panel h2','收入与回款');set('.sponsor-panel .sponsor-note','2026 年度 · 收入、回款与应收');}
  const trade=q('#tradeHome');if(trade){trade.innerHTML='<div class="panel-heading"><h2>经营链路</h2></div>'+list([['采购及履约投入',d.procurement,'采购与供应商'],['期末存货净额',d.inventory,'库存台账']]);}
  const activity=q('#homeRecentActivity .activity-list');if(activity)activity.innerHTML='<div class="activity"><span>2026</span><p>年度经营明细与三大报表已更新</p></div>';
  const search=q('#globalSearch');if(search){search.placeholder='2026 年度经营工作台';search.disabled=true;}
  set('.page-footer>span','© 2026 Financial Aurora · 极光科技有限公司');
 }
 function init(){
  document.documentElement.classList.add('annual-company');
  refresh();
  const page=q('#suitePage');if(page&&!page.hidden)window.AuroraForecastPages?.renderPage(page,decodeURIComponent(location.hash.slice(1)));
  window.FinancialStatements=Object.freeze({scenarioId:'tech',period:'2026',rows:F.rows.filter(r=>r.year<=2026),provenance:{kind:'user-provided-pdf',version:F.source.version}});
 }
 window.AuroraForecastWorkspace=Object.freeze({refresh});
 document.addEventListener('aurora:finance-updated',refresh);
 document.addEventListener('DOMContentLoaded',init,{once:true});
})();
