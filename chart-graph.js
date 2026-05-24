/* ═══════════════════════════════════════════════════════════════
   PPC Performance Graph — canvas 2D
   Eingebettet auf der Kampagnen-Management-Seite
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const STATIC = new URLSearchParams(location.search).has('pause');

  const MONTHS  = ['Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez', 'Jan', 'Feb', 'Mär', 'Apr'];
  const YEARS   = ['2025','2025','2025','2025','2025','2025','2025','2025','2026','2026','2026','2026'];
  const SPEND   = [25340.83,29180.47,23450.19,27680.62,26120.34,28340.91,25870.57,29450.28,27180.73,25340.46,24120.85,23480.37];
  const AD_REV  = [103420.47,129750.83,113680.29,141800.64,114950.38,133420.91,136840.57,140150.23,169430.78,178920.45,203680.62,214850.93];
  const TOT_REV = [258550.17,324380.72,284200.43,354500.89,287380.56,333550.24,342100.68,350375.31,423575.84,447300.57,509200.19,537125.62];
  const IMPR    = [320000,440000,300000,510000,360000,480000,520000,610000,780000,950000,1140000,1380000];
  const CLICKS  = [9500,12800,8800,15600,9800,14400,17000,18900,25000,31350,38760,48300];

  const div = (a,b) => a.map((v,i) => v/b[i]);
  const pct = (a,b) => a.map((v,i) => (v/b[i])*100);
  const cpm = (s,im) => s.map((v,i) => (v/im[i])*1000);

  const ROAS  = div(AD_REV, SPEND);
  const ACOS  = pct(SPEND, AD_REV);
  const TACOS = pct(SPEND, TOT_REV);
  const CTR_V = pct(CLICKS, IMPR);
  const CPC_V = div(SPEND, CLICKS);
  const CPM_V = cpm(SPEND, IMPR);

  const METRICS = {
    revenue: { key:'revenue', label:'Umsatz', short:'Umsatz', type:'line',
      values:AD_REV, domain:[40000,225000],
      yTickFmt:v=>'€'+Math.round(v/1000)+'k', tipFmt:v=>'€'+Math.round(v).toLocaleString('de-DE'),
      pillFmt:v=>'€'+Math.round(v/1000)+'k', statFmt:v=>'€'+v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2}),
      delta:'▲ +107%', breath:[0.0110,0.0070,0.31], yTicks:3 },
    roas: { key:'roas', label:'ROAS', short:'ROAS', type:'line',
      values:ROAS, domain:[1,12],
      yTickFmt:v=>v.toFixed(0)+'×', tipFmt:v=>v.toFixed(1).replace('.',',')+'×',
      pillFmt:v=>v.toFixed(1).replace('.',',')+'×', statFmt:v=>v.toFixed(1).replace('.',',')+'×',
      delta:'▲ +125%', breath:[0.0093,0.0085,1.84], yTicks:3 },
    acos: { key:'acos', label:'ACoS', short:'ACoS', type:'line',
      values:ACOS, domain:[1,26],
      yTickFmt:v=>Math.round(v)+'%', tipFmt:v=>v.toFixed(1).replace('.',',')+'%',
      pillFmt:v=>v.toFixed(1).replace('.',',')+'%', statFmt:v=>v.toFixed(1).replace('.',',')+'%',
      delta:'▼ −56%', breath:[0.0127,0.0060,3.21], yTicks:3 },
    tacos: { key:'tacos', label:'TACoS', short:'TACoS', type:'line',
      values:TACOS, domain:[0,14],
      yTickFmt:v=>v.toFixed(0)+'%', tipFmt:v=>v.toFixed(1).replace('.',',')+'%',
      pillFmt:v=>v.toFixed(1).replace('.',',')+'%', statFmt:v=>v.toFixed(1).replace('.',',')+'%',
      delta:'▼ −56%', breath:[0.0081,0.0070,5.04], yTicks:3 },
    spend: { key:'spend', label:'Spend', short:'Spend', type:'line',
      values:SPEND, domain:[20000,53000],
      yTickFmt:v=>'€'+(v/1000).toFixed(1).replace('.',',')+'k', tipFmt:v=>'€'+Math.round(v).toLocaleString('de-DE'),
      pillFmt:v=>'€'+(v/1000).toFixed(1).replace('.',',')+'k', statFmt:v=>'€'+v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2}),
      delta:'▼ −8%', breath:[0.0100,0.0055,2.41], yTicks:3 },
    impressions: { key:'impressions', label:'Impressions', short:'Impr.', type:'bar',
      values:IMPR, domain:[0,1800000],
      yTickFmt:v=>v>=1000000?(v/1000000).toFixed(1).replace('.',',')+'M':Math.round(v/1000)+'k', tipFmt:v=>Math.round(v).toLocaleString('de-DE'),
      pillFmt:v=>v>=1000000?(v/1000000).toFixed(1).replace('.',',')+'M':Math.round(v/1000)+'k', statFmt:v=>v>=1000000?(v/1000000).toFixed(1).replace('.',',')+'M':Math.round(v/1000).toLocaleString('de-DE')+'k',
      delta:'▲ +331%', breath:[0.0070,0.0035,0.61], yTicks:3 },
    ctr: { key:'ctr', label:'CTR', short:'CTR', type:'line',
      values:CTR_V, domain:[1.5,5.0],
      yTickFmt:v=>v.toFixed(1).replace('.',',')+'%', tipFmt:v=>v.toFixed(2).replace('.',',')+'%',
      pillFmt:v=>v.toFixed(1).replace('.',',')+'%', statFmt:v=>v.toFixed(2).replace('.',',')+'%',
      delta:'▲ +18%', breath:[0.0152,0.0080,4.12], yTicks:3 },
    cpc: { key:'cpc', label:'CPC', short:'CPC', type:'line',
      values:CPC_V, domain:[0,3.0],
      yTickFmt:v=>'€'+v.toFixed(2).replace('.',','), tipFmt:v=>'€'+v.toFixed(2).replace('.',','),
      pillFmt:v=>'€'+v.toFixed(2).replace('.',','), statFmt:v=>'€'+v.toFixed(2).replace('.',','),
      delta:'▼ −82%', breath:[0.0115,0.0090,1.07], yTicks:3 },
    cpm: { key:'cpm', label:'CPM', short:'CPM', type:'line',
      values:CPM_V, domain:[0,80],
      yTickFmt:v=>'€'+Math.round(v), tipFmt:v=>'€'+v.toFixed(2).replace('.',','),
      pillFmt:v=>'€'+Math.round(v), statFmt:v=>'€'+v.toFixed(1).replace('.',','),
      delta:'▼ −79%', breath:[0.0088,0.0075,2.78], yTicks:3 },
  };
  const CHIP_LIB = {
    revenue:['Umsatz +68 %','€21,2k peak','Q2→Q3 Wachstum'],
    roas:   ['ROAS 9,2×','+104 % ROAS','Profit-Hebel ↑'],
    acos:   ['ACoS −51 %','22 → 11 %','Bid-Tuning aktiv'],
    tacos:  ['TACoS −52 %','8,9 → 4,3 %','Org. Stärke ↑'],
    spend:  ['Spend −18 %','Effizienz steigt','€2,3k Plan'],
    impressions:['Impr. +188 %','138k Reichweite','Sichtbarkeit ↑'],
    ctr:    ['CTR 3,5 %','Creative wirkt','Listing optimiert'],
    cpc:    ['CPC €0,48','CPC −75 %','Bid-Klarheit'],
    cpm:    ['CPM €17','CPM −71 %','Reichweite günstig'],
  };

  const POOL      = ['#2d5f3f','#7a4a9c','#c0883e','#3f6ea8'];
  const POOL_DARK = ['#6ab58a','#c088e8','#e8b870','#82b0e0'];
  const DEFAULT_ACTIVE = ['revenue','acos','spend','impressions'];
  const state = {
    activeOrder:[...DEFAULT_ACTIVE], activeColors:{}, freeColors:{},
    displayColor:{}, fade:{},
    drawStart:0, drawDur:0, liveT:0, hovered:-1,
    mouse:{x:-1,y:-1,inside:false}, chips:[], lastChipAt:0,
    speed:1.0, smoothness:0.7, breathing:1.0, chipFreq:'med', dark:false,
  };
  DEFAULT_ACTIVE.forEach((k,i) => { state.activeColors[k]=POOL[i]; state.displayColor[k]=POOL[i]; });
  Object.keys(METRICS).forEach(k => { state.fade[k]=DEFAULT_ACTIVE.includes(k)?1:0; });
  state.freeColors = [];

  const FREQ_MAP = {off:Infinity,low:9000,med:5500,high:2800};
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMob = () => window.matchMedia('(max-width: 900px)').matches;

  const hero     = document.getElementById('hero');
  const canvas   = document.getElementById('chart');
  const ctx      = canvas.getContext('2d');
  const chipsLyr = document.getElementById('chips');
  const tip      = document.getElementById('tip');
  const tipHead  = document.getElementById('tipHead');
  const tipRows  = document.getElementById('tipRows');
  const pillsEl  = document.getElementById('pills');
  const statRow  = document.getElementById('statRow');

  let cssCache = {};
  function refreshCssCache() {
    const cs = getComputedStyle(document.body);
    cssCache = {
      gridLine:       cs.getPropertyValue('--grid-line').trim(),
      inkFaint:       cs.getPropertyValue('--ink-faint').trim(),
      paperElev:      cs.getPropertyValue('--paper-elev').trim(),
      hairlineStrong: cs.getPropertyValue('--hairline-strong').trim(),
    };
  }
  function hexA(hex,a) {
    if (!hex) return 'rgba(0,0,0,'+a+')';
    if (hex.startsWith('rgb')) return hex;
    let h = hex.replace('#','');
    if (h.length===3) h=h.split('').map(c=>c+c).join('');
    const r=parseInt(h.slice(0,2),16), g=parseInt(h.slice(2,4),16), b=parseInt(h.slice(4,6),16);
    return 'rgba('+r+','+g+','+b+','+a+')';
  }

  let dpr=1,W=0,H=0;
  function resize() {
    dpr = window.devicePixelRatio||1;
    const r = hero.getBoundingClientRect();
    W=r.width; H=r.height;
    canvas.width=Math.round(W*dpr); canvas.height=Math.round(H*dpr);
    canvas.style.width=W+'px'; canvas.style.height=H+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  const heroRight = document.querySelector('.chart-panel');
  function bounds() {
    if (isMob()) {
      const cvRect = canvas.getBoundingClientRect();
      const sb = statRow?(statRow.getBoundingClientRect().bottom-cvRect.top):H*0.5;
      const y0m = sb+22;
      return {x0:40,x1:W-46,y0:y0m,y1:Math.min(H-48,y0m+230)};
    }
    const cvRect = canvas.getBoundingClientRect();
    const rcRect = heroRight.getBoundingClientRect();
    const rightColLeft = rcRect.left-cvRect.left;
    const rightColRight = rcRect.right-cvRect.left;
    const rightColTop = rcRect.top-cvRect.top;
    const rightColBottom = rcRect.bottom-cvRect.top;
    const x0 = rightColLeft+1;
    const x1 = rightColRight-1;
    const statBottom = statRow?(statRow.getBoundingClientRect().bottom-cvRect.top):H*0.44;
    const y0 = statBottom+28;
    const y1 = Math.min(rightColBottom-36, y0+H*0.32);
    return {x0,x1,y0,y1,clip:{x:rightColLeft,y:rightColTop,w:rcRect.width,h:rcRect.height}};
  }
  function projectX(i,b) { return b.x0+(i/(MONTHS.length-1))*(b.x1-b.x0); }
  function projectY(v,dom,b) { return b.y1-((v-dom[0])/(dom[1]-dom[0]))*(b.y1-b.y0); }

  function liveVals(mKey,drawProg) {
    const M=METRICS[mKey], [f,amp,phase]=M.breath;
    const breathAmp=(M.domain[1]-M.domain[0])*amp*state.breathing;
    return M.values.map((v,i)=>{
      if(drawProg<1||reduced) return v;
      const a=Math.sin(state.liveT*f+phase+i*0.42)*breathAmp;
      const b=Math.sin(state.liveT*(f*0.32)+phase*1.7+i*0.18)*breathAmp*0.45;
      return v+a+b;
    });
  }
  function visibleVals(vals,prog) {
    if(prog>=1) return vals;
    const n=vals.length-1, d=prog*n, full=Math.floor(d), frac=d-full;
    const out=vals.slice(0,full+1);
    if(full<n){const a=vals[full],c=vals[full+1]; out.push(a+(c-a)*frac);}
    return out;
  }

  function curvePath(pts,smooth) {
    if(pts.length<2) return;
    ctx.moveTo(pts[0].x,pts[0].y);
    if(pts.length===2||smooth<=0.01){for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i].x,pts[i].y); return;}
    const t=smooth*0.5;
    for(let i=0;i<pts.length-1;i++){
      const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
      const c1x=p1.x+(p2.x-p0.x)*t/1.5, c1y=p1.y+(p2.y-p0.y)*t/1.5;
      const c2x=p2.x-(p3.x-p1.x)*t/1.5, c2y=p2.y-(p3.y-p1.y)*t/1.5;
      ctx.bezierCurveTo(c1x,c1y,c2x,c2y,p2.x,p2.y);
    }
  }

  function drawGrid(b) {
    ctx.save(); ctx.strokeStyle=cssCache.gridLine; ctx.lineWidth=1;
    for(let i=0;i<=4;i++){const y=b.y0+(i/4)*(b.y1-b.y0); ctx.beginPath(); ctx.moveTo(b.x0,y); ctx.lineTo(b.x1,y); ctx.stroke();}
    ctx.fillStyle=cssCache.inkFaint; ctx.textBaseline='top';
    ctx.font='500 11px Inter, sans-serif';
    const every=isMob()?2:1;
    MONTHS.forEach((m,i)=>{
      if(i%every!==0&&i!==MONTHS.length-1) return;
      const px=projectX(i,b), txt=m+" '"+YEARS[i].slice(2);
      ctx.textAlign=i===0?'left':i===MONTHS.length-1?'right':'center';
      ctx.fillText(txt,px,b.y1+12);
    });
    ctx.restore();
  }

  function roundRect(c,x,y,w,h,tl,tr,br,bl){
    c.beginPath(); c.moveTo(x+tl,y); c.lineTo(x+w-tr,y); c.quadraticCurveTo(x+w,y,x+w,y+tr);
    c.lineTo(x+w,y+h-br); c.quadraticCurveTo(x+w,y+h,x+w-br,y+h);
    c.lineTo(x+bl,y+h); c.quadraticCurveTo(x,y+h,x,y+h-bl);
    c.lineTo(x,y+tl); c.quadraticCurveTo(x,y,x+tl,y);
  }

  function drawBars(b,M,mKey,alpha,drawProg) {
    const vals=visibleVals(liveVals(mKey,drawProg),drawProg);
    if(!vals.length) return;
    const step=(b.x1-b.x0)/(MONTHS.length-1), barW=Math.min(step*0.36,34);
    const color=state.displayColor[mKey]||'#888';
    ctx.save();
    ctx.beginPath(); ctx.rect(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0); ctx.clip();
    for(let i=0;i<vals.length;i++){
      const v=vals[i], x=projectX(i,b), y=projectY(v,M.domain,b), h2=b.y1-y, r=Math.min(4,barW/2);
      const grad=ctx.createLinearGradient(0,y,0,b.y1);
      grad.addColorStop(0,hexA(color,0.22*alpha)); grad.addColorStop(1,hexA(color,0.04*alpha));
      ctx.fillStyle=grad; ctx.beginPath(); roundRect(ctx,x-barW/2,y,barW,h2,r,r,0,0); ctx.fill();
      ctx.strokeStyle=hexA(color,0.48*alpha); ctx.lineWidth=1.2;
      ctx.beginPath(); ctx.moveTo(x-barW/2+r,y); ctx.lineTo(x+barW/2-r,y); ctx.stroke();
    }
    ctx.restore();
  }

  function drawPoint(p,hex,alpha,isHovered,idx){
    const pulse=reduced?1:1+Math.sin(state.liveT*0.04+idx*1.2)*0.10, baseR=3.2*pulse;
    if(isHovered){
      const phase=(state.liveT%70)/70, ringR=10+phase*20, ringA=(1-phase)*0.5*alpha;
      ctx.save(); ctx.beginPath(); ctx.arc(p.x,p.y,ringR,0,Math.PI*2);
      ctx.strokeStyle=hexA(hex,ringA); ctx.lineWidth=1.5; ctx.stroke(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.arc(p.x,p.y,14,0,Math.PI*2);
      ctx.fillStyle=hexA(hex,0.14*alpha); ctx.fill(); ctx.restore();
    }
    ctx.save(); ctx.beginPath(); ctx.arc(p.x,p.y,baseR+3,0,Math.PI*2);
    ctx.fillStyle=hexA(hex,0.18*alpha); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(p.x,p.y,isHovered?baseR+1.4:baseR,0,Math.PI*2);
    ctx.fillStyle=hexA(hex,alpha); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(p.x,p.y,(isHovered?baseR+1.4:baseR)*0.42,0,Math.PI*2);
    ctx.fillStyle=hexA(cssCache.paperElev||'#fff',alpha); ctx.fill(); ctx.restore();
  }

  function drawLine(b,M,mKey,alpha,drawProg){
    const live=liveVals(mKey,drawProg), vals=visibleVals(live,drawProg);
    const pts=vals.map((v,i)=>({x:projectX(i,b),y:projectY(v,M.domain,b)}));
    if(pts.length<2) return null;
    const color=state.displayColor[mKey]||'#888';
    const grad=ctx.createLinearGradient(0,b.y0,0,b.y1);
    grad.addColorStop(0,hexA(color,0.15*alpha)); grad.addColorStop(1,hexA(color,0.00));
    ctx.save(); ctx.beginPath(); curvePath(pts,state.smoothness);
    ctx.lineTo(pts[pts.length-1].x,b.y1); ctx.lineTo(pts[0].x,b.y1); ctx.closePath();
    ctx.fillStyle=grad; ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); curvePath(pts,state.smoothness);
    ctx.strokeStyle=hexA(color,0.95*alpha); ctx.lineWidth=2.4;
    ctx.lineCap='round'; ctx.lineJoin='round'; ctx.stroke(); ctx.restore();
    if(drawProg>=1){
      for(let i=0;i<pts.length;i++) drawPoint(pts[i],color,alpha,state.hovered===i,i);
    } else {
      const fc=Math.min(pts.length,Math.floor(drawProg*(MONTHS.length-1))+1);
      for(let i=0;i<fc;i++) drawPoint(pts[i],color,alpha,false,i);
    }
    return {pts,live};
  }

  function drawHoverGuide(b,x){
    ctx.save(); ctx.strokeStyle=cssCache.hairlineStrong; ctx.setLineDash([3,4]);
    ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x,b.y0); ctx.lineTo(x,b.y1); ctx.stroke(); ctx.restore();
  }

  function stepFades(dt){
    Object.keys(METRICS).forEach(k=>{
      const target=state.activeOrder.includes(k)?1:0, cur=state.fade[k];
      if(Math.abs(target-cur)<0.001){state.fade[k]=target;return;}
      state.fade[k]=cur+(target-cur)*(1-Math.exp(-dt/280));
    });
  }

  let lastNow=0;
  function render(now){
    if(!state.drawStart) state.drawStart=now;
    if(!lastNow) lastNow=now;
    const dtMs=Math.min(64,now-lastNow); lastNow=now;
    const drawProg=reduced?1:Math.min(1,(now-state.drawStart)/state.drawDur);
    state.liveT+=state.speed*(dtMs/16.67);
    stepFades(dtMs);
    ctx.clearRect(0,0,W,H);
    const b=bounds();
    if(b.clip){ctx.save();roundRect(ctx,b.clip.x,b.clip.y,b.clip.w,b.clip.h,17,17,17,17);ctx.clip();}
    drawGrid(b);
    Object.keys(METRICS).forEach(k=>{
      if(METRICS[k].type!=='bar') return;
      const f=state.fade[k]; if(f>0.005) drawBars(b,METRICS[k],k,f,drawProg);
    });
    const lineRes={};
    Object.keys(METRICS).forEach(k=>{
      if(METRICS[k].type!=='line') return;
      if(state.activeOrder.includes(k)) return;
      const f=state.fade[k]; if(f>0.005) lineRes[k]=drawLine(b,METRICS[k],k,f,drawProg);
    });
    state.activeOrder.forEach(k=>{
      if(METRICS[k].type!=='line') return;
      const f=state.fade[k]; if(f>0.005) lineRes[k]=drawLine(b,METRICS[k],k,f,drawProg);
    });
    if(drawProg>=1&&state.hovered>=0&&state.mouse.inside) drawHoverGuide(b,projectX(state.hovered,b));
    if(b.clip) ctx.restore();
    if(drawProg>=1&&state.hovered>=0&&state.mouse.inside){
      updateTooltip(b,lineRes);
    } else { tip.classList.remove('on'); }
    if(drawProg>=1&&!isMob()) maybeEmitChip(now,b);
  }

  function updateTooltip(b,lineRes){
    const i=state.hovered;
    tipHead.textContent=MONTHS[i]+' · '+YEARS[i];
    let html='';
    state.activeOrder.forEach(k=>{
      const M=METRICS[k]; let v;
      if(M.type==='bar') v=liveVals(k,1)[i];
      else if(lineRes[k]) v=lineRes[k].live[i];
      else v=M.values[i];
      const color=state.displayColor[k];
      html+=`<div class="tip-line" style="--row-color:${color}"><span class="left"><span class="sw"></span>${M.short}</span><span class="v">${M.tipFmt(v)}</span></div>`;
    });
    tipRows.innerHTML=html;
    pillsEl.querySelectorAll('[data-pv]').forEach(el=>{
      const k=el.dataset.pv; const M=METRICS[k]; if(!M) return;
      let v; if(M.type==='bar') v=liveVals(k,1)[i]; else v=M.values[i];
      el.textContent=M.pillFmt(v);
    });
    const rect=canvas.getBoundingClientRect();
    tip.style.left=Math.max(110,Math.min(window.innerWidth-110,rect.left+projectX(i,b)))+'px';
    tip.style.top=Math.max(150,rect.top+b.y0)+'px';
    tip.classList.add('on');
  }

  function maybeEmitChip(now,b){
    const interval=FREQ_MAP[state.chipFreq];
    if(!isFinite(interval)||now-state.lastChipAt<interval) return;
    state.lastChipAt=now;
    const actives=state.activeOrder.slice(); if(!actives.length) return;
    const k=actives[Math.floor(Math.random()*actives.length)];
    const M=METRICS[k];
    const i=2+Math.floor(Math.random()*(MONTHS.length-2));
    const live=liveVals(k,1), px=projectX(i,b), py=projectY(live[i],M.domain,b);
    if(px<b.x0-10) return;
    const text=CHIP_LIB[k][Math.floor(Math.random()*CHIP_LIB[k].length)];
    const el=document.createElement('div');
    el.className='chip'; el.textContent=text;
    el.style.setProperty('--metric-color',state.displayColor[k]);
    const rect=hero.getBoundingClientRect(), cvRect=canvas.getBoundingClientRect();
    const rawLeft=cvRect.left-rect.left+px;
    el.style.left=rawLeft+'px'; el.style.top=(cvRect.top-rect.top+py-18)+'px';
    chipsLyr.appendChild(el);
    const halfW=el.offsetWidth/2, base=cvRect.left-rect.left;
    el.style.left=Math.max(base+b.x0+halfW,Math.min(base+b.x1-halfW,rawLeft))+'px';
    requestAnimationFrame(()=>{
      el.style.transition='opacity 0.5s ease, transform 5.6s linear';
      el.style.opacity=0.78; el.style.transform='translate(-50%,-50%) translateY(-58px)';
    });
    setTimeout(()=>{ el.style.transition='opacity 0.8s ease, transform 5.6s linear'; el.style.opacity=0; },3800);
    setTimeout(()=>{ if(el.parentNode) el.parentNode.removeChild(el); },4800);
  }

  function toggleMetric(k){
    const idx=state.activeOrder.indexOf(k);
    if(idx>=0){
      if(state.activeOrder.length<=1) return;
      const color=state.activeColors[k]; delete state.activeColors[k];
      state.activeOrder.splice(idx,1); state.freeColors.push(color);
    } else {
      if(state.activeOrder.length>=4) return;
      const newColor=state.freeColors.pop()||POOL[0];
      state.activeColors[k]=newColor; state.displayColor[k]=newColor;
      state.activeOrder.push(k);
    }
    syncPillUI(); syncStatRowUI();
  }

  function buildPills(){
    const order=['revenue','acos','roas','tacos','spend','impressions','ctr','cpc','cpm'];
    pillsEl.innerHTML=order.map(k=>{
      const M=METRICS[k];
      return `<button class="pill" data-metric="${k}"><span class="swatch"></span><span>${M.short}</span><span class="pill-val" data-pv="${k}">${M.pillFmt(M.values[M.values.length-1])}</span></button>`;
    }).join('');
    pillsEl.addEventListener('click',e=>{
      const p=e.target.closest('.pill'); if(!p||p.classList.contains('disabled')) return;
      toggleMetric(p.dataset.metric);
    });
  }
  function syncPillUI(){
    const atLimit=state.activeOrder.length>=4;
    document.querySelectorAll('.pill').forEach(p=>{
      const k=p.dataset.metric, on=state.activeOrder.includes(k);
      p.classList.toggle('on',on); p.classList.toggle('disabled',atLimit&&!on);
      if(on) p.style.setProperty('--metric-color',state.activeColors[k]);
      else p.style.removeProperty('--metric-color');
    });
  }
  function syncStatRowUI(){
    statRow.innerHTML=state.activeOrder.map(k=>{
      const M=METRICS[k], v=M.values[M.values.length-1], color=state.activeColors[k];
      return `<div class="stat-cell" style="--metric-color:${color}"><div class="big"><span>${M.statFmt(v)}</span></div><div class="micro"><span class="sw"></span>${M.short}<span class="dl">${M.delta}</span></div></div>`;
    }).join('');
  }

  function onMove(e){
    const r=canvas.getBoundingClientRect();
    state.mouse.x=e.clientX-r.left; state.mouse.y=e.clientY-r.top;
    const b=bounds();
    if(state.mouse.x<b.x0-12||state.mouse.x>b.x1+16||state.mouse.y<b.y0-30||state.mouse.y>b.y1+40){
      state.mouse.inside=false; state.hovered=-1; return;
    }
    state.mouse.inside=true;
    state.hovered=Math.max(0,Math.min(MONTHS.length-1,Math.round(((state.mouse.x-b.x0)/(b.x1-b.x0))*(MONTHS.length-1))));
  }
  function onLeave(){
    state.mouse.inside=false; state.hovered=-1; tip.classList.remove('on');
    pillsEl.querySelectorAll('[data-pv]').forEach(el=>{
      const M=METRICS[el.dataset.pv]; if(M) el.textContent=M.pillFmt(M.values[M.values.length-1]);
    });
  }
  hero.addEventListener('mousemove',onMove);
  hero.addEventListener('mouseleave',onLeave);
  hero.addEventListener('touchstart',e=>{ if(e.touches.length) onMove({clientX:e.touches[0].clientX,clientY:e.touches[0].clientY}); },{passive:true});
  hero.addEventListener('touchmove',e=>{ if(e.touches.length) onMove({clientX:e.touches[0].clientX,clientY:e.touches[0].clientY}); },{passive:true});

  function applyPageDark(d){
    document.body.classList.toggle('dark',d);
    localStorage.setItem('lvg-dark',d?'1':'0');
    refreshCssCache();
  }
  if(localStorage.getItem('lvg-dark')==='1') { document.body.classList.add('dark'); }
  const dmBtn=document.getElementById('dm-btn');
  if(dmBtn) dmBtn.addEventListener('click',()=>applyPageDark(!document.body.classList.contains('dark')));

  let raf=null, active=true, paused=false;
  function tick(now){ if(!active||paused){ raf=null; return; } render(now); raf=requestAnimationFrame(tick); }
  function ensureLoop(){ if(active&&!paused&&!raf){ lastNow=0; raf=requestAnimationFrame(tick); } }
  document.addEventListener('visibilitychange',()=>{
    active=!document.hidden;
    ensureLoop();
  });
  const chartPlay=document.getElementById('chartPlay');
  if(chartPlay) chartPlay.addEventListener('click',()=>{
    paused=!paused;
    chartPlay.classList.toggle('is-paused',paused);
    chartPlay.setAttribute('aria-pressed',paused?'true':'false');
    chartPlay.setAttribute('aria-label',paused?'Animation starten':'Animation pausieren');
    if(paused){ if(raf){ cancelAnimationFrame(raf); raf=null; } if(chipsLyr) chipsLyr.innerHTML=''; }
    else { state.lastChipAt=performance.now(); ensureLoop(); }
  });

  refreshCssCache(); buildPills(); syncPillUI(); syncStatRowUI();
  new ResizeObserver(()=>resize()).observe(hero);
  resize();
  if(STATIC){
    state.drawDur=0; state.drawStart=performance.now()-99999; render(performance.now());
  } else {
    state.drawStart=0; raf=requestAnimationFrame(tick);
  }
})();
