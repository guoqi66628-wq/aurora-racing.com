/* Investor presentation. Cash-flow entries stay in source units (万元); arithmetic uses 100-yuan units. */
(() => {
  'use strict';
  const F = window.AuroraForecast;
  if (!F?.active) return;
  const table = F.source.statements.cashflow.rows;
  const field = label => table.find(r => r.label.replace(/\s/g, '') === label.replace(/\s/g, ''));
  const groups = [
    ['采购与外部服务', '购买商品及接受服务支付现金', '#bb97ff'],
    ['职工薪酬', '支付给职工及为职工支付现金', '#86d5c7'],
    ['固定资产购置', '购置固定资产支付现金', '#96b9fc'],
    ['软件与技术购置', '外购软件 / 技术支付现金', '#ecb989'],
    ['税费', '支付税金及附加、企业所得税', '#b0abc9'],
    ['产品质保', '支付自研产品质保款', '#dca5c7']
  ];
  const format = n => (n / 100).toLocaleString('zh-CN', {minimumFractionDigits:2, maximumFractionDigits:2});
  function data(annual) {
    const indices = F.years.map((year,i) => year <= F.year && (!annual || year === F.year) ? i : -1).filter(i=>i>=0);
    const sum = label => indices.reduce((n,i) => n + Math.round(field(label).values[i] * 100), 0);
    const now = F.current();
    const rows = groups.map(([name,label,color]) => ({name,color,value:sum(label)})).sort((a,b)=>b.value-a.value);
    const out = sum('自有经营现金流出小计') + sum('投资活动现金流出小计');
    return { rows, out, opening:annual ? Math.round(now.openingAvailableCash/100) : sum('股东投资收到现金（首年为年初）'),
      income:sum('自有经营现金流入小计'), end:Math.round(now.availableCash/100), restricted:Math.round(now.restrictedCash/100) };
  }
  const monitor = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="13" rx="2.5"/><path d="M12 17v3m-5 0h10"/></svg>';
  function init() {
    const utility = document.querySelector('#home .glass-utility');
    if (!utility || document.querySelector('#investmentBrief')) return;
    const all = data(false);
    const preview = document.createElement('section');
    preview.id = 'investmentBrief';
    preview.innerHTML = '<header><h2>投资资金去向</h2><span>截至 2026 年末</span></header><div class="ip-preview-total"><span>累计现金支出</span><strong>'+format(all.out)+'<small>万元</small></strong></div><div class="ip-stack" aria-hidden="true">'+all.rows.map(r=>'<i style="background:'+r.color+';flex:'+r.value+'"></i>').join('')+'</div><div class="ip-preview-rows">'+all.rows.slice(0,3).map(r=>'<div><i style="background:'+r.color+'"></i><span>'+r.name+'</span><b>'+format(r.value)+' 万</b></div>').join('')+'</div><button type="button" class="ip-launch">'+monitor+' 投资人大屏 <span aria-hidden="true">↗</span></button>';
    utility.prepend(preview);
    const dlg = document.createElement('dialog');
    dlg.id='investorDisplay'; dlg.setAttribute('aria-labelledby','ipHeading');
    dlg.innerHTML='<div class="ip-screen"><header class="ip-header"><div><div class="ip-org"><i></i> 极光科技有限公司</div><h2 id="ipHeading">投资资金去向</h2></div><div class="ip-tools"><div class="ip-period" role="group" aria-label="统计期间"><button type="button" data-period="all">投入至今</button><button type="button" data-period="year">2026 年度</button></div><button type="button" class="ip-close" aria-label="退出大屏">退出</button></div></header><div class="ip-board" aria-live="polite"></div><footer class="ip-foot"><span>来源：现金流量表 · 单位：万元</span><span>支出含经营回款支付的部分，未逐笔区分资金来源。</span></footer></div>';
    document.body.append(dlg);
    function show(mode) {
      const annual=mode==='year', d=data(annual);
      const metric=(op,label,val,kind)=>'<div class="ip-metric '+kind+'"><span>'+op+' '+label+'</span><strong>'+format(val)+'</strong></div>';
      const rows=d.rows.map(r=>'<li><div><span>'+r.name+'</span><strong>'+format(r.value)+'</strong></div><div class="ip-track"><i style="width:'+(100*r.value/d.out)+'%;background:'+r.color+'"></i></div></li>').join('');
      const residual=d.rows.reduce((t,r)=>t+r.value,0)-d.out;
      dlg.querySelector('.ip-board').innerHTML='<div class="ip-bridge">'+metric('',annual?'期初可动用现金':'股东投入',d.opening,'')+metric('＋','经营回款',d.income,'')+metric('−','现金支出',d.out,'')+metric('＝','期末可动用现金',d.end,'ip-ending')+'</div><div class="ip-detail"><section><div class="ip-title"><h3>现金支出构成</h3><span>'+(annual?'2026 年':'2025–2026 年累计')+'</span></div><ol>'+rows+'</ol>'+(residual?'<small class="ip-round">报表分项取整，与小计相差 '+format(Math.abs(residual))+' 万元。</small>':'')+'</section><aside><div class="ip-title"><h3>资金留存</h3><span>2026.12</span></div><div class="ip-balance"><span>仍可动用</span><strong>'+format(d.end)+'</strong><span>万元</span></div><div class="ip-reserve"><span>另有商户受限资金</span><strong>'+format(d.restricted)+' 万</strong></div><p>受限资金不计入公司可用余额。</p></aside></div>';
      dlg.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.period===mode)));
    }
    let full = false;
    preview.querySelector('button').onclick=()=>{
      show('all'); dlg.showModal(); dlg.querySelector('[data-period="all"]').focus();
      if(!document.fullscreenElement && document.documentElement.requestFullscreen) {
        full=true;
        document.documentElement.requestFullscreen().catch(()=>{full=false;});
      }
    };
    dlg.addEventListener('click',e=>{
      const period=e.target.closest('[data-period]');
      if(period) show(period.dataset.period);
      if(e.target.closest('.ip-close')) dlg.close();
    });
    dlg.addEventListener('close',()=>{
      if(full && document.fullscreenElement) document.exitFullscreen().catch(()=>{});
      full=false; preview.querySelector('button').focus();
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
