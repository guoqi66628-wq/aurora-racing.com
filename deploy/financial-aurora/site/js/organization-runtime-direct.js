/* Organization context is tab-local. Business records retain separate keys. */
(() => {
 'use strict';
 const data=window.AuroraScenarioData;
 if(!data)throw Error('Organization data must load before context');
 const ACTIVE='financial-aurora-active-org';
 const read=k=>{try{return sessionStorage.getItem(k)}catch{return null}};
 const write=(k,v)=>{try{sessionStorage.setItem(k,v);return true}catch{return false}};
 const organizations=data.organizations;
 const active=organizations.find(o=>o.id===read(ACTIVE))||organizations[0];
 document.documentElement.dataset.organization=active.id;
 const key=base=>active.isStudio?base:base+':org:'+active.id;
 window.AuroraOrganizations=Object.freeze({active,organizations,key,seed:base=>data.seed(active.id,base),prepareBOM:source=>data.bom(active.id,source),statementConfig:()=>data.statementConfig(active.id)});
 window.addEventListener('DOMContentLoaded',()=>{
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const compact=n=>n>=1e8?(n/1e8).toLocaleString('zh-CN',{maximumFractionDigits:2})+' 亿':(n/1e4).toLocaleString('zh-CN',{maximumFractionDigits:1})+' 万';
  const breadcrumb=document.querySelector('.breadcrumb');
  if(breadcrumb){
   [...breadcrumb.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).forEach(n=>n.remove());
   const wrapper=document.createElement('div');
   wrapper.className='organization-menu';
   wrapper.innerHTML=`<button type="button" class="organization-switcher" id="organizationSwitcher" aria-label="${esc(active.name)}，切换工作空间" aria-expanded="false" aria-controls="organizationOptions"><b>${esc(active.shortName||active.name)}</b><span aria-hidden="true">⌄</span></button><div class="organization-options" id="organizationOptions" hidden><div class="organization-options-heading">切换工作空间</div>${organizations.map(o=>`<button type="button" class="organization-option" data-org-id="${esc(o.id)}" ${o.id===active.id?'aria-current="true"':''}><span>${esc(o.name)}</span>${o.id===active.id?'<span aria-hidden="true">✓</span>':''}</button>`).join('')}<p class="organization-menu-error" role="alert" hidden>无法保存工作空间选择，请允许本站使用会话存储后重试。</p></div>`;
   breadcrumb.insertBefore(wrapper,breadcrumb.querySelector('span'));
   const trigger=wrapper.querySelector('#organizationSwitcher');
   const options=wrapper.querySelector('#organizationOptions');
   const close=()=>{options.hidden=true;trigger.setAttribute('aria-expanded','false')};
   trigger.addEventListener('click',()=>{const open=options.hidden;options.hidden=!open;trigger.setAttribute('aria-expanded',String(open))});
   options.addEventListener('click',event=>{
    const choice=event.target.closest('[data-org-id]');
    if(!choice||!organizations.some(o=>o.id===choice.dataset.orgId))return;
    if(choice.dataset.orgId===active.id){close();trigger.focus();return}
    if(!write(ACTIVE,choice.dataset.orgId)){options.querySelector('.organization-menu-error').hidden=false;return}
    location.reload();
   });
   document.addEventListener('pointerdown',event=>{if(!wrapper.contains(event.target))close()});
   wrapper.addEventListener('keydown',event=>{if(event.key==='Escape'&&!options.hidden){event.preventDefault();close();trigger.focus()}});
   wrapper.addEventListener('focusout',event=>{if(event.relatedTarget&&!wrapper.contains(event.relatedTarget))close()});
  }
  const annual=document.createElement('span');annual.className='organization-annual';annual.id='organizationAnnual';document.querySelector('.glass-overview-head')?.append(annual);
  document.title=active.name+' · Financial Aurora';
  if(!active.isStudio){const budgetHeading=document.querySelector('.budget-panel h2');if(budgetHeading){[...budgetHeading.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).forEach(n=>n.remove());budgetHeading.append(document.createTextNode(active.budgetTitle||'年度项目预算'))}const budgetLabel=document.querySelector('.budget-total>span');if(budgetLabel)budgetLabel.textContent='年度总预算'}
  function refresh(){const snapshot=window.AuroraSuite?.snapshot?.();const incoming=snapshot?.transactions?.filter(t=>t.type==='in').reduce((n,t)=>n+t.amount,0);const value=(active.priorReceipts??active.annualReceipts-active.monthlyIncome)+(incoming??active.monthlyIncome);annual.textContent='全年收款 '+compact(value)+'元';annual.title='2026年累计收款：前期收款与当前10月收款合计';
   if(!active.isStudio){for(const [id,totalKey] of [['glassIncome','income'],['glassNet','net'],['glassOut','out']]){const node=document.getElementById(id);const num=snapshot?.totals?.[totalKey];if(node&&Number.isFinite(num)){node.title='¥'+num.toLocaleString('zh-CN',{maximumFractionDigits:2});node.textContent=Math.abs(num)>=1e6?(num/1e4).toLocaleString('zh-CN',{maximumFractionDigits:2})+'万':node.title}}}
   const footer=document.querySelector('.page-footer>span');if(footer)footer.textContent='© 2026 Financial Aurora · '+active.name;
  }
  document.addEventListener('aurora:finance-updated',refresh);refresh();
 });
})();