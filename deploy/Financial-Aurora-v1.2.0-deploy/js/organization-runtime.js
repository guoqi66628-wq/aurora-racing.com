/* Organization context is tab-local. Business records retain separate keys. */
(() => {
 'use strict';
 const data=window.AuroraScenarioData;
 if(!data)throw Error('Organization data must load before context');
 const SWITCH_KEY='financial-aurora-account-switch';
 const organizations=data.organizations;
 let requested=null;
 try{requested=sessionStorage.getItem(SWITCH_KEY);sessionStorage.removeItem(SWITCH_KEY)}catch{}
 const active=organizations.find(org=>org.id===requested)||organizations.find(org=>org.id==='tech');
 document.documentElement.dataset.organization=active.id;
 const key=base=>active.isStudio?base:base+':org:'+active.id+(active.id==='tech'?':pdf-2026-v1':'');
 window.AuroraOrganizations=Object.freeze({active,organizations,key,seed:base=>data.seed(active.id,base),prepareBOM:source=>data.bom(active.id,source),statementConfig:()=>data.statementConfig(active.id)});
 window.addEventListener('DOMContentLoaded',()=>{
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const compact=n=>n>=1e8?(n/1e8).toLocaleString('zh-CN',{maximumFractionDigits:2})+' 亿':(n/1e4).toLocaleString('zh-CN',{maximumFractionDigits:1})+' 万';
  const breadcrumb=document.querySelector('.breadcrumb');
  if(breadcrumb){
   [...breadcrumb.childNodes].filter(node=>node.nodeType===Node.TEXT_NODE).forEach(node=>node.remove());
   const accounts=document.createElement('div');accounts.className='organization-accounts';
   accounts.innerHTML=`<button type="button" class="organization-switcher" id="organizationSwitcher" aria-label="${esc(active.name)}，切换账户" aria-haspopup="menu" aria-expanded="false" aria-controls="organizationMenu"><b>${esc(active.name)}</b><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button><div id="organizationMenu" class="organization-menu" role="menu" aria-label="切换账户" hidden><div class="organization-menu-heading" aria-hidden="true">切换账户</div>${organizations.map(org=>`<button type="button" role="menuitemradio" tabindex="-1" aria-checked="${org.id===active.id}" data-org-id="${esc(org.id)}"><span>${esc(org.name)}</span>${org.id===active.id?'<span class="organization-check" aria-hidden="true">✓</span>':''}</button>`).join('')}<div class="organization-menu-error" role="alert" hidden></div></div>`;
   breadcrumb.insertBefore(accounts,breadcrumb.querySelector('span'));
   const trigger=accounts.querySelector('.organization-switcher'),menu=accounts.querySelector('.organization-menu'),options=[...menu.querySelectorAll('[data-org-id]')];
   function close(restore=false){menu.hidden=true;trigger.setAttribute('aria-expanded','false');if(restore)trigger.focus()}
   function open(){menu.hidden=false;trigger.setAttribute('aria-expanded','true');menu.querySelector('[aria-checked="true"]').focus()}
   trigger.addEventListener('click',()=>menu.hidden?open():close(true));
   trigger.addEventListener('keydown',event=>{if(event.key==='ArrowDown'&&menu.hidden){event.preventDefault();open()}});
   menu.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();close(true);return}
    const index=options.indexOf(document.activeElement);
    const next={ArrowDown:(index+1)%options.length,ArrowUp:(index+options.length-1)%options.length,Home:0,End:options.length-1}[event.key];
    if(next!==undefined){event.preventDefault();options[next].focus()}
   });
   accounts.addEventListener('focusout',event=>{if(!accounts.contains(event.relatedTarget))close()});
   document.addEventListener('pointerdown',event=>{if(!accounts.contains(event.target))close()});
   menu.addEventListener('click',event=>{
    const id=event.target.closest('[data-org-id]')?.dataset.orgId;if(!id)return;
    if(id===active.id){close(true);return}
    try{sessionStorage.setItem(SWITCH_KEY,id)}catch{const error=menu.querySelector('.organization-menu-error');error.hidden=false;error.textContent='请允许浏览器保存账户选择后重试。';return}
    close();history.replaceState(null,'','#home');location.reload();
   });
  }
  const annual=document.createElement('span');annual.className='organization-annual';annual.id='organizationAnnual';document.querySelector('.glass-overview-head')?.append(annual);
  document.title=active.name+' · Financial Aurora';
  if(!active.isStudio){const budgetHeading=document.querySelector('.budget-panel h2');if(budgetHeading){[...budgetHeading.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).forEach(n=>n.remove());budgetHeading.append(document.createTextNode(active.budgetTitle||'年度项目预算'))}const budgetLabel=document.querySelector('.budget-total>span');if(budgetLabel)budgetLabel.textContent='年度总预算'}
  function refresh(){if(window.AuroraForecast?.active){window.AuroraForecastWorkspace?.refresh();return;}const snapshot=window.AuroraSuite?.snapshot?.();const incoming=snapshot?.transactions?.filter(t=>t.type==='in').reduce((n,t)=>n+t.amount,0);const value=(active.priorReceipts??active.annualReceipts-active.monthlyIncome)+(incoming??active.monthlyIncome);annual.textContent='全年收款 '+compact(value)+'元';annual.title='2026年累计收款：前期收款与当前10月收款合计';
   if(!active.isStudio){for(const [id,totalKey] of [['glassIncome','income'],['glassNet','net'],['glassOut','out']]){const node=document.getElementById(id);const num=snapshot?.totals?.[totalKey];if(node&&Number.isFinite(num)){node.title='¥'+num.toLocaleString('zh-CN',{maximumFractionDigits:2});node.textContent=Math.abs(num)>=1e6?(num/1e4).toLocaleString('zh-CN',{maximumFractionDigits:2})+'万':node.title}}
   }
   const footer=document.querySelector('.page-footer>span');if(footer)footer.textContent='© 2026 Financial Aurora · '+active.name;
  }
  document.addEventListener('aurora:finance-updated',refresh);refresh();
 });
})();
