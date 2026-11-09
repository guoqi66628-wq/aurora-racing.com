/* Organization context is tab-local. Business records retain separate keys. */
(() => {
 'use strict';
 const data=window.AuroraScenarioData;
 if(!data)throw Error('Organization data must load before context');
 const ACTIVE='financial-aurora-active-org',HANDOFF='financial-aurora-enter-org';
 const read=k=>{try{return sessionStorage.getItem(k)}catch{return null}};
 const write=(k,v)=>{try{sessionStorage.setItem(k,v);return true}catch{return false}};
 const organizations=data.organizations;
 const active=organizations.find(o=>o.id===read(ACTIVE))||organizations[0];
 const entered=read(HANDOFF)===active.id;
 try{sessionStorage.removeItem(HANDOFF)}catch{}
 document.documentElement.dataset.organization=active.id;
 if(!entered)document.documentElement.classList.add('organization-pending');
 const key=base=>active.isStudio?base:base+':org:'+active.id;
 window.AuroraOrganizations=Object.freeze({active,organizations,key,seed:base=>data.seed(active.id,base),prepareBOM:source=>data.bom(active.id,source),statementConfig:()=>data.statementConfig(active.id)});
 window.addEventListener('DOMContentLoaded',()=>{
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const compact=n=>n>=1e8?(n/1e8).toLocaleString('zh-CN',{maximumFractionDigits:2})+' 亿':(n/1e4).toLocaleString('zh-CN',{maximumFractionDigits:1})+' 万';
  const arrows='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>';
  const identity={studio:{eyebrow:'RACING STUDIO',tag:'赛事与研发',mark:'01',desc:'从赛道出发，把每一份热爱落在实处。',focus:['赛车研发','出车测试','日常报销']},tech:{eyebrow:'AURORA TECHNOLOGY',tag:'研发与交付',mark:'02',desc:'从技术到产品，连接研发、小批量生产与客户。',focus:['零部件研发','小批量交付','供应商结款']},industrial:{eyebrow:'AURORA RACING TECHNOLOGY',tag:'制造与产线',mark:'03',desc:'从产品到规模，让制造、产能与资金协同运转。',focus:['规模化制造','产线建设','生产薪酬']}};
  let selected=active.id,initial=!entered,busy=false,lastFocus=null;
  const lobby=document.createElement('section');lobby.id='organizationLobby';lobby.className='organization-lobby';lobby.hidden=entered;lobby.tabIndex=-1;lobby.setAttribute('role','dialog');lobby.setAttribute('aria-modal','true');lobby.setAttribute('aria-labelledby','organizationTitle');
  lobby.innerHTML=`<div class="org-shell"><header class="org-header"><div class="org-brand"><img src="${esc(document.querySelector('.brand img').src)}" alt="极光"><span>Financial Aurora<small>组织工作台</small></span></div><span class="org-period">2026 <i></i> 财务与经营</span><button class="org-close" aria-label="返回当前工作台" ${initial?'hidden':''}>×</button></header><div class="org-intro"><div><span class="org-eyebrow">ONE PLATFORM. EVERY AMBITION.</span><h1 id="organizationTitle">每一份投入，<br><em>各归其位。</em></h1></div><p>选择你的业务工作空间<br><span>从赛道研发，到规模制造。</span></p></div><div class="org-cards" role="radiogroup" aria-label="选择组织">${organizations.map(o=>{const v=identity[o.id];return `<button type="button" class="org-card" role="radio" aria-checked="${o.id===selected}" data-org-id="${o.id}"><span class="org-card-top"><span class="org-badge">${v.tag}</span><span class="org-index">${v.mark}</span></span><span class="org-orbit-art" aria-hidden="true"><i></i><i></i><i></i></span><span class="org-card-identity"><small>${v.eyebrow}</small><strong>${esc(o.name)}</strong><span>${v.desc}</span></span><span class="org-scale"><small>全年累计收款</small><strong>${compact(o.annualReceipts)}<em>元</em></strong></span><span class="org-focus">${v.focus.map(t=>`<span>${t}</span>`).join('')}</span><span class="org-selected" aria-hidden="true">✓</span></button>`}).join('')}</div><footer class="org-footer"><span><b>03</b> 工作空间 <i></i> 独立账簿 · 同一平台</span><button type="button" id="organizationEnter">进入工作台 ${arrows}</button></footer><p class="org-error" role="alert"></p></div>`;
  document.body.append(lobby);
  function lock(on){document.documentElement.classList.toggle('organization-pending',on);document.querySelectorAll('.shell,#sidebar,#navOverlay').forEach(el=>el.inert=on)}
  function select(id){selected=id;lobby.querySelectorAll('[data-org-id]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.orgId===id)));lobby.querySelector('#organizationEnter').setAttribute('aria-label','进入'+organizations.find(o=>o.id===id).name)}
  function close(){if(initial)return;lobby.classList.add('is-leaving');setTimeout(()=>{lobby.hidden=true;lobby.classList.remove('is-leaving');lock(false);lastFocus?.focus()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:220)}
  function open(){lastFocus=document.activeElement;initial=false;select(active.id);lobby.querySelector('.org-close').hidden=false;lobby.hidden=false;lock(true);lobby.querySelector(`[data-org-id="${active.id}"]`).focus()}
  lobby.addEventListener('click',e=>{const card=e.target.closest('[data-org-id]');if(card)select(card.dataset.orgId);if(e.target.closest('.org-close'))close();if(e.target.closest('#organizationEnter')){if(busy)return;if(selected===active.id){initial=false;close();return}if(!write(ACTIVE,selected)||!write(HANDOFF,selected)){lobby.querySelector('.org-error').textContent='当前浏览器无法保存工作空间选择，请允许本站本地存储后重试。';return}busy=true;lobby.querySelector('#organizationEnter').disabled=true;lobby.classList.add('is-leaving');setTimeout(()=>location.reload(),matchMedia('(prefers-reduced-motion:reduce)').matches?0:240)}});
  lobby.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}if(['ArrowRight','ArrowLeft'].includes(e.key)&&e.target.matches('[data-org-id]')){e.preventDefault();const i=organizations.findIndex(o=>o.id===selected);select(organizations[(i+(e.key==='ArrowRight'?1:2))%3].id);lobby.querySelector(`[data-org-id="${selected}"]`).focus()}if(e.key==='Tab'){const buttons=[...lobby.querySelectorAll('button:not([hidden])')].filter(b=>!b.disabled);if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus()}}});
  const breadcrumb=document.querySelector('.breadcrumb');
  if(breadcrumb){[...breadcrumb.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).forEach(n=>n.remove());const trigger=document.createElement('button');trigger.className='organization-switcher';trigger.id='organizationSwitcher';trigger.dataset.orgOpen='';trigger.setAttribute('title','切换组织工作空间');trigger.setAttribute('aria-label',active.name+'，切换工作空间');trigger.innerHTML=`<b>${esc(active.shortName||active.name)}</b><span>⌄</span>`;breadcrumb.insertBefore(trigger,breadcrumb.querySelector('span'));trigger.addEventListener('click',open)}
  const annual=document.createElement('span');annual.className='organization-annual';annual.id='organizationAnnual';document.querySelector('.glass-overview-head')?.append(annual);
  document.title=active.name+' · Financial Aurora';
  if(!active.isStudio){const budgetHeading=document.querySelector('.budget-panel h2');if(budgetHeading){[...budgetHeading.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).forEach(n=>n.remove());budgetHeading.append(document.createTextNode(active.budgetTitle||'年度项目预算'))}const budgetLabel=document.querySelector('.budget-total>span');if(budgetLabel)budgetLabel.textContent='年度总预算'}
  function refresh(){const snapshot=window.AuroraSuite?.snapshot?.();const incoming=snapshot?.transactions?.filter(t=>t.type==='in').reduce((n,t)=>n+t.amount,0);const value=(active.priorReceipts??active.annualReceipts-active.monthlyIncome)+(incoming??active.monthlyIncome);annual.textContent='全年收款 '+compact(value)+'元';annual.title='2026年累计收款：前期收款与当前10月收款合计';
   if(!active.isStudio){for(const [id,totalKey] of [['glassIncome','income'],['glassNet','net'],['glassOut','out']]){const node=document.getElementById(id);const num=snapshot?.totals?.[totalKey];if(node&&Number.isFinite(num)){node.title='¥'+num.toLocaleString('zh-CN',{maximumFractionDigits:2});node.textContent=Math.abs(num)>=1e6?(num/1e4).toLocaleString('zh-CN',{maximumFractionDigits:2})+'万':node.title}}
   }
   const footer=document.querySelector('.page-footer>span');if(footer)footer.textContent='© 2026 Financial Aurora · '+active.name;
  }
  document.addEventListener('aurora:finance-updated',refresh);refresh();select(selected);lock(!entered);if(!entered)requestAnimationFrame(()=>lobby.focus({preventScroll:true}));
 });
})();
