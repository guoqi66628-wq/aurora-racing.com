/* Annual charts read the uploaded statements directly. No monthly interpolation. */
(() => {
 'use strict';
 const F=window.AuroraForecast;if(!F?.active)return;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const finite=n=>Number.isFinite(n)?n:0;
 const yuan=n=>Number.isFinite(n)?'¥'+n.toLocaleString('zh-CN',{maximumFractionDigits:2}):'—';
 const wan=n=>Number.isFinite(n)?(n/10000).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2}):'—';
 const pct=n=>Number.isFinite(n)?n.toFixed(1)+'%':'—';
 const rows=()=>F.rows.filter(d=>d.year<=F.year);
 const ico=n=>typeof icon==='function'?icon(n):'';
 const configs={
  income:{title:'利润表',en:'INCOME STATEMENT',icon:'activity',metric:'净利润',value:'profit',sub:d=>'净利率 '+pct(d.margin),series:[['revenue','营业收入','#8b55a5'],['profit','净利润','#d2ae62']]},
  cashflow:{title:'现金流量表',en:'CASH FLOW',icon:'wallet',metric:'经营现金净流量',value:'operating',sub:d=>'可动用现金 '+yuan(d.availableCash),series:[['operating','经营','#82509b'],['investing','投资','#c2a4d3'],['financing','筹资','#d2ae62']]},
  balance:{title:'资产负债表',en:'BALANCE SHEET',icon:'layers',metric:'资产总额',value:'assets',sub:d=>'资产负债率 '+pct(d.assets?d.liabilities/d.assets*100:null),series:[['assets','资产','#7b3d96'],['liabilities','负债','#c4a0d6'],['equity','净资产','#c7a254']]}
 };
 let mounted=false,focus=0,playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,pausedByPointer=false,timer=0,resizeTimer=0;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function chart(kind,data,W,H){
  const cfg=configs[kind],L=48,R=10,T=12,B=25,h=Math.max(30,H-T-B),w=Math.max(40,W-L-R);
  const values=data.flatMap(d=>cfg.series.map(([key])=>finite(d[key]))),low=Math.min(0,...values),high=Math.max(1,...values),raw=(high-low)/4;
  const power=10**Math.floor(Math.log10(raw)),step=([1,2,2.5,5,10].find(x=>x>=raw/power)||10)*power;
  const min=Math.floor(low/step)*step,max=Math.max(step,Math.ceil(high/step)*step),y=v=>T+h-(finite(v)-min)/(max-min)*h,slot=w/data.length,x=i=>L+slot*(i+.5);
  let s='';for(let v=min;v<=max+step*.01;v+=step){const Y=y(v);s+=`<line x1="${L}" y1="${Y}" x2="${W-R}" y2="${Y}" class="forecast-chart-grid"/><text x="${L-8}" y="${Y+4}" text-anchor="end" class="forecast-chart-axis">${(v/10000).toLocaleString('zh-CN',{maximumFractionDigits:1})}</text>`;}
  data.forEach((d,i)=>s+=`<rect x="${x(i)-slot*.42}" y="${T}" width="${slot*.84}" height="${h}" rx="9" class="forecast-year-band ${d.year===F.year?'is-current':''}"/>`);
  if(kind==='balance')cfg.series.forEach(([key,label,color])=>{s+=`<path d="${data.map((d,i)=>(i?'L':'M')+x(i)+','+y(d[key])).join(' ')}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>`;data.forEach((d,i)=>s+=`<circle cx="${x(i)}" cy="${y(d[key])}" r="4" fill="white" stroke="${color}" stroke-width="2"/>`);});
  else{const n=cfg.series.length,bw=Math.min(23,slot/(n+2)),gap=5;data.forEach((d,i)=>cfg.series.forEach(([key,label,color],j)=>{const v=finite(d[key]),height=Math.abs(y(v)-y(0)),X=x(i)-(n*bw+(n-1)*gap)/2+j*(bw+gap);s+=`<rect x="${X}" y="${Math.min(y(v),y(0))}" width="${bw}" height="${Math.max(v?2:1,height)}" rx="3" fill="${color}"/>`;}));}
  data.forEach((d,i)=>{s+=`<text x="${x(i)}" y="${H-7}" text-anchor="middle" class="forecast-chart-axis ${d.year===F.year?'is-current':''}">${d.year}</text><rect x="${x(i)-slot/2+2}" y="${T}" width="${slot-4}" height="${h}" fill="transparent" data-forecast-tip="${kind}" data-year="${d.year}" tabindex="0" role="button" aria-label="${d.year}年${cfg.title}，查看完整明细"/>`;});
  return `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${cfg.title}年度趋势，单位万元">${s}</svg>`;
 }
 function renderStatements(){
  const host=document.querySelector('#statementCards');if(!host)return;
  const data=rows(),d=F.current(),prior=data.at(-2),period=document.querySelector('#statementPeriod');if(period)period.textContent=data[0].year+'—'+F.year+'年';
  const range=document.querySelector('#statementRange');if(range)range.hidden=true;
  const badge=document.querySelector('#statementsTitle .soft-badge');if(badge)badge.textContent=F.year+'年度';
  host.innerHTML=Object.entries(configs).map(([kind,c])=>{const delta=prior?finite(d[c.value])-finite(prior[c.value]):null;return `<article class="panel statement-card forecast-statement-card" data-statement="${kind}"><div class="statement-card-head"><div><span class="statement-en">${c.en}</span><h3>${ico(c.icon)}${c.title}</h3></div><button class="text-button statement-detail" data-kind="${kind}">明细 ${ico('arrow')}</button></div><div class="statement-primary"><div><span>${F.year}年${c.metric}</span><strong>${wan(d[c.value])}<small>万元</small></strong></div><div class="statement-secondary"><b>${esc(c.sub(d))}</b><small>${delta===null?'年度资料':`较上年 ${delta>=0?'+':'−'}${wan(Math.abs(delta))} 万元`}</small></div></div><div class="statement-legend">${c.series.map(([,label,color])=>`<span><b style="background:${color}"></b>${label}</span>`).join('')}<small>万元</small></div><div class="statement-chart forecast-statement-chart" data-forecast-statement="${kind}"></div><div class="statement-insight">${kind==='income'?'营业收入 '+wan(d.revenue)+' 万元':kind==='cashflow'?'受限资金 '+wan(d.restrictedCash)+' 万元':'负债 '+wan(d.liabilities)+' 万元 · 权益 '+wan(d.equity)+' 万元'}</div></article>`;}).join('');
  host.querySelectorAll('[data-forecast-statement]').forEach(wrap=>{const box=wrap.getBoundingClientRect();wrap.innerHTML=chart(wrap.dataset.forecastStatement,data,Math.max(250,Math.round(box.width)||360),Math.max(115,Math.round(box.height)||180));});
  const foot=document.querySelector('.statements-foot');if(foot)foot.innerHTML='<span>年度发生额 / 年末余额 · 单位：万元</span><span>点击明细查看完整报表</span>';
 }
 function displayValue(row,index){const v=row.display?.[index];if(v!==undefined&&v!==null&&String(v)!=='')return String(v);const n=row.values?.[index];return n===null||n===undefined?'—':Number(n).toLocaleString('zh-CN',{maximumFractionDigits:4});}
 function tableHTML(section){
  const years=F.years.filter(y=>y<=F.year),indices=years.map(y=>F.years.indexOf(y));
  return `<div class="statement-table-wrap forecast-table-wrap"><table class="statement-table forecast-source-table"><thead><tr><th>项目</th><th>单位</th>${years.map(y=>`<th class="${y===F.year?'forecast-current-column':''}">${y}年</th>`).join('')}</tr></thead><tbody>${(section?.rows||[]).map(r=>`<tr class="${/合计|总计|净利润|净流量|营业收入|可动用现金/.test(r.label)?'emphasis':''}"><th>${esc(r.label)}</th><td class="forecast-row-unit">${esc(r.unit||'万元')}</td>${indices.map((index,i)=>`<td class="${years[i]===F.year?'forecast-current-column ':''}${Number(r.values?.[index])<0?'negative':''}">${esc(displayValue(r,index))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 }
 function exportSections(sections,title){
  const years=F.years.filter(y=>y<=F.year),indices=years.map(y=>F.years.indexOf(y)),all=[[title],['项目','单位',...years.map(y=>y+'年')]];
  sections.forEach((s,i)=>{if(sections.length>1)all.push([s.title]);(s.rows||[]).forEach(r=>all.push([r.label,r.unit||'万元',...indices.map(j=>displayValue(r,j))]));if(i<sections.length-1)all.push([]);});
  const cell=value=>{let s=String(value??'');if(/^[=+@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
  const blob=new Blob(['\ufeff'+all.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Financial_Aurora_'+title+'_'+F.year+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  if(typeof toast==='function')toast('年度资料已导出');
 }
 function detail(kind){
  const section=F.source.statements[kind];if(!section)return;
  const title=F.year+'年度 · '+(configs[kind]?.title||section.title);
  modal(title,`<div class="forecast-detail-top"><span>${F.years[0]}—${F.year}年</span><span>金额单位：万元</span></div>${tableHTML(section)}<div class="dialog-actions"><button class="button" id="forecastStatementExport">导出本表 CSV</button><button class="button primary" data-close>关闭</button></div>`,'FINANCIAL AURORA · 极光科技');
  document.querySelector('#forecastStatementExport').onclick=()=>exportSections([section],configs[kind]?.title||section.title);
 }
 function renderMotion(){
  const bars=document.querySelector('#motionBars'),trend=document.querySelector('#motionTrend');if(!bars||!trend)return;
  bars.classList.add('motion-card','motion-bars-card','forecast-motion-card');trend.classList.add('motion-card','motion-trend-card','forecast-motion-card');
  bars.innerHTML='<div class="motion-head"><h2>年度经营收付</h2><span class="forecast-unit">万元</span></div><div class="motion-summary"><span class="motion-focus-date"></span><span class="motion-legend"><i></i>自有收款<i class="out"></i>经营付款</span></div><div class="motion-chart forecast-motion-bars"></div><div class="motion-values"><span>收款<strong data-forecast-income></strong></span><span>付款<strong data-forecast-out></strong></span></div>';
  trend.innerHTML='<div class="motion-head"><h2>可动用现金趋势</h2><button type="button" class="motion-play" data-forecast-play aria-label="暂停年度回放"></button></div><div class="motion-balance"><strong data-forecast-balance></strong><span class="motion-focus-date"></span></div><div class="motion-trend-sub"><span>自有经营净现金流<b data-forecast-net></b></span><span>单位：元</span></div><div class="motion-chart forecast-motion-trend"></div><div class="motion-timeline"><button type="button" data-forecast-prev aria-label="上一个年度">‹</button><input type="range" min="0" max="'+(rows().length-1)+'" value="'+focus+'" step="1" aria-label="回放年度"><button type="button" data-forecast-next aria-label="下一个年度">›</button><span data-forecast-status></span></div>';
  const data=rows(),W=Math.max(280,Math.round(bars.clientWidth-36)),H=128,L=48,R=15,T=11,B=24,w=W-L-R,h=H-T-B;
  const max=Math.max(10000,...data.flatMap(d=>[finite(d.income),finite(d.operatingOut)])),scale=Math.ceil(max/10000)*10000,slot=w/data.length,x=i=>L+slot*(i+.5),y=v=>T+h-finite(v)/scale*h;
  let s='';for(let i=0;i<=3;i++){const value=scale*i/3,Y=y(value);s+=`<line class="motion-grid" x1="${L}" x2="${W-R}" y1="${Y}" y2="${Y}"/><text class="motion-axis" x="${L-8}" y="${Y+4}" text-anchor="end">${(value/10000).toLocaleString('zh-CN',{maximumFractionDigits:1})}</text>`;}
  data.forEach((d,i)=>{const bw=Math.min(34,slot*.22),gap=6;s+=`<g class="motion-bar-group forecast-motion-group" data-forecast-focus="${i}" role="button" tabindex="0" aria-label="聚焦${d.year}年度"><rect class="motion-focus-background" x="${x(i)-slot*.38}" y="${T-5}" width="${slot*.76}" height="${h+10}" rx="9"/><rect class="motion-bar income" x="${x(i)-bw-gap/2}" y="${y(d.income)}" width="${bw}" height="${Math.max(0,h*finite(d.income)/scale)}" rx="4"/><rect class="motion-bar out" x="${x(i)+gap/2}" y="${y(d.operatingOut)}" width="${bw}" height="${Math.max(0,h*finite(d.operatingOut)/scale)}" rx="4"/><text class="motion-axis" x="${x(i)}" y="${H-6}" text-anchor="middle">${d.year}</text><rect x="${x(i)-slot/2+3}" y="0" width="${slot-6}" height="${H}" fill="transparent"/></g>`;});
  bars.querySelector('.motion-chart').innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-label="${data[0].year}至${F.year}年度自有经营收付对比，单位万元" role="group">${s}</svg>`;
  const TW=Math.max(280,Math.round(trend.clientWidth-36)),TH=115,tl=19,tr=19,tt=13,tb=23,tw=TW-tl-tr,th=TH-tt-tb,lo=Math.min(0,...data.map(d=>finite(d.availableCash))),hi=Math.max(1,...data.map(d=>finite(d.availableCash))),pad=(hi-lo)*.15;
  const tx=i=>data.length===1?TW/2:tl+tw*i/(data.length-1),ty=v=>tt+th-(finite(v)-lo+pad)/(hi-lo+2*pad)*th;
  const line=data.map((d,i)=>(i?'L':'M')+tx(i)+','+ty(d.availableCash)).join(' ');
  let t=`<defs><linearGradient id="forecastCashArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="white" stop-opacity=".25"/><stop offset="1" stop-color="white" stop-opacity=".01"/></linearGradient></defs>`;
  for(let i=0;i<3;i++)t+=`<line class="motion-grid" x1="${tl}" x2="${TW-tr}" y1="${tt+i*th/2}" y2="${tt+i*th/2}"/>`;
  t+=`<path d="${line} L${tx(data.length-1)},${tt+th} L${tx(0)},${tt+th} Z" fill="url(#forecastCashArea)"/><path d="${line}" class="motion-trend-line"/><line class="motion-focus-line" data-forecast-focus-line y1="${tt-4}" y2="${tt+th}"/><circle class="motion-point-halo" r="11" data-forecast-halo/><circle class="motion-point" r="4.8" data-forecast-dot/>`;
  data.forEach((d,i)=>{t+=`<circle cx="${tx(i)}" cy="${ty(d.availableCash)}" r="3" fill="white" opacity=".5"/><text class="motion-axis" x="${tx(i)}" y="${TH-5}" text-anchor="${i===0?'start':'end'}">${d.year}</text><rect x="${tx(i)-Math.min(42,tw/4)}" y="${tt-6}" width="${Math.min(84,tw/2)}" height="${th+14}" fill="transparent" data-forecast-focus="${i}" tabindex="0" role="button" aria-label="聚焦${d.year}年可动用现金"/>`;});
  const target=trend.querySelector('.motion-chart');target.innerHTML=`<svg viewBox="0 0 ${TW} ${TH}" aria-label="年度可动用现金趋势，单位元" role="group">${t}</svg>`;data.forEach((d,i)=>{const point=target.querySelector(`[data-forecast-focus="${i}"]`);point.dataset.x=tx(i);point.dataset.y=ty(d.availableCash);});
  updateFocus();
 }
 function updateFocus(){
  const data=rows();focus=Math.max(0,Math.min(data.length-1,focus));const d=data[focus],bars=document.querySelector('#motionBars'),trend=document.querySelector('#motionTrend');if(!bars||!trend||!bars.querySelector('[data-forecast-income]'))return;
  bars.querySelector('.motion-focus-date').textContent=d.year+'年度';trend.querySelector('.motion-focus-date').textContent=d.year+'年末';
  bars.querySelector('[data-forecast-income]').textContent=yuan(d.income);bars.querySelector('[data-forecast-out]').textContent=yuan(d.operatingOut);trend.querySelector('[data-forecast-balance]').textContent=yuan(d.availableCash);trend.querySelector('[data-forecast-net]').textContent=yuan(d.ownOperating);
  bars.querySelectorAll('[data-forecast-focus]').forEach(el=>el.classList.toggle('is-focused',Number(el.dataset.forecastFocus)===focus));
  const p=trend.querySelector(`[data-forecast-focus="${focus}"]`),x=p?.dataset.x,y=p?.dataset.y;
  if(p){for(const sel of ['[data-forecast-dot]','[data-forecast-halo]']){const el=trend.querySelector(sel);el.setAttribute('cx',x);el.setAttribute('cy',y);}const line=trend.querySelector('[data-forecast-focus-line]');line.setAttribute('x1',x);line.setAttribute('x2',x);}
  const input=trend.querySelector('input');input.value=focus;input.setAttribute('aria-valuetext',d.year+'年，可动用现金'+yuan(d.availableCash));
  const button=trend.querySelector('[data-forecast-play]');button.textContent=playing?'Ⅱ':'▶';button.setAttribute('aria-label',playing?'暂停年度回放':'继续年度回放');button.setAttribute('aria-pressed',String(!playing));trend.querySelector('[data-forecast-status]').textContent=playing?'年度回放':'已暂停';
 }
 function setFocus(index,manual=false){focus=(index+rows().length)%rows().length;if(manual)playing=false;updateFocus();}
 function showTip(hit){const wrap=hit.closest('.forecast-statement-chart');if(!wrap)return;wrap.querySelector('.statement-tooltip')?.remove();const kind=hit.dataset.forecastTip,d=rows().find(d=>d.year===Number(hit.dataset.year)),cfg=configs[kind],tip=document.createElement('div');tip.className='statement-tooltip';tip.innerHTML=`<strong>${d.year}年度 · ${cfg.title}</strong>${cfg.series.map(([key,label,color])=>`<span><i style="background:${color}"></i>${label}<b>${yuan(d[key])}</b></span>`).join('')}`;wrap.append(tip);tip.style.left='8px';tip.style.top='0';}
 function init(){
  if(mounted)return;mounted=true;focus=Math.max(0,rows().findIndex(d=>d.year===F.year));renderStatements();renderMotion();
  document.addEventListener('click',e=>{const detailButton=e.target.closest('.statement-detail');if(detailButton){e.preventDefault();detail(detailButton.dataset.kind);return;}if(e.target.closest('[data-forecast-play]')){playing=!playing;updateFocus();return;}if(e.target.closest('[data-forecast-prev]'))setFocus(focus-1,true);if(e.target.closest('[data-forecast-next]'))setFocus(focus+1,true);const hit=e.target.closest('[data-forecast-focus]');if(hit)setFocus(Number(hit.dataset.forecastFocus),true);});
  document.addEventListener('input',e=>{if(e.target.matches('#motionTrend input[type=range]'))setFocus(Number(e.target.value),true);});
  document.addEventListener('pointerover',e=>{const hit=e.target.closest('[data-forecast-tip]');if(hit)showTip(hit);const p=e.target.closest('[data-forecast-focus]');if(p)setFocus(Number(p.dataset.forecastFocus));});
  document.addEventListener('pointerout',e=>{const hit=e.target.closest('[data-forecast-tip]');if(hit&&!hit.contains(e.relatedTarget))hit.closest('.forecast-statement-chart')?.querySelector('.statement-tooltip')?.remove();});
  document.addEventListener('focusin',e=>{if(e.target.matches('[data-forecast-tip]'))showTip(e.target);if(e.target.matches('[data-forecast-focus]'))setFocus(Number(e.target.dataset.forecastFocus));});
  document.addEventListener('keydown',e=>{const detailHit=e.target.closest('[data-forecast-tip]'),focusHit=e.target.closest('[data-forecast-focus]');if(!['Enter',' '].includes(e.key)||!detailHit&&!focusHit)return;e.preventDefault();if(detailHit)detail(detailHit.dataset.forecastTip);if(focusHit)setFocus(Number(focusHit.dataset.forecastFocus),true);});
  for(const sel of ['#motionBars','#motionTrend']){const node=document.querySelector(sel);node?.addEventListener('pointerenter',()=>pausedByPointer=true);node?.addEventListener('pointerleave',()=>pausedByPointer=false);}
  timer=setInterval(()=>{if(!playing||pausedByPointer||document.hidden||document.querySelector('#home')?.hidden||document.querySelector('dialog[open]')||document.documentElement.classList.contains('organization-pending'))return;setFocus(focus+1);},2400);
  window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{renderStatements();renderMotion();},130);});
  document.addEventListener('aurora:forecast-year',()=>{focus=Math.max(0,rows().findIndex(d=>d.year===F.year));renderStatements();renderMotion();});
  reduced.addEventListener('change',()=>{if(reduced.matches)playing=false;updateFocus();});
 }
 window.AuroraForecastCharts=Object.freeze({mount:init,refresh:()=>{if(mounted){renderStatements();renderMotion();}},detail,tableHTML,exportSections,pause:()=>{playing=false;updateFocus();},state:()=>({year:F.year,focusYear:rows()[focus]?.year,playing,years:rows().map(d=>d.year)})});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
