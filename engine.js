/* Raider BioLab engine — shared lab bench for every simulation.
   Sims register with BioLab.register(def); see ENGINE.md for the def interface. */
(function(){
'use strict';
const BL={};window.BioLab=BL;
const LV={bio:0,honors:1,ap:2};
let UNITS={1:'Chemistry of life',2:'Cell structure and function',3:'Cellular energetics',4:'Cell communication and cell cycle',5:'Heredity',6:'Gene expression and regulation',7:'Natural selection',8:'Ecology'};
let XSEC={0:'Science skills and data',9:'Human body systems',10:'Biotechnology lab',12:'Earth systems and climate',13:'Energy, land and resources',14:'Pollution and human health',11:'Go further'};
let SECTIONS=[0,1,2,3,4,5,6,7,8,9,10,12,13,14,11];
const secName=u=>UNITS[u]||XSEC[u]||'';
const secLabel=u=>UNITS[u]?(UNIT_PREFIX?UNIT_PREFIX+' '+u+' · ':'')+UNITS[u]:secName(u);
BL.UNITS=UNITS;BL.XSEC=XSEC;
/* Another site can reuse the engine with its own sections: BioLab.setSections({units:{1:'Kinematics',...}, extra:{0:'Science skills',...}, order:[0,1,2,...], further:13, unitPrefix:'Unit'}) */
let FURTHER=11,UNIT_PREFIX='Unit';
BL.setSections=function(o){if(o.units)UNITS=o.units;if(o.extra)XSEC=o.extra;if(o.order)SECTIONS=o.order;if(o.further!==undefined)FURTHER=o.further;if(o.unitPrefix!==undefined)UNIT_PREFIX=o.unitPrefix;BL.UNITS=UNITS;BL.XSEC=XSEC;};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const LAB_META=n=>{const m=document.querySelector('meta[name="'+n+'"]');return m?m.content:null;};const LAB_NAME=LAB_META('lab-name')||'Raider BioLab',LAB_KEY=LAB_META('lab-key')||'rjbiolab';
/* Raider Labs bug report / feature request form (Microsoft Forms, RJ sign-in). Pre-fills the lab and the tool. */
const FB_FORM='https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=4SwuQZc-CEClZjjFdYLisQzihhIB-7hPp9L3AOSeJONUOVJaVTVMOE9YMFNSVVM3TUNOOFVQR1pYTi4u';
const fbUrl=tool=>FB_FORM+'&rba3eb377e6854b15b9a02aadcdd38deb='+encodeURIComponent(tool||'')+'&rc59cb41123d3497584d2ca10cb9e1c54='+encodeURIComponent('"'+LAB_NAME+'"');
let level=store.get(LAB_KEY+'-level');if(!(level in LV))level='bio';
/* Embedding (e.g. in a Canvas page): ?embed=1 hides the site chrome; ?mode=guided|test|game|lab|vlab|review|frq picks the starting view (guided = Learn it, test = Test yourself; &lab=<id> picks the virtual lab);
   ?level=bio|honors|ap picks the starting detail level for this visit only. */
const QS=(()=>{try{return new URLSearchParams(location.search);}catch(e){return new URLSearchParams('');}})();
const EMBED=QS.has('embed'),QMODE=QS.get('mode'),QLVL=QS.get('level'),QLAB=QS.get('lab');
const MODES=['guided','test','game','lab','vlab','review','frq','factors'];
if(QLVL&&(QLVL in LV))level=QLVL;
BL.embed=EMBED;
const atLeast=l=>LV[level]>=LV[l||'bio'];
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const lerp=(a,b,t)=>a+(b-a)*t;
const FONT='"Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",Arial,sans-serif';
const RM=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function randn(r){r=r||Math.random;let u=0,v=0;while(u===0)u=r();while(v===0)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function binom(n,p,r){r=r||Math.random;if(n<60){let k=0;for(let i=0;i<n;i++)if(r()<p)k++;return k;}const m=n*p,s=Math.sqrt(n*p*(1-p));return clamp(Math.round(m+s*randn(r)),0,n);}
const PAL={};
const PAL_KEYS=['cv-bg','cv-bg2','cv-ims','cv-matrix','cv-head','cv-tail','cv-ink','cv-soft','cv-h','cv-e','cv-estroke','cv-atp','cv-dnp','cv-sol','cv-enz','cv-enzd','cv-sub','cv-prod','cv-inc','cv-inn','cv-water','cv-glass','cv-leaf','cv-leaf2','cv-bubble','cv-bstroke','cv-bench','cv-lamp','cv-ruler','g-line','g-fill','g-grid','g-axis','g-dot','s1','s2','s3','s4','s5','s6','card','card2','line','fg','muted','bg','rj'];
function readPal(){const cs=getComputedStyle(document.documentElement);PAL_KEYS.forEach(k=>{PAL[k]=cs.getPropertyValue('--'+k).trim()||'#888';});}
function rr(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function txt(ctx,s,x,y,o){o=o||{};ctx.font=(o.w||400)+' '+(o.s||13)+'px '+FONT;ctx.fillStyle=o.c||PAL['cv-ink'];ctx.textAlign=o.a||'left';ctx.textBaseline=o.b||'alphabetic';ctx.fillText(s,x,y);}
function pill(ctx,s,x,y,bg,fg,size){size=size||12;ctx.font='700 '+size+'px '+FONT;const w=ctx.measureText(s).width+size*1.1,h=size*1.7;rr(ctx,x-w/2,y-h/2,w,h,h/2);ctx.fillStyle=bg;ctx.fill();txt(ctx,s,x,y+1,{s:size,w:700,c:fg,a:'center',b:'middle'});}
function polyline(pts){const segs=[];let L=0;for(let i=1;i<pts.length;i++){const dx=pts[i][0]-pts[i-1][0],dy=pts[i][1]-pts[i-1][1],l=Math.hypot(dx,dy);segs.push({a:pts[i-1],dx,dy,l,s:L});L+=l;}
  return {L,at(d){for(const g of segs){if(d<=g.s+g.l){const t=(d-g.s)/g.l;return [g.a[0]+g.dx*t,g.a[1]+g.dy*t];}}const p=pts[pts.length-1];return [p[0],p[1]];}};}
function niceStep(range,n){const raw=range/(n||5);const p=Math.pow(10,Math.floor(Math.log10(raw)));const m=raw/p;return (m<1.5?1:m<3?2:m<7?5:10)*p;}
function fmtNum(v,d){if(v===null||v===undefined||(typeof v==='number'&&Number.isNaN(v)))return '—';if(typeof v==='string')return v;return Number(v).toFixed(d||0);}
const SER=['g-line','s2','s3','s4','s5','s6'];
function serColor(i){return PAL[SER[i%SER.length]];}
/* Draw axes, grid and labels inside a graph box. Returns {X,Y} mappers.
   o: {xmin,xmax,ymin,ymax,xl,yl,xcats:[labels] (category axis), xticks:false, yd, xd} */
function axes(ctx,box,o){const L=box.L,T=box.T,pw=box.W,ph=box.H;let xmin=o.xmin,xmax=o.xmax,ymin=o.ymin,ymax=o.ymax;
  if(!(ymax-ymin>1e-9))ymax=ymin+1;if(!(xmax-xmin>1e-9))xmax=xmin+1;
  const X=x=>L+(x-xmin)/(xmax-xmin)*pw,Y=y=>T+ph-(y-ymin)/(ymax-ymin)*ph;
  ctx.strokeStyle=PAL['g-grid'];ctx.lineWidth=1;
  const ys=niceStep(ymax-ymin,4),y0=Math.ceil(ymin/ys-1e-9)*ys,yd=o.yd!==undefined?o.yd:(ys<1?(ys<0.1?(ys<0.01?3:2):1):0);
  for(let y=y0;y<=ymax+1e-9;y+=ys){const py=Math.round(Y(y))+.5;ctx.beginPath();ctx.moveTo(L,py);ctx.lineTo(L+pw,py);ctx.stroke();txt(ctx,(Math.abs(y)<1e-12?0:y).toFixed(yd),L-8,py,{s:13,c:PAL['g-axis'],a:'right',b:'middle'});}
  if(o.xcats){o.xcats.forEach((c,i)=>txt(ctx,c,X(i+.5),T+ph+16,{s:13,c:PAL['g-axis'],a:'center'}));}
  else if(o.xticks!==false){const xs=niceStep(xmax-xmin,6),x0=Math.ceil(xmin/xs-1e-9)*xs,xd=o.xd!==undefined?o.xd:(xs<1?(xs<0.1?2:1):0);
    for(let x=x0;x<=xmax+1e-9;x+=xs){const px=Math.round(X(x))+.5;ctx.beginPath();ctx.moveTo(px,T);ctx.lineTo(px,T+ph);ctx.stroke();txt(ctx,(Math.abs(x)<1e-12?0:x).toFixed(xd),px,T+ph+16,{s:13,c:PAL['g-axis'],a:'center'});}}
  if(ymin<0&&ymax>0){ctx.strokeStyle=PAL['g-axis'];ctx.beginPath();ctx.moveTo(L,Y(0));ctx.lineTo(L+pw,Y(0));ctx.stroke();}
  ctx.strokeStyle=PAL['g-axis'];ctx.beginPath();ctx.moveTo(L+.5,T);ctx.lineTo(L+.5,T+ph);ctx.lineTo(L+pw,T+ph+.5);ctx.stroke();
  if(o.xl)txt(ctx,o.xl,L+pw/2,box.ch-4,{s:13,c:PAL['muted'],a:'center'});
  if(o.yl){ctx.save();ctx.translate(14,T+ph/2);ctx.rotate(-Math.PI/2);txt(ctx,o.yl,0,0,{s:13,c:PAL['muted'],a:'center',b:'middle'});ctx.restore();}
  return {X,Y,xmin,xmax,ymin,ymax};}
/* Category bars: values[i] drawn in slot i. opts: {colors:[], width:.6, labels:true, d} */
function bars(ctx,ax,values,opts){opts=opts||{};const w=opts.width||.6;values.forEach((v,i)=>{if(!Number.isFinite(v))return;const x0=ax.X(i+.5-w/2),x1=ax.X(i+.5+w/2),y0=ax.Y(Math.max(ax.ymin,0)),y1=ax.Y(v);
  ctx.fillStyle=(opts.colors&&opts.colors[i%opts.colors.length])||serColor(0);ctx.fillRect(x0,Math.min(y0,y1),x1-x0,Math.abs(y0-y1));
  if(opts.labels!==false)txt(ctx,fmtNum(v,opts.d||0),(x0+x1)/2,Math.min(y0,y1)-5,{s:12,c:PAL['fg'],a:'center',w:600});});}
/* Legend drawn in a row starting at x,y. items: [{label,color,dash}] */
function legend(ctx,x,y,items){ctx.font='13px '+FONT;items.forEach(it=>{ctx.strokeStyle=it.color;ctx.lineWidth=3;ctx.setLineDash(it.dash?[5,4]:[]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+18,y);ctx.stroke();ctx.setLineDash([]);
  txt(ctx,it.label,x+24,y,{s:13,c:PAL['muted'],b:'middle'});x+=ctx.measureText(it.label).width+48;});}
BL.h={clamp,lerp,rng,randn,binom,rr,txt,pill,polyline,niceStep,fmtNum,atLeast,PAL,FONT,RM,axes,bars,legend,serColor,get level(){return level;}};
Object.defineProperty(BL,'level',{get:()=>level});

/* ---------------- registry ---------------- */
const DEFS=[];BL.defs=DEFS;
BL.register=function(def){if(!def||!def.id)return;DEFS.push(def);};
/* Practical layer (practical*.js): a real situation to start from, where the idea shows up, a rule of thumb to keep,
   and plainer Big picture wording for the lede and walkthrough. Merged into the tool definitions at start. */
const PRACT={};BL.addPractical=o=>{Object.assign(PRACT,o||{});};
/* Review layer (review.js): questions and AP exam links per tool. Merged into the tool definitions at start. */
const REVIEWS={};BL.addReview=o=>{Object.assign(REVIEWS,o||{});};
/* Learn layer (learn.js): a teaching walkthrough for students meeting the idea for the first time. Each step says what you see and why it happens. Replaces the tour when present. */
const LEARN={};BL.addLearn=o=>{Object.assign(LEARN,o||{});};
const BORDER={};BL.addBorder=o=>{Object.assign(BORDER,o||{});};
const lnPick=(v,l)=>{if(v==null)return v;if(typeof v!=='object'||Array.isArray(v))return v;let o=v.bio;if(LV[l]>=LV.honors&&v.honors!=null)o=v.honors;if(LV[l]>=LV.ap&&v.ap!=null)o=v.ap;return o;};
const lnLv=f=>({bio:f('bio'),honors:f('honors'),ap:f('ap')});
function applyLearn(d){const L=LEARN[d.id];if(!L)return;d.learn=L;const P=d.practical||{},defs={};(d.controls||[]).forEach(c=>defs[c.id]=c.def);
  const li=a=>(a||[]).map(x=>`<li>${x}</li>`).join('');
  const start={title:'Start here',pause:!L.startRun,hook:true,key:L.startKey,overlay:L.startOverlay,speed:L.startSpeed,text:lnLv(l=>{const g=lnPick(L.goals,l),m=lnPick(L.matters,l),q=lnPick(L.question||P.hook,l);const lk=L.look?lnPick(L.look,l):'';const snx=`<p class="ln-next">👉 Press <b>Next</b> to take the first step. Each step changes <b>one thing</b> in the picture.</p>`;if(L.simple)return `<p class="ln-intro">${lnPick(L.intro,l)}</p>${snx}`;
    return `${lk?`<p class="ln-intro">${lk}</p>`:''}<p class="ln-k">You will learn</p><ul class="ln-goals">${li(g)}</ul>${m?`<p class="ln-k">Why it matters</p><p>${m}</p>`:''}${q?`<p class="ln-k">Keep this question in mind</p><p class="ln-q">${q}</p>`:''}${snx}`;}),
    setup(sim){BL.setValues(sim,Object.assign({},defs));BL.reset(sim);}};
  const steps=(L.steps||[]).map(s=>({title:s.title,lvl:s.lvl,focus:s.focus,speed:s.speed,pause:s.pause,key:s.key,overlay:s.overlay,cause:s.cause,
    text:lnLv(l=>{const see=lnPick(s.see,l),why=lnPick(s.why,l),so=lnPick(s.so,l),me=lnPick(s.me,l);return `${see?`<p class="ln-k">What you see</p><p>${see}</p>`:''}${why?`<p class="ln-k">Why it happens</p><p>${why}</p>`:''}${me?`<p class="ln-k">Why it matters to you</p><p>${me}</p>`:''}${so?(L.simple?`<details class="ln-more"><summary>🤔 How is this useful in my life?</summary><p>${so}</p></details>`:`<p class="ln-k">Why it matters</p><p>${so}</p>`):''}`;}),
    setup(sim){const bs=Object.assign({},defs,s.base||{}),df=o=>{const r={};for(const q in o)if(sim.p[q]!==o[q])r[q]=o[q];return r;};if(s.fresh){BL.setValues(sim,df(bs));BL.reset(sim);if(s.set)BL.setValues(sim,df(s.set));}else if(s.set||s.base){BL.setValues(sim,df(Object.assign(bs,s.set||{})));}else if(Object.keys(defs).some(q=>sim.p[q]!==defs[q])){BL.setValues(sim,df(bs));BL.reset(sim);}sim._cz=null;if(s.cause)czStart(sim,s);if(s.run)s.run(sim);}}));
  d.tour=[start].concat(steps);}
const bioOver=(t,n)=>!n?t:(t&&typeof t==='object')?Object.assign({},t,{bio:n}):(t?{bio:n,honors:t}:n);
function applyPractical(d){const P=PRACT[d.id];if(!P)return;d.practical=P;
  if(P.lede)d.lede=bioOver(d.lede,P.lede);if(P.card)d.card=P.card;
  if(P.tour&&d.tour){let k=0;d.tour.forEach(st=>{if(st.lvl&&st.lvl!=='bio')return;const n=P.tour[k++];if(n&&typeof n==='object'){if(n.text)st.text=bioOver(st.text,n.text);if(n.title)st.title=bioOver(st.title,n.title);}else if(n)st.text=bioOver(st.text,n);});}
  if(P.hook&&d.tour&&d.tour.length){const h={title:P.hookTitle||'The question',text:P.hook,pause:!d.hookRun,hook:true};if(d.hookOverlay)h.overlay=d.hookOverlay;if(d.hookSpeed)h.speed=d.hookSpeed;
    /* hookSet: settings that make the opening scene match the question. The first original step then starts again from the defaults. */
    if(P.hookSet){h.setup=sim=>{BL.setValues(sim,P.hookSet);BL.reset(sim);};const f=d.tour[0],o=f.setup;f.setup=sim=>{const base={};(d.controls||[]).forEach(c=>base[c.id]=c.def);BL.setValues(sim,base);BL.reset(sim);if(o)o(sim);};}
    d.tour.unshift(h);}}
const sims={};BL.sims=sims;
let active=null;

function makeSim(def){const sim={def,p:{},t:0,st:null,vis:{},hist:[],lastSample:-1e9,running:true,speed:1,vt:0,
  gmode:'live',gMetric:def.defaultGraph||null,gx:null,gy:null,ch:{idx:0,phase:'ask',pick:null,changed:false},trials:[],ui:{},infoDirty:true};
  (def.controls||[]).forEach(c=>sim.p[c.id]=c.def);
  return sim;}
function resetSim(sim){const d=sim.def;sim.st=d.init(sim);sim.t=-(d.prewarm||0);const h=d.dtMax||0.01;
  while(sim.t<-1e-9){const s=Math.min(h,-sim.t);d.step(sim,s);sim.t+=s;}
  sim.t=0;if(d.afterPrewarm)d.afterPrewarm(sim);sim.hist=[];sim.lastSample=-1e9;sim.vis={};if(d.initVis)d.initVis(sim);sample(sim,true);sim.infoDirty=true;}
const allMetrics=sim=>sim.def.metrics||[];
const metricsVisible=sim=>allMetrics(sim).filter(m=>atLeast(m.lvl));
const controlsVisible=sim=>(sim.def.controls||[]).filter(c=>atLeast(c.lvl));
const metricById=(sim,id)=>allMetrics(sim).find(m=>m.id===id);
function sample(sim,force){if(sim.def.timeless&&!force)return;if(!force&&sim.t-sim.lastSample<(sim.def.sampleDt||0.1))return;sim.lastSample=sim.t;
  const row={t:sim.t,v:{}};allMetrics(sim).forEach(m=>{if(!m.text)row.v[m.id]=m.get(sim);});sim.hist.push(row);
  const cut=sim.t-(sim.def.window||30)*1.05;while(sim.hist.length&&sim.hist[0].t<cut)sim.hist.shift();}
function fmtCtl(c,v){if(c.type==='toggle')return v?'on':'off';if(c.type==='seg'||c.type==='select'){const o=c.options.find(o=>o.v===v);return o?o.l:String(v);}
  const d=c.d!==undefined?c.d:(c.step<1?(c.step<0.1?(c.step<0.01?3:2):1):0);const n=Number(v);return (Math.abs(n)>=10000?n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):n.toFixed(d))+(c.unit||'');}
function clockText(sim){const d=sim.def;if(d.clock)return d.clock(sim);if(d.unit==='s')return 't = '+sim.t.toFixed(1)+' s';
  if(d.unit==='min'){const m=Math.floor(sim.t),sec=Math.floor((sim.t-m)*60);return 'Elapsed '+m+':'+String(sec).padStart(2,'0')+' min';}
  return (d.timeLabel||'Time')+' '+(d.unitD!==undefined?sim.t.toFixed(d.unitD):Math.floor(sim.t))+(d.unit?' '+d.unit:'');}
function graphOptions(sim){const d=sim.def;let g=d.graphs||(d.timeless?[]:allMetrics(sim).filter(m=>!m.text).map(m=>({id:m.id,label:m.label,lvl:m.lvl,lines:[m.id]})));
  return g.filter(o=>atLeast(o.lvl)&&(o.custom||o.lines.every(id=>{const m=metricById(sim,id);return m&&atLeast(m.lvl);})));}

/* ---------- build DOM for one simulation ---------- */
function el(tag,attrs,html){const e=document.createElement(tag);if(attrs)for(const k in attrs){if(k==='class')e.className=attrs[k];else e.setAttribute(k,attrs[k]);}if(html!==undefined)e.innerHTML=html;return e;}
/* Teacher-made tools (Nov 17, 2026): a def with external:{src,height,time,intro} shows that page in a frame, with credit:{name,role,note,short}
   under the title, in place of the bench. First used for Dr. Sandy Robertson's APES tools in teacher/. */
function extBuild(sec,d){const x=d.external,c=d.credit||{};sec.classList.add('ext');const w=el('div',{class:'ext-wrap'});
  w.innerHTML=`${c.name?`<p class="ext-by">Created by <b>${c.name}</b>${c.role?`, ${c.role}`:''}.${c.note?` ${c.note}`:''}</p>`:''}${x.intro?`<div class="ext-intro">${x.intro}</div>`:''}<iframe class="ext-frame" src="${esc(x.src)}" title="${esc(d.title)}" loading="lazy" style="height:${x.height||1000}px"></iframe><p class="ext-open"><a href="${esc(x.src)}" target="_blank" rel="noopener">Open it full screen ↗</a>${x.time?` · ${x.time}`:''}</p>`;
  sec.querySelector('.sim-head').after(w);}
function buildSim(sim){
  const d=sim.def,id=d.id,asp=d.aspect||16/9,sec=el('section',{class:'sim',id:'sim-'+id,'aria-labelledby':'h-'+id});
  const hasGraph=d.graph!==false,hasPredict=!!d.challenges;
  sec.innerHTML=`<div class="pathbar" hidden></div><div class="sim-head"><p class="eyebrow">${secLabel(d.apUnit)}</p><h2 id="h-${id}">${d.title}</h2><p class="lede"></p><div class="real-uses" hidden></div><div class="modebar" role="group" aria-label="How do you want to use this tool?"></div></div>
  <div class="panel review" aria-live="polite"></div><div class="rv-note"></div>${d.frq?'<div class="panel frq"></div><div class="fq-note"></div>':''}
  <div class="bench">
    <div class="stage">${d.scale?`<p class="scale"></p>`:''}<canvas id="${id}-stage" style="aspect-ratio:${asp};--asp:${asp}" role="img" aria-label="${d.title} simulation"></canvas>
      <div class="tourbar" hidden><div class="tb-h"><span class="tb-n"></span><b class="tb-t"></b></div><div class="tb-x"></div>
        <div class="tb-nav"><div class="row"><button type="button" class="btn" data-tour="back">Back</button><button type="button" class="btn primary" data-tour="next">Next</button><button type="button" class="btn" data-tour="exit">Exit walkthrough</button></div></div></div>
      ${d.narrate?'<p class="cap"></p>':''}
      <div class="transport">
        <button type="button" class="btn" data-act="play">Pause</button>
        <button type="button" class="btn" data-act="step" hidden>Step ›</button>
        <button type="button" class="btn" data-act="reset">Reset</button>
        <label class="g-opts" for="${id}-speed">Speed <select class="sel" id="${id}-speed"><option value="0.1">0.1×</option><option value="0.25">0.25×</option><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option></select></label>
        ${d.tour?'<button type="button" class="btn tour-btn" data-act="tour">Walk me through it</button>':''}
        <span class="clock"></span>
      </div>
    </div>
    <aside class="controls" aria-label="Variables"><h3>${d.controlsTitle||'Variables'}</h3></aside>
  </div>
  <div class="readouts"></div>
  <div class="lower${((hasGraph?1:0)+(d.infoPanel?1:0)+(hasPredict?1:0))>=2?'':' one'}">
    ${hasGraph?`<div class="panel graph">
      <div class="p-head"><div class="seg" role="radiogroup" aria-label="Graph mode"><button type="button" role="radio" data-g="live" aria-checked="true">Graph</button><button type="button" role="radio" data-g="trials" aria-checked="false">Trials</button></div>
        <div class="g-opts g-live"><label for="${id}-gm">Plot</label><select class="sel" id="${id}-gm"></select></div>
        <div class="g-opts g-trials" hidden><label for="${id}-gx">x</label><select class="sel" id="${id}-gx"></select><label for="${id}-gy">y</label><select class="sel" id="${id}-gy"></select></div>
      </div>
      <canvas id="${id}-graph" role="img" aria-label="Graph"></canvas>
    </div>`:''}
    ${d.infoPanel?`<div class="panel info" aria-live="polite"></div>`:''}
    ${hasPredict?`<div class="panel predict" aria-live="polite"></div>`:''}
  </div>
  ${d.trials===false?'':`<div class="panel trials">
    ${d.lab?'<div class="lab"></div>':''}
    <div class="p-head"><h3>Data table</h3><div class="row"><span class="toast" hidden></span><button type="button" class="btn primary" data-act="record">Record trial</button><button type="button" class="btn" data-act="copy">Copy as CSV</button><button type="button" class="btn" data-act="analyze" title="Open this table in a guided spreadsheet: average, spread, slope and a graph, then download it for Excel">Analyze in a spreadsheet</button><button type="button" class="btn" data-act="clear">Clear</button></div></div>
    <div class="tbl"></div>
  </div>`}
  ${d.terms?`<details class="about terms"><summary>Key terms</summary><dl class="about-b">${d.terms.map(t=>`<div data-lvl="${t.lvl||'bio'}"><dt>${t.t}</dt><dd>${t.d}</dd></div>`).join('')}</dl></details>`:''}
  <details class="about myths-box" hidden><summary>Myth or fact?</summary><div class="about-b my-b"></div></details>${d.about?`<details class="about"><summary>About this model</summary><div class="about-b">${d.about}</div></details>`:''}
  <div class="related" hidden></div>
  <p class="fb-line"><a class="fb-link" href="${fbUrl(d.tab)}" target="_blank" rel="noopener" data-tool="${d.tab}">Report a bug or request a feature</a><span class="fb-hint">Opens a short Microsoft Form with this tool already filled in. Sign in with your RJ account.</span></p>
  <details class="about embed-box"><summary>Embed this tool in Canvas</summary><div class="about-b embed-b"></div></details>`;
  if(d.external)extBuild(sec,d);
  const ui=sim.ui;ui.sec=sec;ui.review=sec.querySelector('.review');ui.rvNote=sec.querySelector('.rv-note');ui.frq=sec.querySelector('.panel.frq');ui.fqNote=sec.querySelector('.fq-note');ui.lede=sec.querySelector('.lede');ui.uses=sec.querySelector('.real-uses');ui.stage=sec.querySelector('#'+id+'-stage');ui.graph=sec.querySelector('#'+id+'-graph');
  ui.clock=sec.querySelector('.clock');ui.play=sec.querySelector('[data-act=play]');ui.ctrls=sec.querySelector('.controls');ui.read=sec.querySelector('.readouts');
  ui.pred=sec.querySelector('.predict');ui.info=sec.querySelector('.info');ui.tbl=sec.querySelector('.tbl');ui.gm=sec.querySelector('#'+id+'-gm');ui.gx=sec.querySelector('#'+id+'-gx');ui.gy=sec.querySelector('#'+id+'-gy');
  ui.toast=sec.querySelector('.toast');ui.ctl={};ui.ctlW={};ui.actB={};ui.tiles={};ui.cap=sec.querySelector('.cap');ui.scale=sec.querySelector('.scale');ui.lab=sec.querySelector('.lab');
  ui.speedSel=sec.querySelector('#'+id+'-speed');ui.stepBtn=sec.querySelector('[data-act=step]');ui.tourbar=sec.querySelector('.tourbar');
  ui.donecard=el('div',{class:'donecard','aria-live':'polite'});ui.donecard.hidden=true;ui.gamecard=el('div',{class:'gamecard','aria-live':'polite'});ui.gamecard.hidden=true;ui.gamebtns=el('div',{class:'gamebtns row'});ui.gamebtns.hidden=true;ui.tourbar.after(ui.donecard,ui.gamecard);
  ui.vstep=el('div',{class:'vstep','aria-live':'polite'});ui.vstep.hidden=true;ui.gamecard.after(ui.vstep);
  ui.nb=el('div',{class:'vlab-nb'});ui.nb.hidden=true;{const anB=e=>e.target.closest&&e.target.closest('[data-an]');ui.nb.addEventListener('mousedown',e=>{if(anB(e))e.preventDefault();});ui.nb.addEventListener('click',e=>{const b=anB(e);if(!b)return;const tid=b.getAttribute('data-an'),f=document.activeElement;if(f&&ui.nb.contains(f)&&/^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName))f.dispatchEvent(new Event('change',{bubbles:true}));analyzeNotebookTable(sim,tid,[...ui.nb.querySelectorAll('[data-an]')].find(x=>x.getAttribute('data-an')===tid)||b);});}sec.querySelector('.bench').after(ui.nb);ui.resetBtn=sec.querySelector('[data-act=reset]');ui.ctrlsHome=ui.ctrls.parentNode;
  if(d.timeless){ui.clock.hidden=true;sec.querySelector('[data-act=play]').hidden=!d.animated;sec.querySelector('label[for='+id+'-speed]').hidden=!d.animated;}
  // controls
  (d.controls||[]).forEach(c=>{const cid=id+'-'+c.id;let w;const changed=()=>{if(c.onChange)c.onChange(sim);sim.infoDirty=true;};
    if(c.type==='range'){w=el('div',{class:'ctl','data-lvl':c.lvl||'bio'});w.innerHTML=`<div class="ctl-top"><label for="${cid}">${c.label}</label><output for="${cid}" id="${cid}-out"></output></div><input type="range" id="${cid}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.def}">${c.help?`<p class="help">${c.help}</p>`:''}`;
      const inp=w.querySelector('input'),out=w.querySelector('output');inp.addEventListener('input',()=>{sim.p[c.id]=parseFloat(inp.value);out.textContent=fmtCtl(c,sim.p[c.id]);changed();});
      ui.ctl[c.id]={set(v){inp.value=v;out.textContent=fmtCtl(c,v);}};}
    else if(c.type==='toggle'){w=el('div',{class:'ctl','data-lvl':c.lvl||'bio'});w.innerHTML=`<label class="switch" for="${cid}"><input type="checkbox" id="${cid}"><span class="track"></span><span class="tl"><b>${c.label}</b>${c.help?`<small>${c.help}</small>`:''}</span></label>`;
      const inp=w.querySelector('input');inp.addEventListener('change',()=>{sim.p[c.id]=inp.checked;changed();});ui.ctl[c.id]={set(v){inp.checked=!!v;}};}
    else if(c.type==='select'){w=el('div',{class:'ctl','data-lvl':c.lvl||'bio'});w.innerHTML=`<div class="ctl-top"><label for="${cid}">${c.label}</label></div><select class="sel wide" id="${cid}">${c.options.map(o=>`<option value="${o.v}"${o.lvl?` data-lvl="${o.lvl}"`:''}>${o.l}</option>`).join('')}</select>${c.help?`<p class="help">${c.help}</p>`:''}`;
      const s=w.querySelector('select');s.addEventListener('change',()=>{const o=c.options.find(o=>String(o.v)===s.value);sim.p[c.id]=o?o.v:s.value;changed();});ui.ctl[c.id]={set(v){s.value=String(v);}};}
    else{w=el('div',{class:'ctl','data-lvl':c.lvl||'bio'});w.innerHTML=`<div class="ctl-top"><span class="lbl" id="${cid}-l">${c.label}</span></div><div class="seg" role="radiogroup" aria-labelledby="${cid}-l">${c.options.map(o=>`<button type="button" role="radio" data-v="${o.v}"${o.lvl?` data-lvl="${o.lvl}"`:''}>${o.l}</button>`).join('')}</div>${c.help?`<p class="help">${c.help}</p>`:''}`;
      const btns=[...w.querySelectorAll('button')];const set=v=>btns.forEach(b=>b.setAttribute('aria-checked',String(b.dataset.v===String(v))));
      btns.forEach(b=>b.addEventListener('click',()=>{const o=c.options.find(o=>String(o.v)===b.dataset.v);sim.p[c.id]=o?o.v:b.dataset.v;set(b.dataset.v);changed();}));ui.ctl[c.id]={set};}
    if(c.vlab)w.dataset.vlab='1';ui.ctlW[c.id]=w;ui.ctrls.appendChild(w);ui.ctl[c.id].set(sim.p[c.id]);});
  if(d.actions&&d.actions.length){const row=el('div',{class:'actions'});d.actions.forEach(a=>{const b=el('button',{type:'button',class:'btn'+(a.primary?' primary':''),'data-lvl':a.lvl||'bio'},a.label);
    if(a.vlab)b.dataset.vlab='1';if(a.id)ui.actB[a.id]=b;
    b.addEventListener('click',()=>{a.run(sim);sim.infoDirty=true;if(sim.vlab)vlSave(sim);updateReadouts(sim);drawGraph(sim);});row.appendChild(b);});ui.ctrls.appendChild(row);}
  // readout tiles
  allMetrics(sim).forEach(m=>{const t=el('div',{class:'tile'+(m.text?' txt':''),'data-lvl':m.lvl||'bio'});t.innerHTML=`<div class="t-l">${m.label}</div><div class="t-v"><span class="num">—</span> <span class="u">${m.unit||''}</span></div>${(!m.text&&m.max!==null&&m.max!==undefined)?'<div class="t-bar"><i></i></div>':''}`;
    ui.read.appendChild(t);ui.tiles[m.id]={num:t.querySelector('.num'),bar:t.querySelector('.t-bar i')};});
  if(!allMetrics(sim).length)ui.read.hidden=true;
  // transport
  ui.play.addEventListener('click',()=>{setRunning(sim,!sim.running);});
  ui.stepBtn.addEventListener('click',()=>{sim.stepLeft=d.stepSize||0.25;});
  if(d.tour){sec.querySelector('[data-act=tour]').addEventListener('click',()=>tourGo(sim,0));
    ui.tourbar.querySelector('[data-tour=back]').addEventListener('click',()=>{tourGo(sim,sim.tour.i-1);tourView(sim);});
    ui.tourbar.querySelector('[data-tour=next]').addEventListener('click',()=>{tourGo(sim,sim.tour.i+1);tourView(sim);});
    ui.tourbar.querySelector('[data-tour=exit]').addEventListener('click',()=>tourExit(sim,'exit'));}
  sec.querySelector('[data-act=reset]').addEventListener('click',()=>{resetSim(sim);sim.ch.changed=false;if(sim.vlab&&sim.mode==='vlab')vlBenchReset(sim);if(sim.ch.phase==='running'){sim.ch.phase='ask';renderChallenge(sim);}updateReadouts(sim);drawGraph(sim);});
  ui.speedSel.addEventListener('change',e=>{sim.speed=parseFloat(e.target.value);});
  // stage clicks
  if(d.onClick){ui.stage.style.cursor='pointer';ui.stage.addEventListener('click',e=>{const r=ui.stage.getBoundingClientRect(),W=800,H=800/asp;d.onClick(sim,(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H);sim.infoDirty=true;updateReadouts(sim);});}
  // graph mode
  if(hasGraph){const gbtn=[...sec.querySelectorAll('[data-g]')];gbtn.forEach(b=>b.addEventListener('click',()=>{sim.gmode=b.dataset.g;gbtn.forEach(x=>x.setAttribute('aria-checked',String(x===b)));
      sec.querySelector('.g-live').hidden=sim.gmode!=='live';sec.querySelector('.g-trials').hidden=sim.gmode!=='trials';drawGraph(sim);}));
    ui.gm.addEventListener('change',()=>{sim.gMetric=ui.gm.value;drawGraph(sim);});
    ui.gx.addEventListener('change',()=>{sim.gx=ui.gx.value;drawGraph(sim);});ui.gy.addEventListener('change',()=>{sim.gy=ui.gy.value;drawGraph(sim);});}
  // trials
  if(d.trials!==false){
    sec.querySelector('[data-act=record]').addEventListener('click',()=>{const row={_n:sim.trials.length+1};(d.controls||[]).forEach(c=>row[c.id]=sim.p[c.id]);allMetrics(sim).forEach(m=>row[m.id]=m.get(sim));
      sim.trials.push(row);saveTrials(sim);renderTable(sim);flash(sim,'Trial '+row._n+' recorded');if(sim.gmode==='trials')drawGraph(sim);});
    sec.querySelector('[data-act=clear]').addEventListener('click',()=>{sim.trials=[];saveTrials(sim);renderTable(sim);drawGraph(sim);});
    {const ab=sec.querySelector('[data-act=analyze]');if(ab)ab.addEventListener('click',()=>analyzeTrials(sim));}
    sec.querySelector('[data-act=copy]').addEventListener('click',()=>{const csv=toCSV(sim);if(!csv){flash(sim,'Record a trial first');return;}
      const fallback=()=>{let ta=sec.querySelector('.csv-fallback');if(!ta){ta=el('textarea',{class:'csv-fallback',readonly:'',id:id+'-csv','aria-label':'CSV data'});ui.tbl.after(ta);}ta.value=csv;ta.focus();ta.select();flash(sim,'Selected. Press Ctrl+C to copy');};
      try{navigator.clipboard.writeText(csv).then(()=>flash(sim,'Copied to clipboard'),fallback);}catch(e){fallback();}});
    try{const saved=JSON.parse(store.get(LAB_KEY+'-trials-'+id)||'[]');if(Array.isArray(saved))sim.trials=saved;}catch(e){}}
  return sec;}
function setRunning(sim,on){sim.running=on;sim.ui.play.textContent=on?'Pause':'Play';sim.ui.stepBtn.hidden=on||(sim.def.timeless&&!sim.def.animated);}
function setSpeed(sim,v){sim.speed=v;const sel=sim.ui.speedSel;if(!sel)return;if(![...sel.options].some(o=>o.value===String(v))){const o=document.createElement('option');o.value=String(v);o.textContent=v+'×';sel.insertBefore(o,sel.firstChild);}sel.value=String(v);}
const lvText=t=>{if(!t||typeof t==='string')return t||'';let out='';['bio','honors','ap'].forEach(l=>{if(t[l]&&atLeast(l))out=t[l];});return out;};
function tourSteps(sim){return (sim.def.tour||[]).filter(s=>atLeast(s.lvl));}
/* Nov 24, 2026: on a 1366x720 laptop the Learn it picture starts halfway down the page. When a student presses Next or Back,
   bring the whole picture into view (only if it is mostly off screen), so each step's change is seen. */
function tourView(sim){try{const st=sim.ui.sec.querySelector('.stage');if(!st||QS.get('embed')==='1')return;const r=st.getBoundingClientRect(),H=innerHeight;
  if(r.top>H*0.3||r.top<-Math.min(r.height*0.4,H*0.5))scrollBy({top:r.top-12,behavior:'smooth'});}catch(e){}}
function tourGo(sim,i){const st=tourSteps(sim);if(!st.length)return;if(i>=st.length){tourExit(sim);return;}i=Math.max(0,i);
  const first=!sim.tour||!sim.tour.on;if(first&&sim.def.tourReset!==false){const base={};(sim.def.controls||[]).forEach(c=>base[c.id]=c.def);applyValues(sim,base);resetSim(sim);if(sim.ch.phase==='running'){sim.ch.phase='ask';renderChallenge(sim);}}
  sim.tour={on:true,i};const s=st[i];sim.lnKey=s.key||null;sim.lnT0=performance.now();if(s.setup)s.setup(sim);setSpeed(sim,s.speed!==undefined?s.speed:0.25);setRunning(sim,!s.pause);
  const b=sim.ui.tourbar;b.hidden=false;if(sim.ui.cap)sim.ui.cap.hidden=true;b.querySelector('.tb-n').textContent='Step '+(i+1)+' of '+st.length;b.querySelector('.tb-t').textContent=lvText(s.title);
  b.querySelector('.tb-x').innerHTML=lvText(s.text);b.querySelector('[data-tour=back]').disabled=i===0;b.querySelector('[data-tour=next]').textContent=i===st.length-1?'Finish':'Next';}
function tourExit(sim,why){const wasOn=sim.tour&&sim.tour.on;sim.tour={on:false,i:0};sim.lnKey=null;sim.ui.tourbar.hidden=true;if(sim.ui.cap)sim.ui.cap.hidden=false;setSpeed(sim,1);setRunning(sim,true);if(sim.def.onTourExit)sim.def.onTourExit(sim);
  if(wasOn&&sim.mode==='guided'&&sim.guide&&sim.guide.phase==='tour'&&why!=='level'&&why!=='mode'){if(why==='exit')setMode(sim,'lab',true);else if(sim.def.learn)guideDone(sim);else guideTry(sim);}}
function drawFocus(sim,ctx,LH){if(!sim.tour||!sim.tour.on)return;const s=tourSteps(sim)[sim.tour.i];if(!s||!s.focus)return;let f=typeof s.focus==='function'?s.focus(sim):s.focus;if(!f)return;
  const rects=Array.isArray(f[0])?f:[f];const sub=(x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();};
  ctx.save();ctx.beginPath();ctx.rect(0,0,800,LH);rects.forEach(r=>sub(r[0],r[1],r[2],r[3],10));ctx.fillStyle='rgba(10,10,14,.5)';ctx.fill('evenodd');
  ctx.strokeStyle=PAL['rj'];ctx.lineWidth=sim.paceUntil&&performance.now()<sim.paceUntil?3+2*(1+Math.sin(performance.now()/150)):3;rects.forEach(r=>{rr(ctx,r[0],r[1],r[2],r[3],10);ctx.stroke();});ctx.restore();}
BL.h.lvText=lvText;
/* ---------- view modes: Guided (default), Challenge game, Full lab ----------
   Guided runs the walkthrough one step at a time, then the predict-then-test questions one at a time,
   with everything below the stage tucked away; Full lab is the whole bench. A sim opts into the
   Challenge game with def.game = {label, title, intro, rounds, controls:[ids], metrics:[ids], fireLabel,
   newRound(sim,i)->round {prompt}, fire(sim,round), poll(sim,round)->null|{ok,msg}, retry(sim,round),
   solve(sim,round) (sets controls to a winning answer; used by tests), par (seconds)}.
   While a game round is live, sim.gameRound holds the round so draw() can show the target. */
const modeKey=sim=>LAB_KEY+'-mode-'+sim.def.id;
function hasGuide(sim){return tourSteps(sim).length>0;}
/* ---------- From Dr. Sandy Robertson's APES tools (Nov 17, 2026) ----------
   1. Minutes on the mode buttons (Learn it · 6 min) and "You will be able to" under them, so a student knows the job before starting.
   2. Turn it in: after Test yourself or Review, a summary (name, score, every question right or missed, one thing learned,
      one question still open) with Copy for Canvas, so a teacher can assign any tool as a text-entry assignment.
   3. Myth or fact: BL.addMyths({toolId:[{s,fact,why,lvl}]}) (myths.js). Students commit Myth or Fact, one graded try, then see why.
      Shows in a "Myth or fact?" box on every mode, at the end of Learn it, and in the Turn it in summary. */
const RL_LVN={bio:'Big picture',honors:'Closer look',ap:'Deep dive'};
const MYTHS={};BL.addMyths=o=>{Object.keys(o||{}).forEach(k=>{MYTHS[k]=(MYTHS[k]||[]).concat(o[k]||[]);});};
const rlTx=h=>{const t=document.createElement('div');t.innerHTML=h||'';return (t.textContent||'').replace(/\s+/g,' ').trim();};
const rlCut=(s,n)=>s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'')+'…':s;
function rlMins(sim,m){const d=sim.def;let n=0;try{
  if(m==='guided')n=tourSteps(sim).length*0.6+(d.learn?0:(d.challenges?visibleCh(sim).length:0));
  else if(m==='test')n=(d.challenges?visibleCh(sim).length:0)+(d.review?rvList(sim).length:0);
  else if(m==='review')n=rvList(sim).length;
  else if(m==='frq'&&typeof fqList==='function')n=fqList(d).reduce((a,f)=>a+(+f.minutes||0),0);
}catch(e){return 0;}return n>0?Math.max(2,Math.round(n)):0;}
function rlGoals(sim){const L=sim.def.learn;if(!L||!L.goals)return [];try{const g=typeof lnPick==='function'?lnPick(L.goals,level):lvText(L.goals);return (Array.isArray(g)?g:[g]).filter(Boolean);}catch(e){return [];}}
function rlPaint(sim){const sec=sim.ui&&sim.ui.sec;if(!sec)return;if(sim.def.learn&&sim.def.learn.simple)sec.classList.add('ln-simple');sec.querySelectorAll('.modebar [data-mm]').forEach(s=>{const n=rlMins(sim,s.dataset.mm);s.textContent=n?` · ${n} min`:'';});
  const bar=sec.querySelector('.modebar');if(!bar)return;let p=sec.querySelector('.rl-plan');const g=rlGoals(sim);
  if(!g.length){if(p)p.remove();return;}if(!p){p=el('details',{class:'rl-plan'});bar.after(p);}
  p.innerHTML=`<summary>You will be able to…</summary><ul>${g.map(x=>`<li>${x}</li>`).join('')}</ul>`;}
/* Myth or fact */
const myKey=id=>LAB_KEY+'-myth-'+id;
function myLoad(id){try{return JSON.parse(store.get(myKey(id))||'{}')||{};}catch(e){return {};}}
function myList(d){return (MYTHS[d.id]||[]).filter(m=>atLeast(m.lvl||'bio'));}
function myScore(d){const L=myList(d),S=myLoad(d.id);let got=0,did=0;L.forEach((m,i)=>{const a=S[m.k||i];if(a!==undefined){did++;if(!!a===!!m.fact)got++;}});return {got,did,n:L.length};}
function myHTML(sim){const d=sim.def,L=myList(d),S=myLoad(d.id);if(!L.length)return '';const sc=myScore(d);
  return `<p class="help">Decide whether each statement is a myth or a fact. You get one try on each, then the reason. Some of them are true, so think before you pick.</p>`+L.map((m,i)=>{const k=m.k||i,a=S[k],done=a!==undefined,ok=done&&!!a===!!m.fact;
    return `<div class="my-it${done?(ok?' ok':' no'):''}"><p class="my-s">${m.s}</p>${done?`<p class="my-v"><b>${ok?'Right.':'Not quite.'} It’s a ${m.fact?'fact':'myth'}.</b> ${m.why}</p>`:`<div class="row"><button type="button" class="btn" data-my="${k}" data-v="0">Myth</button><button type="button" class="btn" data-my="${k}" data-v="1">Fact</button></div>`}</div>`;}).join('')+
    `<p class="my-sc" role="status">${sc.did?`${sc.got} of ${sc.did} right so far${sc.did<sc.n?` (${sc.n-sc.did} to go)`:''}.`:`${sc.n} statements.`}${sc.did?' <button type="button" class="btn my-reset" data-my-reset>Start over</button>':''}</p>`;}
function myPaint(sim){const d=sim.def;if(!sim.ui||!sim.ui.sec)return;sim.ui.sec.querySelectorAll('.my-b').forEach(b=>{b.innerHTML=myHTML(sim);
  b.querySelectorAll('[data-my]').forEach(x=>x.addEventListener('click',()=>{const S=myLoad(d.id);S[x.dataset.my]=+x.dataset.v;store.set(myKey(d.id),JSON.stringify(S));myPaint(sim);}));
  const r=b.querySelector('[data-my-reset]');if(r)r.addEventListener('click',()=>{store.del(myKey(d.id));myPaint(sim);});});
  const box=sim.ui.sec.querySelector('.myths-box');if(box)box.hidden=!myList(d).length;}
function myInline(sim){return myList(sim.def).length?`<div class="my-inline"><h3 class="ln-uh">Myth or fact?</h3><div class="my-b"></div></div>`:'';}
/* Turn it in */
const tiKey=id=>LAB_KEY+'-turnin-'+id;
function tiHTML(sim){const d=sim.def;let S={};try{S=JSON.parse(store.get(tiKey(d.id))||'{}')||{};}catch(e){}const nm=store.get('raider-labs-name')||'';
  return `<div class="ti" data-ti-box><h3 class="ti-h">Turn it in</h3><p class="help">If your teacher assigned this tool, copy your summary and paste it into the Canvas assignment's text box.</p>
  <div class="ti-f"><label>Your name<input class="vl-in ti-name" autocomplete="name" value="${esc(nm)}"></label>
  <label>One thing you learned<textarea class="vl-in ti-learn" rows="2">${esc(S.l||'')}</textarea></label>
  <label>One question you still have<textarea class="vl-in ti-q" rows="2">${esc(S.q||'')}</textarea></label></div>
  <div class="row"><button type="button" class="btn primary" data-ti="copy">Copy for Canvas</button><button type="button" class="btn" data-ti="show">Show my summary</button><span class="ti-msg" role="status"></span></div>
  <textarea class="vl-in ti-out" rows="14" readonly hidden aria-label="Summary to paste into Canvas"></textarea>
  <p class="help">Your answers live only in this browser. Copy your summary before you start over or clear them.</p></div>`;}
function tiText(sim,box){const d=sim.def,o=[],nm=(box.querySelector('.ti-name')||{}).value||'',ln=(box.querySelector('.ti-learn')||{}).value||'',qs=(box.querySelector('.ti-q')||{}).value||'';
  const site=(typeof LAB_NAME!=='undefined'&&LAB_NAME)||'Raider Labs';
  o.push(`${site}: ${rlTx(d.title)}`,`Name: ${nm.trim()||'(add your name)'}`,`Detail: ${RL_LVN[level]||level}`,`Date: ${new Date().toLocaleString()}`,'');
  const ts=Object.values(sim.tScore||{});if(ts.length)o.push(`Predictions: ${ts.filter(Boolean).length} of ${ts.length} right the first time`);
  if(d.review){const L=rvList(sim),A=rvLoad(d.id);if(L.length){const got=L.filter(x=>A[x.id]&&A[x.id].done&&A[x.id].ok).length,did=L.filter(x=>A[x.id]&&A[x.id].done).length;
    o.push(`${d.learn?'Why questions':'Review questions'}: ${got} of ${L.length} right the first time${did<L.length?` (${did} answered)`:''}`);
    L.forEach((x,i)=>{const a=A[x.id]||{};const mk=a.done?(a.ok?'✓':'✗'):'–';o.push(`  ${mk} ${i+1}. ${rlCut(rlTx(x.q),150)}`);
      if(a.done){const my=x.num?(a.val||''):(a.pick!==undefined&&x.choices?rlTx(x.choices[a.pick]):'');if(my)o.push(`      My answer: ${rlCut(my,120)}${x.num&&x.num.unit?' '+x.num.unit:''}`);}});}}
  const ms=myScore(d);if(ms.did)o.push(`Myth or fact: ${ms.got} of ${ms.did} right`);
  if(typeof BORDER!=='undefined'&&BORDER[d.id]&&typeof bdLoad==='function'){const B=BORDER[d.id],bo=bdLoad(sim),bv=(B.views||[])[bo.pick];
    if(bv||bo.why)o.push('',`Where science meets philosophy: ${rlTx(lvText(B.q))}`,`  Closest to my view: ${bv?bv.who:'(none picked)'}`,`  Why: ${(bo.why||'').trim()||'(write one sentence)'}`);}
  if(d.frq&&typeof fqList==='function'){const FS=fqLoad(d.id),FQ=(FS&&FS.q)||{};fqList(d).forEach(f=>{const Q=FQ[f.id];if(!Q||!Q.p)return;
    const had=f.parts.filter(p=>{const a=Q.p[p.label];return a&&((a.t||'').trim()||a.n);});if(!had.length)return;const sc=fqScore(f,Q);
    o.push('',`Free response: ${rlTx(f.title)} (self-scored ${sc.got} of ${sc.tot} points, ${sc.done} of ${sc.n} parts checked)`);
    had.forEach(p=>{const a=Q.p[p.label];o.push(`  ${fqPl(p)} ${a.n?`My final number: ${a.n}${p.num&&p.num.unit?' '+p.num.unit:''}. `:''}${(a.t||'').trim()}`);});});}
  o.push('',`One thing I learned: ${ln.trim()||'(write one)'}`,`One question I still have: ${qs.trim()||'(write one)'}`);return o.join('\n');}
/* Copy for Canvas (Nov 19, 2026): one wording everywhere a student copies work for Canvas.
   Success: the Ctrl+V instruction. Clipboard blocked: the text is shown in a box, already selected, so Ctrl+C is the only step. */
const CV_OK='Copied! In Canvas, click the answer box and press Ctrl+V (Cmd+V on a Mac).',CV_FB='It’s in the box below and already selected: press Ctrl+C (Cmd+C on a Mac), then paste it into Canvas.';
function cvCopy(t,out,say,hideOnOk){const fb=()=>{if(out){out.value=t;out.hidden=false;out.focus();out.select();}say(CV_FB);};
  try{navigator.clipboard.writeText(t).then(()=>{if(out&&hideOnOk)out.hidden=true;say(CV_OK);},fb);}catch(e){fb();}}
function tiBind(sim,root){const box=root&&root.querySelector('[data-ti-box]');if(!box)return;const d=sim.def,out=box.querySelector('.ti-out'),msg=box.querySelector('.ti-msg');
  const keep=()=>{store.set('raider-labs-name',box.querySelector('.ti-name').value);store.set(tiKey(d.id),JSON.stringify({l:box.querySelector('.ti-learn').value,q:box.querySelector('.ti-q').value}));};
  box.querySelectorAll('input,textarea:not(.ti-out)').forEach(x=>x.addEventListener('input',keep));
  const show=()=>{out.value=tiText(sim,box);out.hidden=false;return out.value;};
  box.querySelector('[data-ti=show]').addEventListener('click',()=>{show();out.focus();});
  box.querySelector('[data-ti=copy]').addEventListener('click',()=>{const t=show();cvCopy(t,out,m=>{msg.textContent=m;});});}
(function(){const css=`.modebar .mm{font-weight:400;opacity:.8;font-size:.9em}
.rl-plan{margin:8px 0 0;font-size:15px}.rl-plan summary{cursor:pointer;font-weight:700;color:var(--rj-ink,inherit)}.rl-plan ul{margin:6px 0 0 1.2em;padding:0}
.fq-copy{margin:14px 0 6px;padding:10px 14px;border:1px solid var(--line,#ccc);border-radius:10px}.fq-copy .help{margin:0 0 6px}.fq-out{width:100%;max-width:none;font-family:ui-monospace,Consolas,monospace;font-size:13px;margin-top:8px}.fq-cmsg{align-self:center;font-size:14px}
.ti{margin:18px 0 6px;padding:14px 16px;border:2px solid var(--rj,#C11430);border-radius:10px;background:var(--card,transparent)}.ti-h{margin:0 0 4px}
.ti-f{display:grid;gap:10px;margin:10px 0}.ti-f label{display:grid;gap:4px;font-weight:600;font-size:15px}.ti-f .vl-in,.ti-out{width:100%;max-width:none}
.ti-out{font-family:ui-monospace,Consolas,monospace;font-size:13px;margin-top:10px}.ti-msg{font-size:14px;color:var(--muted)}
.my-it{border:1px solid var(--line);border-radius:8px;padding:10px 12px;margin:8px 0;background:var(--card2,transparent)}.my-it.ok{border-color:var(--good,#2e7d32)}.my-it.no{border-color:var(--bad,#c62828)}
.my-s{margin:0 0 6px;font-weight:600}.my-v{margin:0}.my-sc{margin:10px 0 0;font-size:14px;color:var(--muted)}.my-reset{margin-left:8px;font-size:13px;padding:3px 10px}.my-inline{margin-top:14px}`;
  const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);})();
BL.turnIn={text:tiText,mins:rlMins};
function buildModebar(sim){const bar=sim.ui.sec.querySelector('.modebar');if(!bar)return;const d=sim.def,opts=[];
  if(d.tour)opts.push(['guided',d.learn?'Learn it':'Guided']);if(d.learn&&(d.challenges||d.review))opts.push(['test','Test yourself']);if(d.game)opts.push(['game',d.game.label||'Challenge']);opts.push(['lab','Full lab']);if(d.factors)opts.push(['factors',d.factors.label||'Change the variables']);if(d.labs&&d.labs.length)opts.push(['vlab','Virtual lab']);if(d.review&&!d.learn)opts.push(['review','Review']);if(d.frq)opts.push(['frq','Free response']);
  if(opts.length<2){bar.hidden=true;return;}
  bar.innerHTML=opts.map(([m,l])=>`<button type="button" data-mode="${m}">${l}<span class="mm" data-mm="${m}"></span></button>`).join('');rlPaint(sim);
  bar.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>setMode(sim,b.dataset.mode,true)));}
function restoreVisibility(sim){const d=sim.def;sim.ui.sec.querySelectorAll('[data-lvl]').forEach(e=>{e.hidden=!atLeast(e.dataset.lvl)||(!!e.dataset.vlab&&sim.mode!=='vlab');});if(d.onLevel)d.onLevel(sim);fxPaint(sim);}
/* def.factors={label,lab:[control ids],labTitle} (Dec 14, 2026; Paul Stearman): the variables get their own tab.
   Full lab keeps the picture and only the controls listed in `lab` (a zoom, a view); the new tab is the old bench:
   every other control, the readouts, graph, predictions, investigation and data table. Inside the engine it is
   still mode 'lab' with sim.fx=true, so everything that checks for the lab keeps working. */
function fxPaint(sim){const d=sim.def,u=sim.ui;if(!d.factors||!u||!u.ctlW)return;const only=d.factors.lab||[],plain=sim.mode==='lab'&&!sim.fx;
  (d.controls||[]).forEach(c=>{const w=u.ctlW[c.id];if(w&&(only.includes(c.id)?!plain:plain))w.hidden=true;});
  const h=u.ctrls&&u.ctrls.querySelector('h3');if(h)h.textContent=plain?(d.factors.labTitle||'View'):(d.controlsTitle||'Variables');}
function fxDefaults(sim,plain){const d=sim.def,only=d.factors.lab||[],v={};(d.controls||[]).forEach(c=>{if(only.includes(c.id)?!plain:plain)v[c.id]=c.def;});applyValues(sim,v);}
function setMode(sim,mode,user){const d=sim.def;let fx=false;if(mode==='factors'){fx=!!d.factors;mode='lab';}if(mode==='guided'&&!hasGuide(sim))mode='lab';if(mode==='test'&&!(d.learn&&(d.challenges||d.review)))mode='lab';if(mode!=='review')sim.testFlow=false;if(mode==='game'&&!d.game)mode='lab';if(mode==='vlab'&&!(d.labs&&d.labs.length))mode='lab';if(mode==='review'&&!d.review)mode='lab';if(mode==='frq'&&!d.frq)mode='lab';if(!MODES.includes(mode))mode='lab';
  const was=sim.mode;
  if(sim.game&&mode!=='game')gameStop(sim);
  if(sim.tour&&sim.tour.on)tourExit(sim,'mode');
  if(was==='vlab'&&mode!=='vlab')vlabExit(sim);
  sim.mode=mode;sim.fx=fx;if(user)store.set(modeKey(sim),fx?'factors':mode);try{bdEnsure(sim);}catch(e){}
  const sec=sim.ui.sec;const cm=mode==='test'?'guided':mode;MODES.forEach(m=>sec.classList.toggle('m-'+m,m===cm));sec.classList.toggle('m-test',mode==='test');sec.classList.toggle('m-factors',fx);sec.classList.toggle('lab-plain',!!d.factors&&mode==='lab'&&!fx);if(d.factors)fxDefaults(sim,mode==='lab'&&!fx);sec.classList.toggle('has-learn',!!d.learn);sec.classList.remove('g-try','g-done','rv-see','fq-see');
  sec.querySelectorAll('.modebar button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===(fx?'factors':mode)||(!!d.learn&&mode==='review'&&b.dataset.mode==='test'))));
  sim.ui.donecard.hidden=true;sim.ui.gamecard.hidden=true;sim.guide=null;
  const ex=sim.ui.tourbar&&sim.ui.tourbar.querySelector('[data-tour=exit]');if(ex)ex.textContent=mode==='guided'?'Skip to the full lab':'Exit walkthrough';
  lnPred(sim,mode==='test');if(mode==='test'){sim.guide={phase:'try',test:true};sim.tScore={};lnBase(sim,0);guideTry(sim);}
  else if(mode==='guided'){sim.guide={phase:'tour'};sim.ch={idx:0,phase:'ask',pick:null,changed:false};renderChallenge(sim);tourGo(sim,0);}
  else if(mode==='game'){gameStart(sim);}
  else if(mode==='vlab'){restoreVisibility(sim);vlabEnter(sim,was==='vlab');}
  else if(mode==='review'){restoreVisibility(sim);renderReview(sim);}
  else if(mode==='frq'){restoreVisibility(sim);renderFRQ(sim);}
  else restoreVisibility(sim);
  if(user&&sim.ui.sec.scrollIntoView)window.scrollTo(0,0);
  updateReadouts(sim);drawGraph(sim);}
function lnBase(sim,i){const b={};(sim.def.controls||[]).forEach(x=>b[x.id]=x.def);const q=visibleCh(sim)[i];applyValues(sim,Object.assign(b,q&&q.baseline||{}));resetSim(sim);if(q&&q.baselineAction)runAction(sim,q.baselineAction);}
function lnPred(sim,on){const pr=sim.ui.pred,st=sim.ui.stage&&sim.ui.stage.parentNode;if(!pr||!st)return;if(on){if(!sim.ui.predHome){sim.ui.predHome=document.createComment('pred');pr.parentNode.insertBefore(sim.ui.predHome,pr);}st.appendChild(pr);}else if(sim.ui.predHome&&sim.ui.predHome.parentNode){sim.ui.predHome.parentNode.insertBefore(pr,sim.ui.predHome);}}
function guideTry(sim){const list=visibleCh(sim);if(!list.length){guideDone(sim);return;}sim.guide.phase='try';sim.ui.sec.classList.add('g-try');
  sim.ch={idx:0,phase:'ask',pick:null,changed:false};if(sim.def.onChallenge)sim.def.onChallenge(sim,list[0],'ask');renderChallenge(sim);
  const c=sim.ui.donecard;if(sim.mode==='test'){c.hidden=true;return;}c.innerHTML=`<p class="dc-h">Your turn: ${list.length} quick prediction${list.length>1?'s':''}</p><p class="dc-x">Below the simulation, pick what you think will happen. Then watch the model test your prediction.</p>`;c.hidden=false;}
function learnDone(sim){const d=sim.def,P=d.practical||{},sec=sim.ui.sec,c=sim.ui.donecard;
  if(sim.mode==='test'){if(d.review&&rvList(sim).length){sim.rvI=0;setMode(sim,'review',false);sim.testFlow=true;renderReview(sim);return true;}
    lnPred(sim,false);const v=Object.values(sim.tScore||{}),got=v.filter(Boolean).length;sim.guide.phase='done';sec.classList.remove('g-try');sec.classList.add('g-done');
    c.innerHTML=`<p class="dc-h">You finished Test yourself.</p><p class="dc-x">You got ${got} of ${v.length} right the first time.${got<v.length?' Go back to Learn it for the ones you missed: each step there explains why.':''}</p><div class="row"><button type="button" class="btn primary" data-dc="learn">${got<v.length?'Go back to Learn it':'Learn it again'}</button><button type="button" class="btn" data-dc="test">Test yourself again</button><button type="button" class="btn" data-dc="lab">Explore the full lab</button></div>`+myInline(sim)+tiHTML(sim);c.hidden=false;tiBind(sim,c);myPaint(sim);}
  else if(sim.mode==='guided'){sim.guide.phase='done';sec.classList.remove('g-try');sec.classList.add('g-done');
    const tk=P.takeaway?lvText(P.takeaway):'',an=P.answer?lvText(P.answer):'',us=(P.uses||[]).slice(0,2),canTest=!!(d.challenges||d.review);
    const lq=d.lab?((lvText(d.lab)||'').match(/<p>[\s\S]*?<\/p>/)||[''])[0]:'';const L=d.learn,ui=sim.ui;if((L.useIt||L.tryIt||L.world)&&ui.stage){let ub=ui.useBox;if(!ub){ub=el('div',{class:'ln-use'});ui.stage.parentNode.after(ub);ui.useBox=ub;}const uz=(L.useIt||[]).filter(x=>atLeast(x.lvl)),trs=[].concat(L.tryIt||[]);
      ub.innerHTML=(L.simple?'<details class="ln-more ln-use-d"><summary>🤔 How is this useful in my life?</summary>':'')+`${uz.length?`<h3 class="ln-uh">Use it in your life</h3><div class="ln-cards">${uz.map(x=>`<div class="ln-card"><p class="ln-do">${lvText(x.do)}</p><p class="ln-why">${lvText(x.why)}</p></div>`).join('')}</div>`:''}${trs.map(tr=>`<h3 class="ln-uh">Try it at home: ${lvText(tr.title)}</h3><ol class="ln-try">${tr.steps.map(x=>`<li>${lvText(x)}</li>`).join('')}</ol>${tr.look?`<p class="ln-why"><b>What it shows:</b> ${lvText(tr.look)}</p>`:''}`).join('')}`+(L.simple?'</details>':'')+worldHtml(L);}
    if(L.simple){c.innerHTML=`<p class="dc-h">You finished Learn it.</p>${tk?`<p class="ln-k">The big idea</p><p class="dc-take">${tk}</p>`:''}<div class="row">${canTest?'<button type="button" class="btn primary" data-dc="test">Test yourself</button>':''}${d.labs&&d.labs.length?`<button type="button" class="btn" data-dc="vlab">Class lab: ${esc(d.labs[0].title)}</button>`:''}<button type="button" class="btn" data-dc="learn">Learn it again</button></div>`;c.hidden=false;}
    else{c.innerHTML=`<p class="dc-h">You finished Learn it.</p>${tk?`<p class="ln-k">The big idea</p><p class="dc-take">${tk}</p>`:''}${an?`<p class="ln-k">Back to the question</p><p class="dc-ans">${an}</p>`:''}${lq?`<p class="ln-k">Go deeper in class: the full lab</p><div class="dc-x ln-lab">${lq}</div>`:''}${d.learn.useIt?`<p class="dc-x">Below: how to use this in your own life.</p>`:''}${us.length&&!d.learn.useIt?`<p class="ln-k">Where you will see this</p><ul class="ln-goals">${us.map(u=>`<li>${lvText(u)}</li>`).join('')}</ul>`:''}<div class="row">${canTest?'<button type="button" class="btn primary" data-dc="test">Test yourself</button>':''}<button type="button" class="btn${canTest?'':' primary'}" data-dc="lab">Explore the full lab</button>${d.labs&&d.labs.length?`<button type="button" class="btn" data-dc="vlab">Class lab: ${esc(d.labs[0].title)}</button>`:''}<button type="button" class="btn" data-dc="learn">Learn it again</button></div>`+myInline(sim);c.hidden=false;myPaint(sim);}}
  else return false;
  [['learn','guided'],['test','test'],['lab','lab'],['vlab','vlab']].forEach(([k,m])=>{const b=c.querySelector(`[data-dc=${k}]`);if(b)b.onclick=()=>setMode(sim,m,true);});return true;}
function guideDone(sim){if(!sim.guide)sim.guide={};if(sim.def.learn&&learnDone(sim))return;sim.guide.phase='done';const sec=sim.ui.sec,d=sim.def;sec.classList.remove('g-try');sec.classList.add('g-done');
  const c=sim.ui.donecard;const tk=d.practical&&d.practical.takeaway?lvText(d.practical.takeaway):'';const an=d.practical&&d.practical.answer?lvText(d.practical.answer):'';c.innerHTML=`<p class="dc-h">You finished the guide.</p>${an?`<p class="dc-ans"><b>Back to the question:</b> ${an}</p>`:''}${tk?`<p class="dc-take"><b>Take this with you:</b> ${tk}</p>`:''}<p class="dc-x">${d.game?'Test yourself in the challenge, or explore':'Now explore'} on your own: the full lab has every variable, the graph, the data table and an investigation to try.</p><div class="row">${d.game?`<button type="button" class="btn primary" data-dc="game">Play the ${d.game.label||'challenge'}</button>`:''}<button type="button" class="btn${d.game?'':' primary'}" data-dc="lab">Open the full lab</button><button type="button" class="btn" data-dc="again">Start the guide again</button></div>`+myInline(sim);c.hidden=false;myPaint(sim);
  c.querySelector('[data-dc=lab]').onclick=()=>setMode(sim,'lab',true);const g=c.querySelector('[data-dc=game]');if(g)g.onclick=()=>setMode(sim,'game',true);c.querySelector('[data-dc=again]').onclick=()=>setMode(sim,'guided',true);}
function gameVis(sim,ctls,mets){restoreVisibility(sim);
  if(ctls)(sim.def.controls||[]).forEach(c=>{const e=document.getElementById(sim.def.id+'-'+c.id)||document.getElementById(sim.def.id+'-'+c.id+'-l');const w=e&&e.closest('.ctl');if(w&&!ctls.includes(c.id))w.hidden=true;});
  sim.ui.ctrls.querySelectorAll('.actions button').forEach(b=>b.hidden=true);
  if(mets)(sim.def.metrics||[]).forEach(m=>{const t=sim.ui.tiles[m.id];const w=t&&t.num.closest('.tile');if(w&&!mets.includes(m.id))w.hidden=true;});
  sim.ui.read.hidden=!!(mets&&!mets.length);}
function gameStart(sim){const g=sim.def.game;if(!sim.ui.ctrlsHome){sim.ui.ctrlsHome=sim.ui.ctrls.parentNode;}sim.ui.gamecard.after(sim.ui.ctrls);sim.ui.ctrls.after(sim.ui.gamebtns);sim.ui.gamebtns.hidden=false;sim.ui.ctrls.classList.add('in-game');sim.game={i:0,score:0,misses:0,roundMiss:0,t0:null,elapsed:0,state:'aim',results:[]};setSpeed(sim,1);setRunning(sim,true);if(g.start)g.start(sim);gameRound(sim);gameFocus(sim);}
/* Bring the game to the top of the screen so the picture, the task and the answer control fit on a laptop without scrolling. */
function gameFocus(sim){try{if(new URLSearchParams(location.search).get('embed'))return;const st=sim.ui.gamecard.closest('.stage');if(!st)return;requestAnimationFrame(()=>{const top=st.getBoundingClientRect().top;if(top>90||top<0)window.scrollTo(0,Math.max(0,window.scrollY+top-10));});}catch(e){}}
function gameRound(sim){const g=sim.def.game,G=sim.game;G.round=g.newRound(sim,G.i)||{};sim.gameRound=G.round;G.state='aim';G.roundMiss=0;G.last=null;G.hintOn=false;
  gameVis(sim,G.round.controls||g.controls,G.round.metrics||g.metrics);sim.infoDirty=true;renderGame(sim);}
function gameFire(sim){const g=sim.def.game,G=sim.game;if(!G||G.state==='flying'||G.state==='over')return;
  /* After a miss, Try again resets the scene and hands control back, so the student can adjust before the next go. */
  if(G.state==='miss'){G.state='aim';if(g.retry)g.retry(sim,G.round);renderGame(sim);return;}
  if(G.t0===null)G.t0=performance.now();G.state='flying';G.last=null;g.fire(sim,G.round);renderGame(sim);}
function gameTick(sim){const G=sim.game;if(!G||G.state!=='flying')return;const r=sim.def.game.poll(sim,G.round);if(!r)return;G.last=r;
  if(r.ok){G.state='hit';const pts=Math.max(1,3-G.roundMiss);G.score+=pts;G.results.push(pts);}else{G.state='miss';G.roundMiss++;G.misses++;G.hintOn=true;}renderGame(sim);}
function gameNext(sim){const g=sim.def.game,G=sim.game;if(!G)return;G.i++;
  if(G.i>=g.rounds){G.state='over';G.elapsed=G.t0===null?0:(performance.now()-G.t0)/1000;sim.gameRound=null;
    const k=LAB_KEY+'-best-'+sim.def.id;let best=null;try{best=JSON.parse(store.get(k)||'null');}catch(e){}
    G.newBest=!best||G.score>best.score||(G.score===best.score&&G.elapsed<best.time);if(G.newBest)store.set(k,JSON.stringify({score:G.score,time:G.elapsed}));G.best=G.newBest?{score:G.score,time:G.elapsed}:best;renderGame(sim);return;}
  gameRound(sim);}
function gameStop(sim){sim.game=null;sim.gameRound=null;sim.ui.ctrls.hidden=false;if(sim.ui.ctrlsHome&&sim.ui.ctrls.parentNode!==sim.ui.ctrlsHome){sim.ui.ctrlsHome.appendChild(sim.ui.ctrls);}sim.ui.ctrls.classList.remove('in-game');if(sim.ui.gamebtns){sim.ui.gamebtns.hidden=true;sim.ui.gamebtns.innerHTML='';}if(sim.ui.gamecard)sim.ui.gamecard.hidden=true;if(sim.ui.read)sim.ui.read.hidden=!(sim.def.metrics||[]).length;}
const fmtTime=s=>{s=Math.max(0,s||0);const m=Math.floor(s/60),r=Math.floor(s%60);return m+':'+String(r).padStart(2,'0');};
function gameClock(sim){const G=sim.game;if(!G)return;const t=sim.ui.gamecard.querySelector('.gm-time');if(!t)return;const s=G.state==='over'?G.elapsed:G.t0===null?0:(performance.now()-G.t0)/1000;t.textContent=fmtTime(s);}
function renderGame(sim){const g=sim.def.game,G=sim.game,c=sim.ui.gamecard;if(!G){c.hidden=true;return;}c.hidden=false;const max=3*g.rounds;
  const stats=`<span class="gm-stats"><span>Round <b>${Math.min(G.i+1,g.rounds)}</b> of ${g.rounds}</span><span>Score <b>${G.score}</b> / ${max}</span><span>Time <b class="gm-time">0:00</b></span></span>`;
  sim.ui.ctrls.hidden=G.state==='over';
  if(G.state==='over'){if(sim.ui.gamebtns){sim.ui.gamebtns.innerHTML='';sim.ui.gamebtns.hidden=true;}const badges=[];if(G.score===max)badges.push('First try every time');if(g.par&&G.elapsed<=g.par)badges.push('Under par time');if(G.newBest)badges.push('New personal best');
    c.innerHTML=`<div class="gm-top"><b class="gm-t">${lvText(g.title)||'Challenge'}: done!</b>${stats}</div><p class="gm-x">You scored <b>${G.score} of ${max}</b> in ${fmtTime(G.elapsed)}. ${G.best&&!G.newBest?`Your best is ${G.best.score} in ${fmtTime(G.best.time)}.`:''}</p>${badges.length?`<p class="badges">${badges.map(b=>`<span>${b}</span>`).join('')}</p>`:''}<div class="row"><button type="button" class="btn primary" data-g="again">Play again</button><button type="button" class="btn" data-g="lab">Open the full lab</button></div>`;
    c.querySelector('[data-g=again]').onclick=()=>gameStart(sim);c.querySelector('[data-g=lab]').onclick=()=>setMode(sim,'lab',true);gameClock(sim);return;}
  const r=G.round||{},msg=G.last?`<p class="gm-msg ${G.last.ok?'ok':'no'}">${G.last.msg||(G.last.ok?'Hit!':'Missed.')}</p>`:'';
  const intro=G.i===0&&g.intro&&G.state!=='hit'?`<details class="gm-how"><summary>How to play</summary><p class="gm-intro">${lvText(g.intro)}</p></details>`:'';
  const steps=G.state==='aim'?`<ol class="gm-steps" aria-label="What to do"><li>Work it out</li><li>Set your answer</li><li>Press <b>${g.fireLabel||'Go'}</b></li></ol>`:'';
  const hintB=G.state==='aim'&&!G.hintOn&&/gm-hint/.test(lvText(r.prompt)||'')?`<button type="button" class="btn gm-hintbtn" data-g="hint">Need a hint?</button>`:'';
  const btn=G.state==='hit'?`<button type="button" class="btn primary" data-g="next">${G.i+1<g.rounds?'Next round':'See your score'}</button>`:`<button type="button" class="btn primary" data-g="fire"${G.state==='flying'?' disabled':''}>${G.state==='miss'?'Try again':(g.fireLabel||'Go')}</button>`;
  c.innerHTML=`<div class="gm-top"><b class="gm-t">${lvText(g.title)||'Challenge'}</b>${stats}</div><p class="gm-x">${lvText(r.prompt)||''}</p>${hintB}${msg}${steps}${intro}`;
  c.classList.toggle('hint-on',!!G.hintOn);{const hb=c.querySelector('[data-g=hint]');if(hb)hb.onclick=()=>{G.hintOn=true;renderGame(sim);};}
  const B=sim.ui.gamebtns;B.hidden=false;B.innerHTML=btn;
  const f=B.querySelector('[data-g=fire]');if(f)f.onclick=()=>gameFire(sim);const n=B.querySelector('[data-g=next]');if(n)n.onclick=()=>gameNext(sim);gameClock(sim);}

/* ---------- How people use this to make the world better (learn.world, learn.worldLinks) ----------
   Shown at the end of Learn it, under Use it in your life. world:[{who, what, hard?, src?, lvl?}], worldLinks:[{t, u, d?}].
   Every figure must be checked against the source named; links open in a new tab and are counted in GoatCounter. */
function worldHtml(L){const W=(L.world||[]).filter(x=>atLeast(x.lvl)),K=L.worldLinks||[];if(!W.length&&!K.length)return '';
  return `<div class="ln-world"><h3 class="ln-uh">How people use this to make the world better</h3>${W.length?`<div class="ln-cards">${W.map(x=>`<div class="ln-card ln-wcard"><p class="ln-do">${lvText(x.who)}</p><p class="ln-why">${lvText(x.what)}</p>${x.hard?`<p class="ln-why ln-hard"><b>The hard part:</b> ${lvText(x.hard)}</p>`:''}${x.src?`<p class="ln-src">Source: ${esc(x.src)}</p>`:''}</div>`).join('')}</div>`:''}${K.length?`<div class="ln-links"><b>Go deeper</b><ul>${K.map(x=>`<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)} ↗</a>${x.d?` <span>${esc(x.d)}</span>`:''}</li>`).join('')}</ul></div>`:''}</div>`;}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('.ln-links a');if(!a)return;const g=window.goatcounter;if(g&&typeof g.count==='function'){try{g.count({path:'golink/'+location.hash.replace('#',''),title:'Go deeper: '+a.href,event:true});}catch(err){}}});
/* ---------- Virtual lab (def.labs): a teacher's handout, run on the bench ----------
   The mode bar gets "Virtual lab". The procedure stepper sits beside the stage and the lab notebook below it.
   Everything the student types autosaves under LAB_KEY+'-vlab-'+toolId+'-'+labId. Contract: VLAB.md.
   While a lab is open, sim.vlab = {lab, seed, bench, rng(k), raw(key), val(table,col,row), col(table,col), step}.
   sim.vlab.bench is a plain object the sim keeps its bench state in; the engine saves it with the notebook. */
let setLevelFn=null;
/* Feedback link: fill in the tool, detail level and mode the person was on, so the form arrives pre-filled. */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('.fb-link');if(!a)return;
  const sec=a.closest('section'),lv=document.querySelector('[data-l][aria-pressed="true"]'),m=sec&&[...sec.classList].find(c=>/^m-/.test(c));
  a.href=fbUrl((a.dataset.tool||'')+(lv?' · '+lv.textContent.trim():'')+(m?' · '+m.slice(2)+' mode':''));},true);
const vlKey=(sim,lab)=>LAB_KEY+'-vlab-'+sim.def.id+'-'+lab.id,vlCurKey=sim=>LAB_KEY+'-vlab-'+sim.def.id;
const vlLabs=sim=>sim.def.labs||[];
const stripTags=s=>String(s===undefined||s===null?'':s).replace(/<[^>]+>/g,'');
function vlNum(s){if(s===undefined||s===null)return NaN;s=String(s).trim().replace(/\u2212/g,'-').replace(/^([-+]?\d*),(\d+)$/,'$1.$2');if(!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s))return NaN;return parseFloat(s);}
function vlSafe(f,dflt){try{return f();}catch(e){console.error(e);return dflt;}}
function vlFixed(tb){return (tb.cols||[]).find(c=>c.rows);}
function vlRows(tb){const fx=vlFixed(tb);return fx?fx.rows:Array.from({length:tb.rows||1},(_,i)=>i+1);}
function vlRowLabel(fx,r){return fx.rowLabels?fx.rowLabels[r]:fx.rows[r];}
/* "Time (s)" row 60 reads "Time 60 s"; "pH" row 7.0 reads "pH 7.0" */
function vlWhere(fx,r){if(fx.rowLabels&&fx.rowLabels[r]!==undefined)return stripTags(String(fx.rowLabels[r])).trim();if(typeof fx.rows[r]==='string'&&!/^[-+]?[\d.]/.test(fx.rows[r].trim()))return fx.rows[r];const l=stripTags(fx.label).trim(),m=l.match(/^(.*\S)\s*\(([^)]+)\)$/);return m?m[1]+' '+fx.rows[r]+' '+m[2]:l+' '+fx.rows[r];}
function vlFresh(){let d='';try{d=new Date().toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});}catch(e){}
  return {v:1,seed:Math.floor(Math.random()*2147483646)+1,step:0,max:0,f:{date:d},bench:{}};}
function makeVlab(sim,lab,data){if(!data.bench||typeof data.bench!=='object')data.bench={};if(!Number.isFinite(data.seed))data.seed=vlFresh().seed;
  const V={lab,data,seed:data.seed,bench:data.bench,notes:{},
    rng:k=>rng((data.seed^Math.imul((k|0)+1,0x9E3779B1))|0),
    raw:k=>{const v=data.f[k];return v===undefined||v===null?'':String(v);},
    val:(t,c,r)=>vlNum(data.f['c:'+t+':'+c+':'+r]),
    col:(t,c)=>{const tb=(lab.tables||[]).find(x=>x.id===t);return tb?vlRows(tb).map((_,r)=>V.val(t,c,r)):[];}};
  Object.defineProperty(V,'step',{get:()=>data.step||0});return V;}
function vlSave(sim){const V=sim.vlab;if(!V)return;V.data.bench=V.bench;let s;try{s=JSON.stringify(V.data);}catch(e){return;}if(s===V._last)return;V._last=s;store.set(vlKey(sim,V.lab),s);
  const n=sim.ui.nb.querySelector('.vl-saved');if(n)n.textContent='Saved on this device';}
function vlSaveSoon(sim){const V=sim.vlab;if(!V)return;clearTimeout(V._t);V._t=setTimeout(()=>vlSave(sim),250);}
function vlDefaults(sim){const base={};(sim.def.controls||[]).forEach(c=>base[c.id]=c.def);applyValues(sim,base);resetSim(sim);}
function vlCtrlsIn(sim){const u=sim.ui;u.vstep.after(u.ctrls);u.ctrls.classList.add('in-vlab');}
function vlCtrlsOut(sim){const u=sim.ui;if(u.ctrlsHome&&u.ctrls.parentNode!==u.ctrlsHome)u.ctrlsHome.appendChild(u.ctrls);u.ctrls.classList.remove('in-vlab');u.ctrls.hidden=false;}
function vlabEnter(sim,again){const u=sim.ui;u.donecard.hidden=true;u.gamecard.hidden=true;
  if(again&&(sim.vlab||sim.vlPick)){if(sim.vlab)vlabVis(sim);return;}
  const labs=vlLabs(sim);let id=null;
  if(!sim.vlQ){sim.vlQ=true;if(QLAB&&labs.some(l=>l.id===QLAB))id=QLAB;}
  if(!id){const c=store.get(vlCurKey(sim));if(c&&labs.some(l=>l.id===c))id=c;}
  if(!id&&labs.length===1)id=labs[0].id;
  if(id)openLab(sim,id);else vlPicker(sim);}
function vlClose(sim){const V=sim.vlab;if(!V)return;clearTimeout(V._t);vlSave(sim);if(V.lab.teardown)vlSafe(()=>V.lab.teardown(sim));sim.vlab=null;vlDefaults(sim);}
function vlabExit(sim){vlClose(sim);const u=sim.ui;sim.vlPick=false;u.sec.classList.remove('vl-picking');u.vstep.hidden=true;u.vstep.innerHTML='';u.nb.hidden=true;u.nb.innerHTML='';
  vlCtrlsOut(sim);if(u.resetBtn)u.resetBtn.textContent='Reset';setRunning(sim,true);}
function vlPicker(sim){vlClose(sim);store.set(vlCurKey(sim),'');sim.vlPick=true;const u=sim.ui,labs=vlLabs(sim);u.sec.classList.add('vl-picking');u.vstep.hidden=true;vlCtrlsOut(sim);u.nb.hidden=false;
  u.nb.innerHTML=`<div class="vl-pick"><h3 class="vl-title">Choose a virtual lab</h3><p class="vl-lede">Each virtual lab is your teacher’s handout, run on the virtual bench. You read the instruments, record your own data, graph it and answer the questions. Your work saves on this device as you go.</p>
  <div class="vl-cards">${labs.map(l=>`<button type="button" class="vl-card" data-lab="${esc(l.id)}"><span class="vl-ct">${l.title}</span><span class="vl-cm">${esc(l.course||'')}${l.teachers?' · '+esc(l.teachers):''}</span>${store.get(vlKey(sim,l))?'<span class="kind">In progress</span>':''}</button>`).join('')}</div></div>`;
  u.nb.querySelectorAll('[data-lab]').forEach(b=>b.addEventListener('click',()=>{openLab(sim,b.dataset.lab);window.scrollTo(0,0);}));}
function openLab(sim,id){const lab=vlLabs(sim).find(l=>l.id===id);if(!lab){vlPicker(sim);return;}
  if(sim.vlab)vlClose(sim);
  store.set(vlCurKey(sim),id);
  let data=null;try{data=JSON.parse(store.get(vlKey(sim,lab))||'null');}catch(e){data=null;}
  if(!data||typeof data!=='object'||!data.f||typeof data.f!=='object')data=vlFresh();
  const u=sim.ui;sim.vlPick=false;u.sec.classList.remove('vl-picking');
  sim.vlab=makeVlab(sim,lab,data);
  if(lab.level&&(lab.level in LV)&&lab.level!==level&&setLevelFn)setLevelFn(lab.level);
  vlCtrlsIn(sim);u.vstep.hidden=false;u.nb.hidden=false;if(u.resetBtn)u.resetBtn.textContent='Reset bench';
  vlBench(sim);vlRender(sim);
  vlGo(sim,Math.min(data.step||0,Math.max(0,(lab.steps||[]).length-1)));}
function vlBench(sim){const V=sim.vlab;vlDefaults(sim);if(V.lab.setup)vlSafe(()=>V.lab.setup(sim));setRunning(sim,true);}
/* the transport's Reset (labelled "Reset bench" in a lab): the sim has just been reset; put the bench scene back */
function vlBenchReset(sim){const V=sim.vlab;if(V.lab.setup)vlSafe(()=>V.lab.setup(sim));const s=(V.lab.steps||[])[V.data.step||0];if(s&&s.setup)vlSafe(()=>s.setup(sim));vlSave(sim);}
function vlResetLab(sim){const V=sim.vlab;if(!V)return;const lab=V.lab;clearTimeout(V._t);store.del(vlKey(sim,lab));if(lab.teardown)vlSafe(()=>lab.teardown(sim));
  sim.vlab=makeVlab(sim,lab,vlFresh());vlBench(sim);vlRender(sim);vlGo(sim,0);vlToast(sim,'Lab reset. You have a fresh notebook.');window.scrollTo(0,0);}
function vlabVis(sim){const V=sim.vlab,d=sim.def,u=sim.ui;if(!V)return;const s=(V.lab.steps||[])[V.data.step||0]||{};const list=s.controls||V.lab.controls||[];let any=false;
  (d.controls||[]).forEach(c=>{const w=u.ctlW[c.id];if(!w)return;const on=atLeast(c.lvl)&&list.includes(c.id);w.hidden=!on;if(on)any=true;});
  (d.actions||[]).forEach(a=>{const b=a.id&&u.actB[a.id];if(!b)return;const on=atLeast(a.lvl)&&list.includes(a.id);b.hidden=!on;if(on)any=true;});
  u.ctrls.hidden=!any;}
function vlGo(sim,i){const V=sim.vlab;if(!V)return;const st=V.lab.steps||[];if(!st.length){sim.ui.vstep.hidden=true;vlabVis(sim);return;}
  i=clamp(i|0,0,st.length-1);V.data.step=i;V.data.max=Math.max(V.data.max||0,i);const s=st[i];if(s.setup)vlSafe(()=>s.setup(sim));
  vlStepRender(sim);vlabVis(sim);vlProcMark(sim);vlRecheck(sim);vlSave(sim);updateReadouts(sim);}
/* re-run every check: the bench may have changed since an entry was made */
function vlRecheck(sim){const V=sim.vlab;if(!V)return;Object.keys(V.data.f).forEach(k=>{if(V.raw(k).trim()!==''||V.notes[k])vlCheck(sim,k);});}
function vlStepRender(sim){const V=sim.vlab,st=V.lab.steps,i=V.data.step||0,s=st[i],b=sim.ui.vstep,last=i===st.length-1;
  b.innerHTML=`<div class="tb-h"><span class="tb-n">Step ${i+1} of ${st.length}</span>${s.title?`<b class="tb-t">${lvText(s.title)}</b>`:''}</div><div class="vs-x">${lvText(s.text)||''}</div><p class="vs-hint" hidden></p>
  <div class="row"><button type="button" class="btn" data-vs="back"${i?'':' disabled'}>Back</button><button type="button" class="btn primary" data-vs="next">${last?'Go to your data':'Next'}</button><button type="button" class="btn" data-vs="all">All steps</button></div>`;
  b.querySelector('[data-vs=back]').onclick=()=>vlGo(sim,i-1);
  b.querySelector('[data-vs=next]').onclick=()=>{if(last)vlScroll(sim,'data');else vlGo(sim,i+1);};
  b.querySelector('[data-vs=all]').onclick=()=>vlScroll(sim,'proc');
  vlTick(sim);}
function vlScroll(sim,k){const e=sim.ui.nb.querySelector('[data-sec="'+k+'"]');if(e&&e.scrollIntoView)e.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'});}
function vlTick(sim){const V=sim.vlab;if(!V||sim.mode!=='vlab')return;const b=sim.ui.vstep,s=(V.lab.steps||[])[V.data.step||0];
  if(s&&!b.hidden){const ok=!s.done||!!vlSafe(()=>s.done(sim),true);const nx=b.querySelector('[data-vs=next]');if(nx&&nx.disabled===ok)nx.disabled=!ok;
    const h=b.querySelector('.vs-hint');if(h){const t=ok?'':(typeof s.doneHint==='function'?(vlSafe(()=>s.doneHint(sim),'')||''):(s.doneHint||''));if(h._t!==t){h._t=t;h.innerHTML=t;h.hidden=!t;}}}
  const now=performance.now();if(!V._lt||now-V._lt>1000){V._lt=now;vlSave(sim);}}
function vlProcMark(sim){const V=sim.vlab;if(!V)return;sim.ui.nb.querySelectorAll('.vl-proc li').forEach(li=>{const i=+li.dataset.i,ok=i<=(V.data.max||0);li.classList.toggle('cur',i===(V.data.step||0));li.classList.toggle('reach',ok);
  li.tabIndex=ok?0:-1;if(i===(V.data.step||0))li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');});}
function vlToast(sim,m){const t=sim.ui.nb.querySelector('.vl-toast');if(!t)return;t.textContent=m;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>{t.hidden=true;},3200);}
/* the notebook */
function vlRender(sim){const V=sim.vlab,L=V.lab,u=sim.ui,sid=sim.def.id,labs=vlLabs(sim);
  const fid=k=>sid+'-vl-'+k.replace(/[^A-Za-z0-9]+/g,'-'),val=k=>esc(V.raw(k));
  const note=k=>`<p class="vl-note" data-n="${k}" id="${fid(k)}-n" hidden></p>`;
  const line=(k,label,ph)=>`<label class="vl-f" for="${fid(k)}"><span class="vl-l">${label}</span><input class="vl-in" type="text" id="${fid(k)}" data-k="${k}" value="${val(k)}"${ph?` placeholder="${esc(ph)}"`:''} autocomplete="off"></label>`;
  const area=(k,label,rows,aria)=>`<label class="vl-f" for="${fid(k)}">${label?`<span class="vl-l">${label}</span>`:''}<textarea class="vl-in vl-ta" id="${fid(k)}" data-k="${k}" rows="${rows||3}"${aria?` aria-label="${esc(aria)}"`:''}>${val(k)}</textarea></label>`;
  const S=(k,t,b)=>`<section class="vl-sec" data-sec="${k}"><h4 class="vl-h">${t}</h4>${b}</section>`;
  const cell=(tb,c,r)=>{const k='c:'+tb.id+':'+c.id+':'+r,fx=vlFixed(tb),aria=`${stripTags(tb.title||'')}: ${stripTags(c.label)}${fx?', '+stripTags(fx.label)+' '+stripTags(vlRowLabel(fx,r)):''}`;
    if(c.input==='select'){const v=V.raw(k);return `<select class="vl-in vl-cell" data-k="${k}" id="${fid(k)}" aria-label="${esc(aria)}"><option value="">Choose</option>${(c.options||[]).map(o=>{const ov=typeof o==='object'?o.v:o,ol=typeof o==='object'?o.l:o;return `<option value="${esc(ov)}"${String(ov)===v?' selected':''}>${esc(ol)}</option>`;}).join('')}</select>`;}
    if(c.input==='text')return `<input class="vl-in vl-cell vl-wide" type="text" data-k="${k}" id="${fid(k)}" value="${val(k)}" aria-label="${esc(aria)}" autocomplete="off">`;
    return `<input class="vl-in vl-cell vl-num" type="text" inputmode="decimal" data-k="${k}" id="${fid(k)}" value="${val(k)}" aria-label="${esc(aria)}" autocomplete="off">`;};
  const table=tb=>{const rows=vlRows(tb);return `<div class="vl-tb" data-t="${tb.id}">${tb.title?`<p class="vl-cap">${tb.title}</p>`:''}<div class="tbl-wrap"><table class="vl-table"><thead><tr>${tb.cols.map(c=>`<th scope="col">${c.label}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((rv,r)=>`<tr>${tb.cols.map(c=>c.rows?`<th scope="row">${esc(vlRowLabel(c,r))}</th>`:`<td>${cell(tb,c,r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><ul class="vl-notes" data-nt="${tb.id}" hidden></ul><p class="vl-an"><button type="button" class="btn" data-an="${tb.id}">Analyze this table in a spreadsheet</button></p></div>`;};
  let h=`<header class="vl-head"><p class="eyebrow">Virtual lab${L.course?' · '+esc(L.course):''}</p><h3 class="vl-title">${L.title}</h3>
    <p class="vl-src">${L.teachers?'Teachers: '+esc(L.teachers):''}${L.source?(L.teachers?' · ':'')+'Handout: '+(L.source.href?`<a href="${esc(L.source.href)}" target="_blank" rel="noopener">${esc(L.source.label||'on Canvas')}</a>`:esc(L.source.label||'')):''}</p>
    <div class="vl-who">${line('name','Name')}${line('period','Class period')}${line('date','Date')}</div>
    <div class="vl-tools row">${labs.length>1?'<button type="button" class="btn" data-vl="pick">Choose another lab</button>':''}<span class="vl-reset"><button type="button" class="btn" data-vl="reset">Reset lab</button></span><span class="vl-saved" aria-live="polite"></span></div></header>`;
  if(L.purpose)h+=S('purpose','Purpose',`<div class="vl-txt">${L.purpose}</div>`);
  if(L.background)h+=S('background','Background',`<div class="vl-txt">${L.background}</div>`);
  if(L.materials&&L.materials.length)h+=S('materials','Materials',`<ul class="vl-mat">${L.materials.map(m=>`<li>${m}</li>`).join('')}</ul>`);
  if(L.hypothesis)h+=S('hypothesis','Hypothesis',`<div class="vl-prompt">${L.hypothesis.prompt||''}</div>${area('hyp','',3,'Your hypothesis')}`);
  if(L.steps&&L.steps.length)h+=S('proc','Procedure',`<p class="vl-help">The step you are on is marked. Tap any step you have reached to go back to it.</p><ol class="vl-proc">${L.steps.map((s,i)=>`<li data-i="${i}"><div class="vl-pt">${lvText(s.text)||''}</div></li>`).join('')}</ol>`);
  const obs=L.observations||[];
  if((L.tables&&L.tables.length)||obs.length)h+=S('data','Data',(L.tables||[]).map(table).join('')+(obs.length?`<p class="vl-cap">Observations</p><div class="vl-obs">${obs.map(o=>`<div class="vl-ob">${area('o:'+o.id,o.label,2)}${note('o:'+o.id)}</div>`).join('')}</div>`:''));
  {const GS=vlGs(L);if(GS.length)h+=S('graph',GS.length>1?'Graphs':'Graph',GS.map((G,gi)=>`<div class="vl-graph"><canvas class="vl-cv" data-gi="${gi}" role="img" aria-label="${esc(stripTags(G.title||'Graph'))}"></canvas>${gi===GS.length-1?`<p class="vl-help">The graph${GS.length>1?'s draw':' draws'} from the numbers you type in your tables${GS.some(G=>(G.series||[]).length>1)?(GS.every(G=>G.type==='bar')?'. The key shows which bar is which':'. The key shows which line or bar is which'):''}.</p>`:''}</div>`).join(''));}
  if(L.calcs&&L.calcs.length)h+=S('calcs','Calculations',`<div class="vl-calc">${L.calcs.map(c=>{const k='k:'+c.id;return `<div class="vl-ck"><label class="vl-f" for="${fid(k)}"><span class="vl-l">${c.label}</span>${c.input==='text'?`<textarea class="vl-in vl-ta" id="${fid(k)}" data-k="${k}" rows="2">${val(k)}</textarea>`:`<span class="vl-cin"><input class="vl-in vl-num" type="text" inputmode="decimal" id="${fid(k)}" data-k="${k}" value="${val(k)}" autocomplete="off">${c.unit?`<span class="vl-u">${c.unit}</span>`:''}</span>`}</label>${note(k)}</div>`;}).join('')}</div>`);
  if(L.questions&&L.questions.length)h+=S('questions','Questions',L.questions.map((q,i)=>`<div class="vl-q"><div class="vl-qh"><span class="vl-qn">${esc(q.n!==undefined?q.n:i+1)}</span><div class="vl-qt">${q.q}</div></div>${q.fields?`<div class="vl-qf">${q.fields.map(f=>line('q:'+q.id+':'+f.id,f.label)).join('')}</div>`:area('q:'+q.id,'',4,'Your answer to question '+(q.n!==undefined?q.n:i+1))}</div>`).join(''));
  if(L.conclusion){const C=L.conclusion;h+=S('conclusion','Conclusion',`<div class="vl-prompt">${C.prompt||''}</div>`+(C.cer?`<div class="vl-cer">${area('cer:claim','Claim <small>One sentence that answers the question.</small>',2)}${area('cer:evidence','Evidence <small>Your own data that supports the claim.</small>',3)}${area('cer:reasoning','Reasoning <small>'+(C.reasonHint||'The science that explains why the evidence supports the claim.')+'</small>',4)}</div>`:area('concl','',5,'Your conclusion')));}
  h+=S('export','Turn it in',`<p class="vl-help">Build a clean report of everything above, then upload it to the Canvas assignment. For a PDF, choose <b>Save as PDF</b> as the printer.</p><div class="row vl-exp"><button type="button" class="btn primary" data-vl="pdf">Save as PDF</button><button type="button" class="btn" data-vl="doc">Download Word file</button><button type="button" class="btn" data-vl="txt">Copy for Canvas</button><span class="toast vl-toast" hidden></span></div><div class="vl-fallback"></div>`);
  u.nb.innerHTML=h;vlBind(sim);V.notes={};
  vlRecheck(sim);vlProcMark(sim);requestAnimationFrame(()=>vlGraph(sim));}
function vlBind(sim){const nb=sim.ui.nb;if(nb._bound)return;nb._bound=true;
  const put=e=>{const t=e.target,k=t&&t.dataset&&t.dataset.k,V=sim.vlab;if(!k||!V)return;V.data.f[k]=t.value;vlSaveSoon(sim);if(k.indexOf('c:')===0)vlGraph(sim);if(V.notes[k]&&!t.value.trim())vlSetNote(sim,k,null);};
  nb.addEventListener('input',put);
  nb.addEventListener('change',e=>{put(e);const k=e.target.dataset&&e.target.dataset.k;if(k&&sim.vlab&&e.target.tagName==='SELECT')vlCheck(sim,k);});
  nb.addEventListener('focusout',e=>{const k=e.target.dataset&&e.target.dataset.k;if(k&&sim.vlab)vlCheck(sim,k);});
  nb.addEventListener('click',e=>{const V=sim.vlab;if(!V)return;const b=e.target.closest('[data-vl]');
    if(b){const a=b.dataset.vl,box=nb.querySelector('.vl-reset');
      if(a==='pick'){vlPicker(sim);window.scrollTo(0,0);}
      else if(a==='reset'){box.innerHTML='<span class="vl-confirm" role="alert">Erase everything you typed in this lab and start over? <button type="button" class="btn primary" data-vl="reset-yes">Erase and start over</button> <button type="button" class="btn" data-vl="reset-no">Keep my work</button></span>';box.querySelector('[data-vl=reset-no]').focus();}
      else if(a==='reset-no'){box.innerHTML='<button type="button" class="btn" data-vl="reset">Reset lab</button>';box.querySelector('button').focus();}
      else if(a==='reset-yes')vlResetLab(sim);
      else if(a==='pdf')vlExportPdf(sim);else if(a==='doc')vlExportDoc(sim);else if(a==='txt')vlExportTxt(sim);
      return;}
    const li=e.target.closest('.vl-proc li.reach');if(li){vlGo(sim,+li.dataset.i);const st=sim.ui.stage;if(st&&st.scrollIntoView)st.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'});}});
  nb.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const li=e.target.closest&&e.target.closest('.vl-proc li.reach');if(li&&e.target===li){e.preventDefault();li.click();}});}
function vlCheck(sim,k){const V=sim.vlab;if(!V)return;const L=V.lab,v=V.raw(k).trim(),p=k.split(':');let msg=null;const NUM='Enter a number, using digits and a decimal point.';
  if(v!==''){
    if(p[0]==='c'){const tb=(L.tables||[]).find(t=>t.id===p[1]),c=tb&&tb.cols.find(x=>x.id===p[2]);if(c&&!c.rows){const rv=vlRows(tb)[+p[3]];
      if(c.input==='text'||c.input==='select'){if(c.check)msg=vlSafe(()=>c.check(sim,rv,v),null);}
      else{const n=vlNum(v);if(!Number.isFinite(n))msg=NUM;else if(c.check)msg=vlSafe(()=>c.check(sim,rv,n),null);}}}
    else if(p[0]==='k'){const c=(L.calcs||[]).find(x=>x.id===p[1]);if(c){if(c.input==='text'){if(c.check)msg=vlSafe(()=>c.check(sim,v,V),null);}
      else{const n=vlNum(v);if(!Number.isFinite(n))msg=NUM;else if(c.check)msg=vlSafe(()=>c.check(sim,n,V),null);}}}
    else if(p[0]==='o'){const o=(L.observations||[]).find(x=>x.id===p[1]);if(o&&o.check)msg=vlSafe(()=>o.check(sim,v,V),null);}}
  vlSetNote(sim,k,msg||null);}
function vlSetNote(sim,k,msg){const V=sim.vlab,nb=sim.ui.nb;if(!V)return;if(msg)V.notes[k]=String(msg);else delete V.notes[k];
  const inp=nb.querySelector('[data-k="'+k+'"]');if(inp){inp.classList.toggle('vl-warn',!!msg);if(msg)inp.setAttribute('aria-invalid','true');else inp.removeAttribute('aria-invalid');}
  if(k.indexOf('c:')===0){const t=k.split(':')[1],ul=nb.querySelector('[data-nt="'+t+'"]'),tb=(V.lab.tables||[]).find(x=>x.id===t);if(!ul||!tb)return;const fx=vlFixed(tb),multi=tb.cols.filter(c=>!c.rows).length>1;
    const items=Object.keys(V.notes).filter(x=>x.indexOf('c:'+t+':')===0).sort((a,b)=>(+a.split(':')[3])-(+b.split(':')[3]));
    ul.innerHTML=items.map(x=>{const q=x.split(':'),r=+q[3],c=tb.cols.find(cc=>cc.id===q[2]);return `<li><b>${fx?esc(vlWhere(fx,r)):'Row '+(r+1)}${multi&&c?', '+esc(stripTags(c.label)):''}:</b> ${esc(V.notes[x])}</li>`;}).join('');ul.hidden=!items.length;}
  else{const n=nb.querySelector('[data-n="'+k+'"]');if(n){n.textContent=msg||'';n.hidden=!msg;}if(inp){if(msg)inp.setAttribute('aria-describedby',n?n.id:'');else inp.removeAttribute('aria-describedby');}}}
/* the graph, drawn from the student's own entries */
const VL_MARK=['circle','square','triangle','diamond'];
function vlMarker(ctx,shape,x,y,r){ctx.beginPath();if(shape==='square')ctx.rect(x-r,y-r,2*r,2*r);else if(shape==='triangle'){ctx.moveTo(x,y-r*1.25);ctx.lineTo(x+r*1.15,y+r*.85);ctx.lineTo(x-r*1.15,y+r*.85);ctx.closePath();}
  else if(shape==='diamond'){ctx.moveTo(x,y-r*1.3);ctx.lineTo(x+r*1.1,y);ctx.lineTo(x,y+r*1.3);ctx.lineTo(x-r*1.1,y);ctx.closePath();}else ctx.arc(x,y,r,0,6.2832);ctx.fill();}
const vlGs=L=>L.graphs&&L.graphs.length?L.graphs:(L.graph?[L.graph]:[]);
function vlSeries(V,G){G=G||vlGs(V.lab)[0];return (G.series||[]).map((s,i)=>{const tb=(V.lab.tables||[]).find(t=>t.id===s.table);if(!tb)return null;const xc=tb.cols.find(c=>c.id===s.x);
  const pts=vlRows(tb).map((rv,r)=>({x:xc&&xc.rows?vlNum(xc.rows[r]):V.val(s.table,s.x,r),y:V.val(s.table,s.y,r),cat:xc&&xc.rows?stripTags(vlRowLabel(xc,r)):(V.raw('c:'+s.table+':'+s.x+':'+r)||String(r+1))}));
  return {label:s.label||'',pts,color:serColor(i),shape:VL_MARK[i%VL_MARK.length]};}).filter(Boolean);}
function vlLegend(ctx,S,x0,y,maxX){ctx.font='13px '+FONT;let x=x0;S.forEach(s=>{const w=ctx.measureText(s.label).width+52;if(x>x0&&x+w>maxX){x=x0;y+=20;}
  ctx.strokeStyle=s.color;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+24,y);ctx.stroke();ctx.fillStyle=s.color;vlMarker(ctx,s.shape,x+12,y,4.5);txt(ctx,s.label,x+30,y,{s:13,c:PAL['muted'],b:'middle'});x+=w;});return y;}
const vlFmt=v=>String(Math.round(v*100)/100);
function vlPlot(ctx,W,H,V,G){G=G||vlGs(V.lab)[0];const S=vlSeries(V,G),bar=G.type==='bar';
  txt(ctx,stripTags(G.title||''),W/2,20,{s:15,w:700,a:'center'});
  let top=34;if(S.length>1)top=vlLegend(ctx,S,66,44,W-16)+14;
  const box={L:66,T:top,W:W-66-18,H:H-top-46,cw:W,ch:H};
  const ys=[].concat(...S.map(s=>s.pts.map(p=>p.y))).filter(Number.isFinite);let has=false;
  if(bar){const cats=S.length?S[0].pts.map(p=>p.cat):[];has=ys.length>0;
    const ymin=G.ymin!==undefined?G.ymin:Math.min(0,...ys),ymax=(G.ymax!==undefined?Math.max(G.ymax,...ys):Math.max(1,...ys))*1.12;
    const ax=axes(ctx,box,{xmin:0,xmax:Math.max(1,cats.length),ymin,ymax,xl:G.xl,yl:G.yl,xcats:cats});const n=S.length||1,gw=.7,bw=gw/n;
    const lab=[];S.forEach((s,si)=>s.pts.forEach((p,i)=>{if(!Number.isFinite(p.y))return;const x0=ax.X(i+.5-gw/2+si*bw),x1=ax.X(i+.5-gw/2+(si+1)*bw),y0=ax.Y(Math.max(ymin,0)),y1=ax.Y(clamp(p.y,ymin,ymax));
      ctx.fillStyle=s.color;ctx.fillRect(x0+1,Math.min(y0,y1),Math.max(1,x1-x0-2),Math.abs(y0-y1));
      const t=vlFmt(p.y),fs=x1-x0<26?11:12;ctx.font='600 '+fs+'px '+FONT;const tw=ctx.measureText(t).width,cx=(x0+x1)/2;let ly=Math.min(y0,y1)-6;
      for(let k=0;k<6;k++){const hit=lab.find(r=>Math.abs(r.x-cx)<(r.w+tw)/2+2&&Math.abs(r.y-ly)<fs+2);if(!hit)break;ly=hit.y-fs-2;}
      lab.push({x:cx,y:ly,w:tw});txt(ctx,t,cx,ly,{s:fs,w:600,c:PAL['fg'],a:'center'});}));}
  else{const xs=[].concat(...S.map(s=>s.pts.map(p=>p.x))).filter(Number.isFinite);const ok=S.map(s=>s.pts.filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));has=ok.some(a=>a.length);
    const xmin=G.xmin!==undefined?G.xmin:(xs.length?Math.min(...xs):0),xmax=G.xmax!==undefined?G.xmax:(xs.length?Math.max(...xs):1);
    let ymin=0,ymax=1;const fy=ok.length?[].concat(...ok).map(p=>p.y):[];if(fy.length){const lo=Math.min(...fy),hi=Math.max(...fy),pad=Math.max((hi-lo)*.12,.3);ymin=Math.floor((lo-pad)*2)/2;ymax=Math.ceil((hi+pad)*2)/2;}
    if(G.ymin!==undefined)ymin=G.ymin;if(G.ymax!==undefined)ymax=Math.max(G.ymax,fy.length?Math.max(...fy):G.ymax);
    const ax=axes(ctx,box,{xmin,xmax,ymin,ymax,xl:G.xl,yl:G.yl});ctx.save();ctx.beginPath();ctx.rect(box.L-6,box.T-6,box.W+12,box.H+12);ctx.clip();
    S.forEach(s=>{ctx.strokeStyle=s.color;ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.beginPath();let pen=false;
      s.pts.forEach(p=>{if(Number.isFinite(p.x)&&Number.isFinite(p.y)){const X=ax.X(p.x),Y=ax.Y(p.y);pen?ctx.lineTo(X,Y):ctx.moveTo(X,Y);pen=true;}else pen=false;});ctx.stroke();
      ctx.fillStyle=s.color;s.pts.forEach(p=>{if(Number.isFinite(p.x)&&Number.isFinite(p.y))vlMarker(ctx,s.shape,ax.X(p.x),ax.Y(p.y),4.8);});});ctx.restore();}
  if(!has)txt(ctx,'Your graph draws here as you type your data.',box.L+box.W/2,box.T+box.H/2,{s:14,c:PAL['muted'],a:'center',b:'middle'});}
function vlGraph(sim){const V=sim.vlab;if(!V)return;const GS=vlGs(V.lab);if(!GS.length)return;sim.ui.nb.querySelectorAll('.vl-cv').forEach(cv=>{const G=GS[+cv.dataset.gi||0];if(!G)return;const W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
  const dpr=fit(cv,W,H),ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);vlPlot(ctx,W,H,V,G);});}
function vlLight(fn){const de=document.documentElement,prev=de.getAttribute('data-theme');de.setAttribute('data-theme','light');readPal();try{fn();}finally{if(prev===null)de.removeAttribute('data-theme');else de.setAttribute('data-theme',prev);readPal();}}
function vlPngs(V){return vlGs(V.lab).map(G=>{const W=700,H=380,cv=document.createElement('canvas');cv.width=W*2;cv.height=H*2;const ctx=cv.getContext('2d');let url='';
  vlLight(()=>{ctx.setTransform(2,0,0,2,0,0);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);vlPlot(ctx,W,H,V,G);try{url=cv.toDataURL('image/png');}catch(e){url='';}});return url;});}
function vlPng(V){const a=vlPngs(V);return a.length?(a.length>1?a:a[0]):'';}
/* the report: the same content as a printable page, a Word file and plain text */
function vlCellText(c,v){if(c.input==='select'&&v!==''){const o=(c.options||[]).find(o=>String(typeof o==='object'?o.v:o)===v);if(o)return typeof o==='object'?String(o.l):String(o);}return v;}
const vlUnP=s=>String(s||'').replace(/^\s*<p>/i,'').replace(/<\/p>\s*$/i,'');
function vlReportHTML(sim,img,word){const V=sim.vlab,L=V.lab,GS=vlGs(L),G=GS[0];const IM=Array.isArray(img)?img:[img];const A=k=>{const v=V.raw(k).trim();return v?esc(v).replace(/\n/g,'<br>'):'<span class="none">(blank)</span>';};
  const S=(t,b)=>`<section><h2>${t}</h2>${b}</section>`;let h='';
  h+=`<header><p class="kicker">${esc(LAB_NAME)} · Virtual lab${L.course?' · '+esc(L.course):''}</p><h1>${L.title}</h1>
    <table class="who"><tr><td><b>Name:</b> ${A('name')}</td><td><b>Class period:</b> ${A('period')}</td><td><b>Date:</b> ${A('date')}</td></tr></table>
    <p class="src">${L.source?'Handout: '+esc(L.source.label||''):''}${L.teachers?(L.source?' · ':'')+'Teachers: '+esc(L.teachers):''}${L.source&&L.source.href?`<br><a href="${esc(L.source.href)}">${esc(L.source.href)}</a>`:''}</p></header>`;
  if(L.purpose)h+=S('Purpose',L.purpose);
  if(L.background)h+=S('Background',L.background);
  if(L.materials&&L.materials.length)h+=S('Materials','<ul>'+L.materials.map(m=>'<li>'+m+'</li>').join('')+'</ul>');
  if(L.hypothesis)h+=S('Hypothesis',`<div class="prompt">${L.hypothesis.prompt||''}</div><p class="ans">${A('hyp')}</p>`);
  if(L.steps&&L.steps.length)h+=S('Procedure','<ol class="proc">'+L.steps.map(s=>'<li>'+vlUnP(lvText(s.text))+'</li>').join('')+'</ol>');
  const obs=L.observations||[];
  if((L.tables&&L.tables.length)||obs.length){let b='';(L.tables||[]).forEach(tb=>{const rows=vlRows(tb);b+=`${tb.title?`<h3>${tb.title}</h3>`:''}<table class="data"><thead><tr>${tb.cols.map(c=>`<th>${c.label}</th>`).join('')}</tr></thead><tbody>${rows.map((rv,r)=>`<tr>${tb.cols.map(c=>c.rows?`<th>${esc(vlRowLabel(c,r))}</th>`:`<td>${esc(vlCellText(c,V.raw('c:'+tb.id+':'+c.id+':'+r).trim()))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;});
    if(obs.length)b+=`<h3>Observations</h3><table class="data kv"><tbody>${obs.map(o=>`<tr><th>${o.label}</th><td>${A('o:'+o.id)}</td></tr>`).join('')}</tbody></table>`;h+=S('Data',b);}
  if(G)h+=S(GS.length>1?'Graphs':'Graph',GS.map((g,gi)=>IM[gi]?`<p class="fig"><img src="${IM[gi]}" width="620" height="337" alt="${esc(stripTags(g.title||'Graph'))}"></p>`:'<p class="none">(The graph could not be drawn in this browser.)</p>').join(''));
  if(L.calcs&&L.calcs.length)h+=S('Calculations',`<table class="data kv"><tbody>${L.calcs.map(c=>{const v=V.raw('k:'+c.id).trim();return `<tr><th>${c.label}</th><td>${v?esc(v).replace(/\n/g,'<br>')+(c.unit&&c.input!=='text'?' '+c.unit:''):'<span class="none">(blank)</span>'}</td></tr>`;}).join('')}</tbody></table>`);
  if(L.questions&&L.questions.length)h+=S('Questions',L.questions.map((q,i)=>`<div class="q"><div class="qq"><b>${esc(q.n!==undefined?q.n:i+1)}.</b> ${vlUnP(q.q)}</div>${q.fields?`<table class="data kv"><tbody>${q.fields.map(f=>`<tr><th>${f.label}</th><td>${A('q:'+q.id+':'+f.id)}</td></tr>`).join('')}</tbody></table>`:`<p class="ans">${A('q:'+q.id)}</p>`}</div>`).join(''));
  if(L.conclusion){const C=L.conclusion;h+=S('Conclusion',`<div class="prompt">${C.prompt||''}</div>`+(C.cer?`<p><b>Claim:</b></p><p class="ans">${A('cer:claim')}</p><p><b>Evidence:</b></p><p class="ans">${A('cer:evidence')}</p><p><b>Reasoning:</b></p><p class="ans">${A('cer:reasoning')}</p>`:`<p class="ans">${A('concl')}</p>`));}
  let when='';try{when=new Date().toLocaleString();}catch(e){}
  h+=`<p class="foot">Completed in ${esc(LAB_NAME)}, a Regis Jesuit virtual lab. Report made ${esc(when)}. The data were read from the virtual bench by the student.</p>`;
  const css=`body{font:15px/1.5 "Segoe UI",Calibri,Arial,sans-serif;color:#111;background:#fff;max-width:780px;margin:24px auto;padding:0 20px}
h1{font-size:22px;line-height:1.25;margin:4px 0 10px}h2{font-size:15px;color:#a8102a;text-transform:uppercase;letter-spacing:.06em;border-bottom:2px solid #C11430;padding-bottom:3px;margin:22px 0 8px}h3{font-size:15px;margin:14px 0 6px}
p{margin:0 0 8px}.kicker{color:#a8102a;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;margin:0}
table{border-collapse:collapse}.who td{padding:2px 22px 2px 0}.src{color:#444;font-size:13px}.src a{color:#a8102a;word-break:break-all}
table.data{width:auto;min-width:55%;margin:4px 0 12px}table.kv{width:100%}.data th,.data td{border:1px solid #888;padding:4px 8px;text-align:left;vertical-align:top}.data thead th{background:#ececec}.data tbody th{background:#f6f6f6;font-weight:600}.kv th{width:42%}
.prompt{color:#333;font-style:italic;margin:0 0 6px}.prompt p{margin:0}.ans{border-left:3px solid #bbb;padding:2px 10px;margin:4px 0 12px}.none{color:#888;font-style:italic}
.qq{margin:10px 0 4px}.qq p{display:inline;margin:0}.proc li{margin-bottom:4px}.proc p{margin:0 0 4px}.fig img{max-width:100%;height:auto;border:1px solid #ccc}
.foot{margin-top:28px;color:#666;font-size:12px;border-top:1px solid #ccc;padding-top:6px}
.bar{position:sticky;top:0;background:#2a2a2a;color:#fff;margin:-24px -20px 16px;padding:10px 20px;display:flex;gap:12px;align-items:center;justify-content:space-between;border-bottom:4px solid #C11430}
.bar button{font:600 14px "Segoe UI",Arial,sans-serif;background:#C11430;color:#fff;border:0;border-radius:6px;padding:7px 14px;cursor:pointer}
h2,h3{break-after:avoid;page-break-after:avoid}table,.fig,.q{break-inside:avoid;page-break-inside:avoid}
@media print{.bar{display:none}body{margin:0 auto}}@page{margin:16mm}`;
  const title=esc(stripTags(L.title)+(V.raw('name').trim()?' · '+V.raw('name').trim():''));
  if(word)return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${title}</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]--><style>${css}</style></head><body>${h}</body></html>`;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><style>${css}</style></head><body><div class="bar"><b>Your lab report</b><button type="button" onclick="window.print()">Print or save as PDF</button></div>${h}</body></html>`;}
function vlHtmlText(s){s=String(s||'').replace(/<br\s*\/?>/gi,'\n').replace(/<li[^>]*>/gi,'\n- ').replace(/<\/(p|div|h\d|li|tr|ul|ol)>/gi,'\n').replace(/<[^>]+>/g,'');
  const t=document.createElement('textarea');t.innerHTML=s;return t.value.replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();}
function vlTextTable(head,rows){const all=[head,...rows],w=head.map((_,i)=>Math.max(...all.map(r=>String(r[i]||'').length)));return all.map((r,j)=>r.map((c,i)=>String(c||'').padEnd(w[i])).join(' | ').trimEnd()+(j===0?'\n'+w.map(x=>'-'.repeat(x)).join('-+-'):'')).join('\n');}
function vlReportText(sim){const V=sim.vlab,L=V.lab,R=k=>V.raw(k).trim()||'(blank)',out=[];const H=t=>{out.push('');out.push(t.toUpperCase());};
  out.push(stripTags(L.title));out.push(LAB_NAME+' virtual lab'+(L.course?' · '+L.course:''));out.push('Name: '+R('name')+'    Class period: '+R('period')+'    Date: '+R('date'));
  if(L.source||L.teachers)out.push((L.source?'Handout: '+(L.source.label||'')+' ':'')+(L.teachers?'· Teachers: '+L.teachers:'')+(L.source&&L.source.href?'\n'+L.source.href:''));
  if(L.purpose){H('Purpose');out.push(vlHtmlText(L.purpose));}
  if(L.background){H('Background');out.push(vlHtmlText(L.background));}
  if(L.materials&&L.materials.length){H('Materials');L.materials.forEach(m=>out.push('- '+vlHtmlText(m)));}
  if(L.hypothesis){H('Hypothesis');out.push(vlHtmlText(L.hypothesis.prompt));out.push(R('hyp'));}
  if(L.steps&&L.steps.length){H('Procedure');L.steps.forEach((s,i)=>out.push((i+1)+'. '+vlHtmlText(lvText(s.text)).replace(/\n+/g,' ')));}
  if((L.tables&&L.tables.length)||(L.observations||[]).length){H('Data');(L.tables||[]).forEach(tb=>{out.push('');if(tb.title)out.push(vlHtmlText(tb.title));
      out.push(vlTextTable(tb.cols.map(c=>vlHtmlText(c.label)),vlRows(tb).map((rv,r)=>tb.cols.map(c=>c.rows?String(vlRowLabel(c,r)):vlCellText(c,V.raw('c:'+tb.id+':'+c.id+':'+r).trim())))));});
    if((L.observations||[]).length){out.push('');out.push('Observations');L.observations.forEach(o=>out.push('- '+vlHtmlText(o.label)+': '+R('o:'+o.id)));}}
  {const GS=vlGs(L);if(GS.length){H(GS.length>1?'Graphs':'Graph');GS.forEach(G=>out.push(vlHtmlText(G.title)+' (see the PDF or Word report for the graph).'));}}
  if(L.calcs&&L.calcs.length){H('Calculations');L.calcs.forEach(c=>out.push('- '+vlHtmlText(c.label)+': '+R('k:'+c.id)+(c.unit&&c.input!=='text'&&V.raw('k:'+c.id).trim()?' '+c.unit:'')));}
  if(L.questions&&L.questions.length){H('Questions');L.questions.forEach((q,i)=>{out.push('');out.push((q.n!==undefined?q.n:i+1)+'. '+vlHtmlText(q.q).replace(/\n+/g,' '));if(q.fields)q.fields.forEach(f=>out.push('- '+vlHtmlText(f.label)+': '+R('q:'+q.id+':'+f.id)));else out.push(R('q:'+q.id));});}
  if(L.conclusion){H('Conclusion');out.push(vlHtmlText(L.conclusion.prompt));if(L.conclusion.cer){out.push('Claim: '+R('cer:claim'));out.push('Evidence: '+R('cer:evidence'));out.push('Reasoning: '+R('cer:reasoning'));}else out.push(R('concl'));}
  return out.join('\n').replace(/\n{3,}/g,'\n\n')+'\n';}
function vlFileName(sim){const V=sim.vlab,n=V.raw('name').trim();return (stripTags(V.lab.title)+(n?' - '+n:'')).replace(/[\\/:*?"<>|]+/g,'').replace(/\s+/g,' ').trim().slice(0,100)||'Virtual lab';}
function vlExportPdf(sim){const V=sim.vlab;if(!V)return;vlSave(sim);const html=vlReportHTML(sim,vlPng(V),false);let w=null;try{w=window.open('','_blank');}catch(e){w=null;}
  if(w){try{w.document.open();w.document.write(html);w.document.close();let done=false;const go=()=>{if(done)return;done=true;try{w.focus();w.print();}catch(e){}};
      if(w.document.readyState==='complete')setTimeout(go,300);else{w.addEventListener('load',()=>setTimeout(go,150));setTimeout(go,1500);}
      vlToast(sim,'Your report opened in a new tab. Choose Save as PDF as the printer.');return;}catch(e){try{w.close();}catch(e2){}}}
  vlOverlay(sim,html);}
function vlOverlay(sim,html){let o=document.querySelector('.vl-overlay');if(o)o.remove();o=el('div',{class:'vl-overlay',role:'dialog','aria-modal':'true','aria-label':'Your lab report'});
  o.innerHTML=`<div class="vl-ov-bar"><b>Your lab report</b><span class="row"><button type="button" class="btn primary" data-ov="print">Print or save as PDF</button><button type="button" class="btn" data-ov="close">Close</button></span></div><iframe class="vl-ov-frame" title="Your lab report"></iframe><p class="vl-ov-help">If printing does not open here, close this and use Download Word file.</p>`;
  document.body.appendChild(o);const fr=o.querySelector('iframe');fr.srcdoc=html;const close=()=>{o.remove();const b=sim.ui.nb.querySelector('[data-vl=pdf]');if(b)b.focus();};
  o.querySelector('[data-ov=print]').onclick=()=>{try{fr.contentWindow.focus();fr.contentWindow.print();}catch(e){o.querySelector('.vl-ov-help').textContent='Printing is blocked here. Close this and use Download Word file instead.';}};
  o.querySelector('[data-ov=close]').onclick=close;o.addEventListener('keydown',e=>{if(e.key==='Escape')close();});o.querySelector('[data-ov=print]').focus();return o;}
/* Word opens an HTML file saved as .doc; non-ASCII characters go in as entities so any import charset reads them */
function vlWordDoc(sim,png){return vlReportHTML(sim,png,true).replace(/<table class="who"/g,'<table width="100%" class="who"').replace(/<table class="data kv/g,'<table width="100%" border="1" cellspacing="0" cellpadding="5" class="data kv').replace(/<table class="data/g,'<table border="1" cellspacing="0" cellpadding="5" class="data').replace(/[^\x00-\x7f]/gu,c=>'&#'+c.codePointAt(0)+';');}
function vlExportDoc(sim){const V=sim.vlab;if(!V)return;vlSave(sim);const doc=vlWordDoc(sim,vlPng(V));
  try{const blob=new Blob([doc],{type:'application/msword'}),url=URL.createObjectURL(blob),a=el('a',{href:url,download:vlFileName(sim)+'.doc'});a.style.display='none';document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(url);a.remove();},4000);vlToast(sim,'Word file saved to your downloads. If nothing downloaded, use Copy for Canvas.');}
  catch(e){vlToast(sim,'This page cannot download files here. Use Save as PDF or Copy as text.');}
  return doc;}
function vlExportTxt(sim){const V=sim.vlab;if(!V)return;const t=vlReportText(sim);
  const fb=()=>{const box=sim.ui.nb.querySelector('.vl-fallback');if(!box)return;const id=sim.def.id+'-vl-text';box.innerHTML=`<label class="vl-l" for="${id}">Your report, already selected: press Ctrl+C (Cmd+C on a Mac), then paste it into Canvas.</label><textarea class="vl-in vl-ta" id="${id}" rows="10" readonly></textarea>`;
    const ta=box.querySelector('textarea');ta.value=t;ta.focus();ta.select();vlToast(sim,'Selected. Press Ctrl+C to copy');};
  try{navigator.clipboard.writeText(t).then(()=>vlToast(sim,CV_OK),fb);}catch(e){fb();}return t;}
BL.openLab=openLab;BL.vlab={save:vlSave,report:sim=>sim.vlab?{html:vlReportHTML(sim,vlPng(sim.vlab),false),text:vlReportText(sim),png:vlPngs(sim.vlab)[0]||'',pngs:vlPngs(sim.vlab)}:null,overlay:sim=>sim.vlab?vlOverlay(sim,vlReportHTML(sim,vlPng(sim.vlab),false)):null,
  word:sim=>sim.vlab?vlWordDoc(sim,vlPng(sim.vlab)):null,check:vlCheck,go:vlGo,num:vlNum};

/* ---------- Reading pace (Nov 12, 2026) ----------
   A student said classmates clicked through without looking. Next, Finish and answer buttons now wait 3–5 s
   (by how much text the step has) the first time a student meets a step. While they wait, a cue says what to look at
   and the highlighted part of the model pulses, so the wait is spent watching the picture, not staring at a button.
   Steps already seen unlock at once (Back and Run it again never wait). "Skip to the full lab" and the mode bar never wait.
   Teachers presenting: open any Raider Labs page once with ?pace=off (e.g. /Raider-PhysLab/?pace=off) and the wait stays off
   in that browser on every lab site (they share rjedtech.github.io storage); ?pace=on turns it back on. */
const PACE_OFF=(()=>{const q=QS.get('pace');if(q==='off')store.set('raider-labs-pace','off');else if(q==='on')store.del('raider-labs-pace');return store.get('raider-labs-pace')==='off';})(),PACE_SEEN=new Set();
function paceMs(src){const t=((src&&src.textContent)||'').trim();const w=t?t.split(/\s+/).length:0;return Math.round(Math.min(5000,Math.max(3000,w*1000/12)));}
function unpace(b){if(!b)return;clearTimeout(b._paceT);b._paceT=0;b.classList.remove('pace-wait');b.removeAttribute('aria-disabled');if(b._paceCue){b._paceCue.remove();b._paceCue=null;}}
function pace(sim,btns,key,src,cue,before){btns=(btns&&!btns.tagName&&btns.length!==undefined?Array.from(btns):[btns]).filter(Boolean);btns.forEach(unpace);
  if(!btns.length||PACE_OFF||!sim||!sim.def)return;key=sim.def.id+'|'+key;
  if(PACE_SEEN.has(key)||btns[0].offsetParent===null)return;
  const ms=paceMs(src),until=performance.now()+ms;sim.paceUntil=until;
  const at=before||(btns[0].closest&&btns[0].closest('.row'))||btns[0];let c=null;if(cue&&at&&at.parentNode){c=el('span',{class:'pace-cue',role:'status'},`<span>${cue}</span><i style="--pace:${ms}ms"></i>`);at.parentNode.insertBefore(c,at);}
  btns.forEach((b,n)=>{b.classList.add('pace-wait');b.setAttribute('aria-disabled','true');if(n===0)b._paceCue=c;
    b._paceT=setTimeout(()=>{PACE_SEEN.add(key);unpace(b);if(sim.paceUntil===until)sim.paceUntil=0;},ms);});}
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('.pace-wait');if(!b)return;e.preventDefault();e.stopImmediatePropagation();
  const host=b.closest('.row,.choices,.vstep,.donecard,.panel')||b.parentNode,c=(host&&host.parentNode&&host.parentNode.querySelector('.pace-cue'))||b;c.classList.remove('pace-nudge');void c.offsetWidth;c.classList.add('pace-nudge');},true);
{const f=tourGo;tourGo=function(sim){f.apply(this,arguments);if(!sim.tour||!sim.tour.on||!sim.ui.tourbar)return;const b=sim.ui.tourbar,t=b.querySelector('.tb-t');
  const s=tourSteps(sim)[sim.tour.i];pace(sim,b.querySelector('[data-tour=next]'),sim.mode+':t:'+sim.tour.i+':'+(t?t.textContent:''),b.querySelector('.tb-x'),s&&s.pause&&!s.overlay?'Look at the picture':'Watch the model');};}
{const f=renderChallenge;renderChallenge=function(sim){f.apply(this,arguments);const box=sim.ui.pred,c=sim.ch;if(!box||!c)return;const q=box.querySelector('.q'),k=sim.mode+':c:'+c.idx+':'+(q?q.textContent.slice(0,60):'');
  if(c.phase==='ask'){const ch=box.querySelectorAll('.choices .choice');if(ch.length)pace(sim,ch,k+':ask',q,'Look at the model, then pick',box.querySelector('.choices'));}
  else if(c.phase==='done')pace(sim,box.querySelectorAll('[data-a=next],[data-a=finish]'),k+':done',box.querySelector('.explain')||box,'Read why');};}
{const f=renderReview;renderReview=function(sim){f.apply(this,arguments);const box=sim.ui.review;if(!box)return;const q=box.querySelector('.rv-q');if(!q)return;const k='rv:'+q.textContent.slice(0,60);
  const picks=box.querySelectorAll('[data-rv-pick]:not([disabled])');if(picks.length)pace(sim,picks,k+':ask',q,'Read the question',box.querySelector('.choices'));
  const fb=box.querySelector('.rv-fb');if(fb)pace(sim,box.querySelectorAll('[data-rv=next]'),k+':done',fb,'Read why');};}
{const f=vlGo;vlGo=function(sim){f.apply(this,arguments);const v=sim.ui&&sim.ui.vstep,V=sim.vlab;if(!v||v.hidden||!V||!V.data)return;
  pace(sim,v.querySelector('[data-vs=next]'),'vs:'+(V.lab&&V.lab.id)+':'+(V.data.step||0),v.querySelector('.vs-x')||v,'Read the step');};}
/* ---------- Border question + How exact (Nov 17, 2026) ----------
   BioLab.addBorder({toolId:{q, saw, assumes:[...], stops, church?, faith?:{items:[{who,when?,says,lvl?}], link?:{href,label}}, views:[{who,when?,says}], margin:{lead?, rows:[{what,value,range,how,enough}], note?}}})
   Shown below the stage in Full lab and at the end of Learn it. The student picks the view closest to theirs and writes one sentence; saved per browser. */
function bdKey(sim){return 'raider-border-'+sim.def.id;}
function bdLoad(sim){try{return JSON.parse(localStorage.getItem(bdKey(sim))||'{}')||{};}catch(e){return {};}}
function bdSave(sim,o){try{localStorage.setItem(bdKey(sim),JSON.stringify(o));}catch(e){}}
function bdEnsure(sim){const B=BORDER[sim.def.id],ui=sim.ui;if(!B||!ui||!ui.stage||ui.bdBox)return;
  const box=el('div',{class:'bd-box'});const sec=ui.sec,ref=sec&&sec.querySelector(':scope > details.about');if(ref)ref.before(box);else if(sec)sec.append(box);else ui.stage.parentNode.after(box);ui.bdBox=box;
  const L=x=>lvText(x),vw=(B.views||[]).filter(v=>atLeast(v.lvl)),as=(B.assumes||[]).filter(a=>typeof a==='string'||atLeast(a.lvl)).map(a=>typeof a==='string'?a:a.t),M=B.margin;
  const saved=bdLoad(sim);
  let h='';
  if(B.q){h+=`<h3 class="ln-uh">Where science meets philosophy</h3><p class="bd-q">${L(B.q)}</p><div class="bd-grid">`+
    (B.saw?`<div class="bd-cell"><p class="ln-k">What you saw</p><p>${L(B.saw)}</p></div>`:'')+
    (as.length?`<div class="bd-cell"><p class="ln-k">What science has to assume</p><ul>${as.map(a=>`<li>${L(a)}</li>`).join('')}</ul></div>`:'')+
    (B.stops?`<div class="bd-cell"><p class="ln-k">Where the science stops</p><p>${L(B.stops)}</p></div>`:'')+`</div>`+
    (B.church?`<p class="bd-church"><b>What the Church teaches:</b> ${L(B.church)}</p>`:'')+
    (B.faith?`<div class="bd-faith"><p class="ln-k">From the Catholic tradition</p>${(B.faith.items||[]).filter(f=>atLeast(f.lvl)).map(f=>`<p><b>${esc(f.who)}</b>${f.when?` <span class="bd-when">(${L(f.when)})</span>`:''}: ${L(f.says)}</p>`).join('')}${B.faith.link?`<p class="bd-flink"><a href="${esc(B.faith.link.href)}">${L(B.faith.link.label)}</a></p>`:''}</div>`:'')+
    (vw.length?`<p class="ln-k">Your call</p><p class="bd-ask">${L(B.ask||'Which answer comes closest to yours? Pick one, then write one sentence saying why.')}</p><div class="bd-views" role="radiogroup">${vw.map((v,i)=>`<button type="button" class="bd-view" role="radio" aria-checked="${saved.pick===i?'true':'false'}" data-bd-pick="${i}"><b>${esc(v.who)}</b>${v.when?` <span class="bd-when">(${L(v.when)})</span>`:''}<span class="bd-says">${L(v.says)}</span></button>`).join('')}</div>
      <label class="bd-lab" for="${sim.def.id}-bd-why">One sentence: why that one?</label><textarea id="${sim.def.id}-bd-why" class="bd-why" rows="2"></textarea>
      <div class="row"><button type="button" class="btn primary" data-bd="copy">Copy for Canvas</button><span class="bd-msg" aria-live="polite"></span></div><textarea class="bd-out" rows="4" readonly hidden aria-label="Your answer, ready to copy"></textarea><p class="bd-note">There is no answer key. Copy your answer, paste it into Canvas, and bring your sentence to class. <a href="borders.html">See every border question</a></p>`:'');}
  if(M&&M.rows&&M.rows.length){h+=`<h3 class="ln-uh">How exact does it need to be?</h3><p class="bd-lead">${L(M.lead||'Every measured number comes with a range. The real question is whether the range is small enough for the job.')}</p><div class="bd-tw"><table class="bd-t"><thead><tr><th>Number</th><th>Range</th><th>How we know</th><th>Exact enough for</th></tr></thead><tbody>${M.rows.filter(r=>atLeast(r.lvl)).map(r=>`<tr><td><b>${L(r.what)}</b><br>${L(r.value)}</td><td>${L(r.range)}</td><td>${L(r.how)}</td><td>${L(r.enough)}</td></tr>`).join('')}</tbody></table></div>${M.note?`<p class="bd-lead">${L(M.note)}</p>`:''}`;}
  box.innerHTML=h;
  const ta=box.querySelector('.bd-why'),msg=box.querySelector('.bd-msg');if(ta)ta.value=saved.why||'';
  const st=()=>{const o=bdLoad(sim);if(ta)o.why=ta.value;bdSave(sim,o);};
  box.querySelectorAll('[data-bd-pick]').forEach(b=>b.onclick=()=>{const o=bdLoad(sim);o.pick=+b.dataset.bdPick;bdSave(sim,o);box.querySelectorAll('[data-bd-pick]').forEach(x=>x.setAttribute('aria-checked',x===b?'true':'false'));if(ta)ta.focus();});
  if(ta)ta.oninput=st;
  const cp=box.querySelector('[data-bd=copy]');if(cp)cp.onclick=()=>{const o=bdLoad(sim),v=vw[o.pick];const plain=s=>String(s||'').replace(/<[^>]+>/g,'');
    const t=`${plain(L(B.q))}\nClosest to my view: ${v?v.who:'(none picked)'}\nWhy: ${(ta&&ta.value)||''}\n(${document.title.split(' · ').reverse().join(': ')})`;
    cvCopy(t,box.querySelector('.bd-out'),m=>{if(msg)msg.textContent=m;},true);};}
/* ---------- "Embed this tool in Canvas" panel ---------- */
function embedUrl(sim,o){let base=location.href.split('#')[0].split('?')[0].replace(/index\.html$/,'');const q=new URLSearchParams();q.set('embed','1');if(o.mode)q.set('mode',o.mode);if(o.mode==='vlab'&&o.lab)q.set('lab',o.lab);if(o.level)q.set('level',o.level);return base+'?'+q.toString()+'#'+sim.def.hash;}
function buildEmbed(sim){const box=sim.ui.sec.querySelector('.embed-b');if(!box||EMBED){const d=sim.ui.sec.querySelector('.embed-box');if(d&&EMBED)d.hidden=true;return;}const d=sim.def,id=d.id;
  const modes=[d.tour?['guided','Guided (walkthrough, then predictions)']:null,d.game?['game',(d.game.label||'Challenge')+' game']:null,['lab','Full lab'],d.factors?['factors',d.factors.label||'Change the variables']:null,d.labs&&d.labs.length?['vlab','Virtual lab (a teacher’s handout on the bench)']:null,d.review?['review','Review questions']:null,d.frq?['frq','Free-response practice']:null].filter(Boolean),labs=d.labs||[];
  box.innerHTML=`<p>Put this tool right inside a Canvas page, assignment or discussion. Students use it there with no login, and nothing they do leaves their device.</p>
  <div class="emb-opts"><label>Start in <select class="sel" data-e="mode">${modes.map(m=>`<option value="${m[0]}">${m[1]}</option>`).join('')}</select></label>
  ${labs.length>1?`<label data-e-lab hidden>Lab <select class="sel" data-e="lab"><option value="">Students choose</option>${labs.map(l=>`<option value="${esc(l.id)}">${esc(l.title)}</option>`).join('')}</select></label>`:''}
  <label>Detail <select class="sel" data-e="level"><option value="">Students choose (starts at Big picture)</option><option value="bio">Big picture</option><option value="honors">Closer look</option><option value="ap">Deep dive</option></select></label>
  <label>Height <select class="sel" data-e="h"><option value="900">Standard (900 px)</option><option value="1150">Tall (1150 px)</option><option value="720">Short (720 px)</option></select></label></div>
  <label class="emb-l" for="${id}-embcode">Embed code</label><textarea class="emb-code" id="${id}-embcode" readonly rows="3"></textarea>
  <div class="row"><button type="button" class="btn primary" data-e="copy">Copy embed code</button><button type="button" class="btn" data-e="copylink">Copy link</button><a class="btn" data-e="open" target="_blank" rel="noopener">Preview the embed</a><span class="toast emb-toast" hidden></span></div>
  ${canvasSteps('the tool','Done. Students see the tool right on the page, without the site header, and can switch modes inside it.',true)}
  <p class="help">Prefer a link? In a module, add an <b>External URL</b> with the copied link and tick <b>Load in a new tab</b>.</p>`;
  const get=k=>box.querySelector(`[data-e=${k}]`),code=get('mode')&&box.querySelector('.emb-code');
  if(hasGuide(sim))get('mode').value='guided';else get('mode').value='lab';
  const upd=()=>{const lb=box.querySelector('[data-e-lab]');if(lb)lb.hidden=get('mode').value!=='vlab';const url=embedUrl(sim,{mode:get('mode').value,level:get('level').value,lab:get('lab')?get('lab').value:(labs.length===1?labs[0].id:'')});const t=(d.tab||d.title).replace(/"/g,'&quot;');
    code.value=`<iframe src="${url}" title="${t} · ${LAB_NAME}" width="100%" height="${get('h').value}" style="border:0;max-width:1100px" allow="fullscreen" loading="lazy"></iframe>`;get('open').href=url;box._url=url;};
  ['mode','level','h','lab'].forEach(k=>{const e=get(k);if(e)e.addEventListener('change',upd);});upd();
  const toast=box.querySelector('.emb-toast'),say=m=>{toast.textContent=m;toast.hidden=false;clearTimeout(toast._h);toast._h=setTimeout(()=>{toast.hidden=true;},2400);};
  const copy=(txt,ok)=>{const fb=()=>{code.focus();code.select();say('Selected. Press Ctrl+C to copy');};try{navigator.clipboard.writeText(txt).then(()=>say(ok),fb);}catch(e){fb();}};
  get('copy').addEventListener('click',()=>copy(code.value,'Embed code copied'));get('copylink').addEventListener('click',()=>copy(box._url,'Link copied'));}
BL.setMode=setMode;BL.gameFire=gameFire;BL.gameNext=gameNext;BL.guideDone=guideDone;
BL.pause=sim=>setRunning(sim,false);BL.play=sim=>setRunning(sim,true);

function flash(sim,msg){const t=sim.ui.toast;if(!t)return;t.textContent=msg;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>{t.hidden=true;},2400);}
function saveTrials(sim){store.set(LAB_KEY+'-trials-'+sim.def.id,JSON.stringify(sim.trials));}
function trialCols(sim){return [...controlsVisible(sim).filter(c=>!c.noTrial).map(c=>({id:c.id,label:c.label+(c.unit&&c.type==='range'&&c.unit.trim()?' ('+c.unit.trim()+')':''),ctl:c,num:c.type==='range'})),
  ...metricsVisible(sim).filter(m=>!m.noTrial).map(m=>({id:m.id,label:m.label+(m.unit?' ('+m.unit+')':''),m,num:!m.text}))];}
function cellText(col,v){if(col.ctl){const s=fmtCtl(col.ctl,v);return col.ctl.unit&&col.ctl.type==='range'?s.slice(0,s.length-col.ctl.unit.length).trim():s;}return fmtNum(v,col.m.d);}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function renderTable(sim){if(!sim.ui.tbl)return;const cols=trialCols(sim);
  if(!sim.trials.length){sim.ui.tbl.innerHTML='<p class="empty">No trials yet. Set the variables, let the readings settle, then press Record trial.</p>';return;}
  sim.ui.tbl.innerHTML=`<div class="tbl-wrap"><table><thead><tr><th>Trial</th>${cols.map(c=>`<th>${c.label}</th>`).join('')}</tr></thead><tbody>${
    sim.trials.map(r=>`<tr><td>${r._n!==undefined?r._n:r.n}</td>${cols.map(c=>`<td>${esc(cellText(c,r[c.id]))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
/* ---------- Analyze in a spreadsheet: hand a table to Raider MathLab's "Analyze your lab data" ---------- */
const RJ_ANALYZE_URL='https://rjedtech.github.io/Raider-MathLab/excel.html';
function rjNum(t){const s=String(t===undefined||t===null?'':t).trim().replace(/,/g,'');if(s==='')return '';const n=Number(s);return isFinite(n)?n:String(t).trim();}
function rjSplitUnit(label){const s=stripTags(label).trim(),m=/^(.*?)\s*\(([^()]*)\)\s*$/.exec(s);return m?{name:m[1].trim(),unit:m[2].trim()}:{name:s,unit:''};}
function rjNote(sim,el,msg){if(!el){flash(sim,msg);return;}let m=el.parentNode.querySelector('.vl-an-msg');if(!m){m=document.createElement('span');m.className='vl-an-msg';m.setAttribute('role','status');el.after(m);}m.textContent=msg;}
function rjAnalyzeSend(sim,payload,el){payload.v=1;payload.created=Date.now();
  payload.source=Object.assign({site:LAB_NAME,tool:stripTags(sim.def.title||sim.def.id),url:location.href.split('#')[0]+'#'+sim.def.id},payload.source||{});
  if(payload.columns.length>12){payload.columns=payload.columns.slice(0,12);payload.rows=payload.rows.map(r=>r.slice(0,12));}
  const j=JSON.stringify(payload);let url=null;
  try{localStorage.setItem('rjlabs-analyze',j);if(localStorage.getItem('rjlabs-analyze')===j)url=RJ_ANALYZE_URL+'#analyze-in';}catch(e){}
  if(!url){const h=btoa(unescape(encodeURIComponent(j))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    if(h.length>6000){rjNote(sim,el,'This table is too big to send. Use Copy as CSV, then paste it on the Analyze page.');return;}
    url=RJ_ANALYZE_URL+'#analyze-in='+h;}
  const w=window.open(url,'_blank');if(w){try{w.opener=null;}catch(e){}rjNote(sim,el,'Opened your data in a new tab.');}else location.href=url;}
function analyzeTrials(sim){if(!sim.trials.length){flash(sim,'Record a trial first');return;}
  const cols=trialCols(sim),nm=c=>stripTags(c.ctl?c.ctl.label:c.m.label),un=c=>stripTags(c.ctl?(c.ctl.unit||'').trim():(c.m.unit||'')).trim();
  const columns=[{name:'Trial',unit:''},...cols.map(c=>({name:nm(c),unit:un(c)}))];
  const rows=sim.trials.slice(0,500).map(r=>[r._n!==undefined?r._n:r.n,...cols.map(c=>{const t=cellText(c,r[c.id]);return c.num?rjNum(t):String(t);})]);
  const xc=cols.find(c=>c.ctl&&c.num),yc=cols.find(c=>c.m&&c.num);
  rjAnalyzeSend(sim,{columns,rows,accepted:null,suggest:xc&&yc?{x:nm(xc),y:nm(yc)}:null});}
function analyzeNotebookTable(sim,tid,el){const V=sim.vlab;if(!V)return;const tb=(V.lab.tables||[]).find(t=>t.id===tid);if(!tb)return;
  const heads=tb.cols.map(c=>rjSplitUnit(c.label)),rows=vlRows(tb).map((_,r)=>tb.cols.map(c=>c.rows?rjNum(vlRowLabel(c,r)):rjNum(V.raw('c:'+tb.id+':'+c.id+':'+r))));
  if(!rows.some(rw=>tb.cols.some((c,i)=>!c.rows&&rw[i]!==''))){rjNote(sim,el,'Fill in some of the table first.');return;}
  let suggest=null;try{const s=vlGs(V.lab).flatMap(g=>g.series||[]).find(x=>x.table===tb.id);if(s){const xi=tb.cols.findIndex(c=>c.id===s.x),yi=tb.cols.findIndex(c=>c.id===s.y);if(xi>=0&&yi>=0)suggest={x:heads[xi].name,y:heads[yi].name};}}catch(e){}
  rjAnalyzeSend(sim,{source:{tool:stripTags(sim.def.title||sim.def.id)+': '+stripTags(V.lab.title||tb.title||'notebook')},columns:heads,rows,accepted:null,suggest},el);}
function toCSV(sim){if(!sim.trials.length)return '';const cols=trialCols(sim),q=s=>/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
  return [['Trial',...cols.map(c=>c.label)].map(q).join(','),...sim.trials.map(r=>[r._n!==undefined?r._n:r.n,...cols.map(c=>cellText(c,r[c.id]))].map(x=>q(String(x))).join(','))].join('\n');}

/* ---------- level-dependent refresh ---------- */
/* Lede at every level (Nov 17, 2026, from Jason on MathLab's Books on the shelf: "I don't know why they would understand this without the larger context").
   The Big picture lede is the story, so it always shows; at Closer look and Deep dive that level's point follows it, labeled, instead of replacing it. */
const LEDE_LV={honors:'Closer look',ap:'Deep dive'};
function setLede(el,t){el.textContent='';if(!t||typeof t==='string'){el.textContent=t||'';return;}
  let top='bio';['honors','ap'].forEach(l=>{if(t[l]&&atLeast(l))top=l;});
  if(!t.bio||top==='bio'){el.textContent=t[top]||t.bio||'';return;}
  el.appendChild(document.createTextNode(t.bio));const s=document.createElement('span');s.className='lede-lv';
  const b=document.createElement('b');b.textContent=LEDE_LV[top]+': ';s.appendChild(b);s.appendChild(document.createTextNode(t[top]));el.appendChild(s);}
function applyLevel(sim){const ui=sim.ui,d=sim.def;setTimeout(()=>{rlPaint(sim);myPaint(sim);},0);
  setLede(ui.lede,d.lede);if(d.ledeMore&&ui.lede&&!ui.ledeMore){const x=el('details',{class:'ln-more lede-more'});x.innerHTML='<summary>🤔 What does this mean?</summary>'+d.ledeMore;ui.lede.after(x);ui.ledeMore=x;}if(ui.uses){const P=d.practical,u=P&&P.uses?(Array.isArray(P.uses)?P.uses:lvText(P.uses)):null;const hk=P&&P.hook?lvText(P.hook):'';ui.uses.hidden=!(hk||(u&&u.length));ui.uses.innerHTML=(hk?'<p class="ru-q">'+hk+'</p>':'')+(u&&u.length?'<details class="ru-d"><summary>Where this shows up</summary><ul>'+u.map(x=>'<li>'+x+'</li>').join('')+'</ul></details>':'');}if(ui.scale)ui.scale.textContent=lvText(d.scale);
  if(ui.lab)ui.lab.innerHTML='<p class="lab-h">Investigation</p>'+lvText(d.lab);
  if(sim.tour&&sim.tour.on)tourExit(sim,'level');
  if(sim.mode==='review')renderReview(sim);
  ui.sec.querySelectorAll('[data-lvl]').forEach(e=>{e.hidden=!atLeast(e.dataset.lvl)||(!!e.dataset.vlab&&sim.mode!=='vlab');if(e.tagName==='OPTION')e.disabled=!atLeast(e.dataset.lvl);});
  (d.controls||[]).forEach(c=>{let reset=!atLeast(c.lvl)&&sim.p[c.id]!==c.def;
    if(!reset&&c.options){const o=c.options.find(o=>o.v===sim.p[c.id]);if(o&&o.lvl&&!atLeast(o.lvl))reset=true;}
    if(reset){sim.p[c.id]=c.def;ui.ctl[c.id].set(c.def);if(c.onChange)c.onChange(sim);}});
  if(d.onLevel)d.onLevel(sim);
  if(ui.gm){const go=graphOptions(sim);ui.gm.innerHTML=go.map(g=>`<option value="${g.id}">${g.label}</option>`).join('');
    if(!go.find(g=>g.id===sim.gMetric))sim.gMetric=(go.find(g=>g.id===d.defaultGraph)||go[0]||{}).id;if(sim.gMetric)ui.gm.value=sim.gMetric;
    if(!go.length){sim.gmode='trials';const tb=ui.sec.querySelector('[data-g=trials]');tb.setAttribute('aria-checked','true');ui.sec.querySelector('[data-g=live]').hidden=true;ui.sec.querySelector('.g-live').hidden=true;ui.sec.querySelector('.g-trials').hidden=false;}
    else{const lb=ui.sec.querySelector('[data-g=live]');if(lb.hidden){lb.hidden=false;sim.gmode='live';lb.setAttribute('aria-checked','true');ui.sec.querySelector('[data-g=trials]').setAttribute('aria-checked','false');ui.sec.querySelector('.g-live').hidden=false;ui.sec.querySelector('.g-trials').hidden=true;}}
    const nc=trialCols(sim).filter(c=>c.num);const opts=nc.map(c=>`<option value="${c.id}">${c.label}</option>`).join('');ui.gx.innerHTML=opts;ui.gy.innerHTML=opts;
    if(nc.length){if(!nc.find(c=>c.id===sim.gx))sim.gx=nc[0].id;if(!nc.find(c=>c.id===sim.gy))sim.gy=(nc.find(c=>c.id===d.defaultGraph)||nc[nc.length-1]).id;ui.gx.value=sim.gx;ui.gy.value=sim.gy;}}
  sim.ch={idx:0,phase:'ask',pick:null,changed:false};renderChallenge(sim);renderTable(sim);sim.infoDirty=true;
  if(sim.mode)setMode(sim,sim.fx?'factors':sim.mode);
  if(sim.mode==='vlab'&&sim.vlab)vlabVis(sim);}

/* ---------- predict-then-test challenges ---------- */
function visibleCh(sim){const d=sim.def;const list=typeof d.challenges==='function'?d.challenges(sim):(d.challenges||[]);return list.filter(c=>atLeast(c.lvl));}
function explainFor(ch){if(typeof ch.explain==='string')return ch.explain;let out='';['bio','honors','ap'].forEach(l=>{if(ch.explain&&ch.explain[l]&&atLeast(l))out=ch.explain[l];});return out;}
function applyValues(sim,vals){for(const k in vals){sim.p[k]=vals[k];if(sim.ui&&sim.ui.ctl&&sim.ui.ctl[k])sim.ui.ctl[k].set(vals[k]);const c=(sim.def.controls||[]).find(c=>c.id===k);if(c&&c.onChange)c.onChange(sim);}sim.infoDirty=true;}
function runAction(sim,id){const a=(sim.def.actions||[]).find(a=>a.id===id);if(a)a.run(sim);sim.infoDirty=true;}
/* Answer order: every question shows its choices in a fresh random order on each page load, so the answer's position is no cue.
   Scoring, saved answers and the harness still use the authored index (data-i / data-rv-pick). Add fixed:true to a question to keep the authored order. */
const CH_ORD=new Map();
function chOrder(sim,q){const n=q.choices.length;if(q.fixed||n<2)return [...Array(n).keys()];const k=sim.def.id+'|'+(q.id||q.q)+'|'+q.choices.join('|');let o=CH_ORD.get(k);
  if(!o){o=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]];}CH_ORD.set(k,o);}return o;}
function renderChallenge(sim){const box=sim.ui.pred;if(!box)return;const list=visibleCh(sim),c=sim.ch;
  if(!list.length){box.innerHTML='<div class="p-head"><h3>Predict, then test</h3></div><p class="status">Choose more detail at the top of the page to see challenges for this simulation.</p>';return;}
  if(c.idx>=list.length)c.idx=0;const ch=list[c.idx];
  const tm=sim.mode==='test',nrv=tm&&sim.def.review?rvList(sim).length:0;const head=`<div class="p-head"><h3>${tm?'Test yourself · Part 1: '+(ch.instant?'quick check':'predict'):(sim.def.challengeTitle||'Predict, then test')}</h3><span class="count">${c.idx+1} of ${list.length}</span></div>${tm&&c.idx===0&&c.phase==='ask'?`<p class="help">${ch.instant?'Pick an answer. Each answer explains why.':'Pick what you think will happen. The model runs it and tells you why.'}${nrv?` Then ${nrv} why questions.`:''}</p>`:''}<p class="q">${ch.q}</p>${ch.fig?`<div class="ch-fig">${typeof ch.fig==='function'?ch.fig(sim,c.phase,c.pick):ch.fig}</div>`:''}`;
  if(c.phase==='ask'){box.innerHTML=head+`<div class="choices">${chOrder(sim,ch).map(i=>`<button type="button" class="choice" data-i="${i}">${ch.choices[i]}</button>`).join('')}</div>`;
    box.querySelectorAll('.choice').forEach(b=>b.addEventListener('click',()=>startChallenge(sim,+b.dataset.i)));}
  else if(c.phase==='running'){box.innerHTML=head+`<p class="pick">Your prediction: <b>${ch.choices[c.pick]}</b></p><p class="status">${c.changed?(ch.changeText||'Changed')+'. Watch what happens.':'Holding steady first…'}</p><div class="prog"><i></i></div>`;}
  else{const ok=c.pick===ch.correct;if(sim.mode==='test'&&sim.tScore&&sim.tScore[c.idx]===undefined)sim.tScore[c.idx]=ok;box.innerHTML=head+`<p class="verdict ${ok?'ok':'no'}">${ok?(ch.instant?'Correct.':'Your prediction held up.'):(ch.instant?'Not quite.':'Not what you predicted.')}</p>${ok?'':`<p class="pick">${ch.instant?'Answer':'Result'}: <b>${ch.choices[ch.correct]}</b></p>`}<p class="explain">${explainFor(ch)}</p>${ch.after?(typeof ch.after==='function'?ch.after(sim,c.pick):ch.after):''}
    <div class="row"><button type="button" class="btn" data-a="again">${ch.instant?'Try again':'Run it again'}</button>${c.idx<list.length-1?'<button type="button" class="btn primary" data-a="next">Next</button>':(sim.mode==='guided'||sim.mode==='test'?`<button type="button" class="btn primary" data-a="finish">${sim.mode==='test'&&sim.def.review&&rvList(sim).length?'On to the why questions':'Finish'}</button>`:'<button type="button" class="btn primary" data-a="first">Start over</button>')}</div>`;
    box.querySelector('[data-a=again]').addEventListener('click',()=>{c.phase='ask';if(sim.def.onChallenge)sim.def.onChallenge(sim,list[c.idx],'ask');renderChallenge(sim);});
    const fin=box.querySelector('[data-a=finish]');if(fin)fin.addEventListener('click',()=>guideDone(sim));
    const nx=box.querySelector('[data-a=next],[data-a=first]');if(nx)nx.addEventListener('click',()=>{c.idx=nx.dataset.a==='next'?c.idx+1:0;c.phase='ask';const nl=visibleCh(sim);if(sim.mode==='test')lnBase(sim,c.idx);if(sim.def.onChallenge)sim.def.onChallenge(sim,nl[c.idx],'ask');renderChallenge(sim);});}}
function startChallenge(sim,pick){const ch=visibleCh(sim)[sim.ch.idx];sim.ch.pick=pick;
  if(ch.instant){sim.ch.phase='done';if(sim.def.onChallenge)sim.def.onChallenge(sim,ch,'done');renderChallenge(sim);return;}
  const base={};(sim.def.controls||[]).forEach(c=>base[c.id]=c.def);
  applyValues(sim,Object.assign(base,ch.baseline||{}));resetSim(sim);if(ch.baselineAction)runAction(sim,ch.baselineAction);sim.running=true;sim.ui.play.textContent='Pause';
  if(sim.ui.gm&&ch.watch){const go=graphOptions(sim),g=go.find(x=>x.id===ch.watch)||go.find(x=>!x.custom&&x.lines.includes(ch.watch));if(g){const lb=sim.ui.sec.querySelector('[data-g=live]');if(lb&&!lb.hidden)lb.click();sim.gMetric=g.id;sim.ui.gm.value=g.id;}}
  sim.ch.phase='running';sim.ch.changed=false;renderChallenge(sim);}
function challengeTick(sim){const c=sim.ch;if(c.phase!=='running')return;const d=sim.def,ch=visibleCh(sim)[c.idx];if(!ch){c.phase='ask';return;}
  const tc=ch.at!==undefined?ch.at:(d.chChange||0),tr=ch.reveal!==undefined?ch.reveal:(d.chReveal||1);
  if(!c.changed&&sim.t>=tc){if(ch.change)applyValues(sim,ch.change);if(ch.changeAction)runAction(sim,ch.changeAction);c.changed=true;renderChallenge(sim);}
  const bar=sim.ui.pred.querySelector('.prog i');if(bar)bar.style.width=clamp(sim.t/tr*100,0,100)+'%';
  if(sim.t>=tr){c.phase='done';renderChallenge(sim);}}

/* ---------- canvases ---------- */
function fit(cv,w,h){const dpr=Math.min(2,window.devicePixelRatio||1),W=Math.round(w*dpr),H=Math.round(h*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}return dpr;}
function drawStageTo(sim,cv,vdt,kOverride){const w=cv.clientWidth;if(!w)return;const asp=sim.def.aspect||16/9,LH=800/asp,h=w/asp;fit(cv,w,h);const ctx=cv.getContext('2d'),sc=cv.width/800;
  ctx.setTransform(sc,0,0,sc,0,0);ctx.clearRect(0,0,800,LH);const k=kOverride||clamp(720/w,1,1.8);ctx.save();sim.def.draw(sim,ctx,vdt,k,sim.vt);ctx.restore();drawFocus(sim,ctx,LH);lnOverlay(sim,ctx,LH,k);}
/* Learn it "cause": a step can show its cause happening. cause:{from:{id:value},delay,dur,hold,ring,at,label}.
   The step starts at the from values, then after delay seconds slides numbers (or switches toggles and choices) to the
   step's set values over dur seconds, with a banner naming what is changing, before and now. ring:[x,y,r] or sim=>[x,y,r]
   circles the part of the picture that changes while it changes. */
const czEase=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function czStart(sim,s){const c=s.cause,from=c.from||{},to={};for(const q in from)to[q]=(s.set&&q in s.set)?s.set[q]:sim.p[q];
  const o={};for(const q in from)if(sim.p[q]!==from[q])o[q]=from[q];if(Object.keys(o).length)BL.setValues(sim,o);if(c.reset)BL.reset(sim);
  sim._cz={key:s.key||null,from,to,delay:c.delay!=null?c.delay:1.2,dur:c.dur!=null?c.dur:2.5,hold:c.hold!=null?c.hold:3.5,ring:c.ring,at:c.at,label:c.label,done:false};}
function czCtl(sim,q){return (sim.def.controls||[]).find(c=>c.id===q);}
function czFmt(sim,q,v){const c=czCtl(sim,q);if(!c)return String(v);if(c.options){const o=c.options.find(o=>o.v===v);return o?o.l:String(v);}
  if(typeof v==='boolean')return v?'on':'off';if(typeof v==='number'){const st=c.step||1,d=c.d!=null?c.d:(st>=1?0:Math.min(3,String(st).split('.')[1]?String(st).split('.')[1].length:2));return (Math.round(v*Math.pow(10,d))/Math.pow(10,d)).toFixed(d)+(c.unit||'');}return String(v);}
function czTick(sim,tau){const z=sim._cz;if(!z||z.key!==sim.lnKey)return null;const f=clamp((tau-z.delay)/z.dur,0,1),e=czEase(f),o={};
  for(const q in z.from){const a=z.from[q],b=z.to[q];let v;const cq=czCtl(sim,q);if(typeof a==='number'&&typeof b==='number'&&!(cq&&cq.options)){const c=cq,st=c&&c.step;v=a+(b-a)*e;v=st&&st>=1?Math.round(v/st)*st:Math.round(v*1e4)/1e4;if(f>=1)v=b;}else v=f>0?b:a;
    if(sim.p[q]!==v)o[q]=v;}
  if(Object.keys(o).length)BL.setValues(sim,o);if(f>=1&&!z.done){z.done=true;z.tDone=tau;}return f;}
function czDraw(sim,ctx,LH,k,tau,f){const z=sim._cz;if(!z||f==null)return;let al=1;if(z.done){al=clamp(1-(tau-z.tDone-z.hold)/0.6,0,1);if(al<=0)return;}
  const kk=Math.min(k,1.35),qs=Object.keys(z.from);if(!qs.length)return;const c0=czCtl(sim,qs[0]),lab=z.label||(c0?c0.label:qs[0]);
  const parts=qs.map(q=>czFmt(sim,q,z.from[q])+' → '+czFmt(sim,q,f>=1?z.to[q]:sim.p[q]));
  const msg=(f<=0?'Watch: about to change ':f<1?'Changing ':'Changed ')+lab+(f<=0?'':': '+parts.join(', '));
  const sz=13*kk;ctx.save();ctx.globalAlpha=al;ctx.font='700 '+sz+'px '+FONT;const w=Math.min(780,ctx.measureText(msg).width+sz*1.6),h=sz*2;
  const at=z.at||[400,8],x=clamp(at[0]-w/2,6,794-w),y=at[1];rr(ctx,x,y,w,h,h/2);ctx.fillStyle=f>0&&f<1?'#c8102e':'rgba(255,255,255,0.97)';ctx.fill();
  const pulse=0.5+0.5*Math.sin(tau*6);ctx.lineWidth=2.5;ctx.strokeStyle='#c8102e';ctx.stroke();
  ctx.fillStyle=f>0&&f<1?'#fff':'#8a0f20';ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillText(msg,x+sz*0.8,y+h/2+1,w-sz*1.6);
  if(z.ring&&!z.done){const r=typeof z.ring==='function'?z.ring(sim):z.ring;if(r){ctx.globalAlpha=al*(0.45+0.55*pulse);ctx.strokeStyle='#c8102e';ctx.lineWidth=3;ctx.beginPath();ctx.arc(r[0],r[1],r[2]+3*pulse,0,6.29);ctx.stroke();}}
  ctx.restore();}
function lnOverlay(sim,ctx,LH,k){if(!sim.tour||!sim.tour.on)return;const s=tourSteps(sim)[sim.tour.i];if(!s)return;const tau=RM?60:(performance.now()-(sim.lnT0||0))/1000;const f=s.cause?czTick(sim,tau):null;
  if(s.overlay){ctx.save();try{s.overlay(sim,ctx,LH,k,tau);}catch(e){if(window.console)console.error(e);}ctx.restore();}
  if(f!=null){try{czDraw(sim,ctx,LH,k,tau,f);}catch(e){if(window.console)console.error(e);}}}
function drawGraph(sim){if(sim.vlab&&sim.mode==='vlab')vlGraph(sim);const cv=sim.ui.graph;if(!cv)return;const W=cv.clientWidth,H=cv.clientHeight;if(!W)return;const dpr=fit(cv,W,H),ctx=cv.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);const box={L:66,T:12,W:W-66-14,H:H-12-40,cw:W,ch:H};
  if(sim.gmode==='live'){const o=graphOptions(sim).find(g=>g.id===sim.gMetric);if(!o){txt(ctx,'No graph for this level.',W/2,H/2,{s:15,c:PAL['muted'],a:'center',b:'middle'});return;}
    if(o.custom){ctx.save();sim.def.plot(sim,ctx,box,o.id);ctx.restore();return;}
    const ms=o.lines.map(id=>metricById(sim,id)),win=sim.def.window||30,xmax=Math.max(win,sim.t),xmin=xmax-win;
    if(ms.length>1){box.T=34;box.H=H-34-40;}
    const series=ms.map(m=>{const xs=[],ys=[];sim.hist.forEach(r=>{if(r.t>=xmin-1e-9){const v=r.v[m.id];if(Number.isFinite(v)){xs.push(r.t);ys.push(v);}}});return {m,xs,ys};});
    const allY=[].concat(...series.map(s=>s.ys));let ymin,ymax;
    if(o.min!==undefined&&o.max!==undefined){ymin=o.min;ymax=o.max;}
    else if(ms.every(m=>m.fixed)){ymin=Math.min(...ms.map(m=>m.min));ymax=Math.max(...ms.map(m=>m.max));}
    else{const declMin=Math.min(...ms.map(m=>m.min!==undefined?m.min:0)),declMax=Math.max(...ms.map(m=>(m.max!==null&&m.max!==undefined)?m.max:0));
      const lo=Math.min(declMin,...allY),hi=Math.max(...allY,1e-6);ymin=lo;ymax=(declMax>0&&hi<=declMax)?declMax:Math.max(declMax,hi*1.1);}
    const unitY=o.yl||(ms.length===1?ms[0].label+(ms[0].unit?' ('+ms[0].unit+')':''):(ms[0].unit||''));
    const ax=axes(ctx,box,{xmin,xmax,ymin,ymax,xl:(sim.def.timeLabel||'Time')+' ('+(sim.def.unit||'s')+')',yl:unitY});
    if(sim.ch.phase!=='ask'&&sim.ch.changed){const ch=visibleCh(sim)[sim.ch.idx];const tc=ch&&ch.at!==undefined?ch.at:sim.def.chChange;const cx=ax.X(tc);if(cx>=box.L){ctx.setLineDash([4,4]);ctx.strokeStyle=PAL['muted'];ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(cx,box.T);ctx.lineTo(cx,box.T+box.H);ctx.stroke();ctx.setLineDash([]);txt(ctx,'change',cx+5,box.T+12,{s:12,c:PAL['muted']});}}
    ctx.save();ctx.beginPath();ctx.rect(box.L,box.T,box.W,box.H);ctx.clip();
    series.forEach((s,i)=>{if(s.xs.length<2)return;const col=serColor(i);
      if(series.length===1){ctx.beginPath();s.xs.forEach((x,j)=>{j?ctx.lineTo(ax.X(x),ax.Y(s.ys[j])):ctx.moveTo(ax.X(x),ax.Y(s.ys[j]));});ctx.lineTo(ax.X(s.xs[s.xs.length-1]),ax.Y(Math.max(ymin,0)));ctx.lineTo(ax.X(s.xs[0]),ax.Y(Math.max(ymin,0)));ctx.closePath();ctx.fillStyle=PAL['g-fill'];ctx.fill();}
      ctx.beginPath();s.xs.forEach((x,j)=>{j?ctx.lineTo(ax.X(x),ax.Y(s.ys[j])):ctx.moveTo(ax.X(x),ax.Y(s.ys[j]));});ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.stroke();
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(ax.X(s.xs[s.xs.length-1]),ax.Y(s.ys[s.ys.length-1]),4.5,0,6.29);ctx.fill();});
    ctx.restore();
    if(series.length>1)legend(ctx,box.L,14,series.map((s,i)=>({label:s.m.label,color:serColor(i)})));}
  else{const cols=trialCols(sim),cx=cols.find(c=>c.id===sim.gx),cy=cols.find(c=>c.id===sim.gy);
    if(!cx||!cy||!sim.trials.length){txt(ctx,'Record trials, then choose what to plot on each axis.',W/2,H/2,{s:15,c:PAL['muted'],a:'center',b:'middle'});return;}
    const xs=[],ys=[];sim.trials.forEach(r=>{const a=+r[cx.id],b=+r[cy.id];if(Number.isFinite(a)&&Number.isFinite(b)){xs.push(a);ys.push(b);}});
    if(!xs.length){txt(ctx,'Those columns have no numbers to plot.',W/2,H/2,{s:15,c:PAL['muted'],a:'center',b:'middle'});return;}
    const rngOf=(arr,c)=>c.ctl?[c.ctl.min,c.ctl.max]:[Math.min(0,c.m.min!==undefined?c.m.min:0,...arr),Math.max((c.m.max!==null&&c.m.max!==undefined)?c.m.max:0,...arr)];
    let [xmin,xmax]=rngOf(xs,cx),[ymin,ymax]=rngOf(ys,cy);if(cy.m&&(cy.m.max===null||cy.m.max===undefined))ymax=Math.max(...ys,1)*1.1;if(cx.m&&(cx.m.max===null||cx.m.max===undefined))xmax=Math.max(...xs,1)*1.1;
    const ax=axes(ctx,box,{xmin,xmax,ymin,ymax,xl:cx.label,yl:cy.label});
    xs.forEach((x,i)=>{ctx.fillStyle=PAL['g-dot'];ctx.beginPath();ctx.arc(ax.X(x),ax.Y(ys[i]),5.5,0,6.29);ctx.fill();ctx.strokeStyle=PAL['card'];ctx.lineWidth=1.5;ctx.stroke();});}}
function updateReadouts(sim){allMetrics(sim).forEach(m=>{const v=m.get(sim),t=sim.ui.tiles[m.id];if(!t)return;t.num.textContent=fmtNum(v,m.d);
  if(t.bar)t.bar.style.width=(Number.isFinite(v)?clamp((v-(m.min||0))/(m.max-(m.min||0)),0,1)*100:0)+'%';});
  if(sim.ui.clock&&!sim.def.timeless)sim.ui.clock.textContent=clockText(sim);
  if(sim.ui.cap&&!sim.ui.cap.hidden){const n=sim.def.narrate(sim)||'';if(sim.ui.cap._t!==n){sim.ui.cap._t=n;sim.ui.cap.innerHTML=n;}}
  if(sim.ui.info&&sim.infoDirty){sim.infoDirty=false;sim.ui.info.innerHTML=sim.def.infoPanel(sim)||'';if(sim.def.bindInfo)sim.def.bindInfo(sim,sim.ui.info);}
  (sim.def.actions||[]).forEach(a=>{if(!a.enabled||!sim.ui.actB)return;const b=sim.ui.actB[a.id];if(!b)return;let on=true;try{on=!!a.enabled(sim);}catch(e){}if(b.disabled===on)b.disabled=!on;});
  if(sim.vlab)vlTick(sim);}
BL.refresh=function(sim){sim.infoDirty=true;updateReadouts(sim);drawGraph(sim);};
BL.setValues=applyValues;
BL.reset=function(sim){resetSim(sim);sim.ch.changed=false;};
BL.gotoChallenge=function(sim,i){sim.ch={idx:i,phase:'ask',pick:null,changed:false};renderChallenge(sim);};

/* ---------- Review questions, AP exam links and unit paths ---------- */
const rvKey=sim=>LAB_KEY+'-review-'+sim.def.id;
function rvLoad(id){try{return JSON.parse(store.get(LAB_KEY+'-review-'+id)||'{}')||{};}catch(e){return {};}}
function rvList(sim){let a=((sim.def.review&&sim.def.review.questions)||[]).filter(q=>atLeast(q.lvl));const C=sim.def.review&&sim.def.review.core;
  if(C){const k=a.filter(q=>C.includes(q.id)),r=a.filter(q=>!C.includes(q.id));if(k.length)a=sim.rvMore?k.concat(r):k;}return a;}
function rvMoreN(sim){const C=sim.def.review&&sim.def.review.core;if(!C||sim.rvMore)return 0;return ((sim.def.review.questions)||[]).filter(q=>atLeast(q.lvl)&&!C.includes(q.id)).length;}
const RV_KIND={real:'In the real world',test:'On the test',ap:'AP-style'};
function apLinksHtml(links,note,open){if(!links||!links.length)return '';
  return `<details class="about ap-res"${open?' open':''}><summary>From the real AP exam</summary><div class="about-b">${note?`<p>${note}</p>`:''}<ul class="ap-list">${links.map(a=>`<li><a href="${esc(a.url)}" target="_blank" rel="noopener">${a.title} ↗</a>${a.note?`<span>${a.note}</span>`:''}</li>`).join('')}</ul></div></details>`;}
function renderReview(sim,focus){const box=sim.ui.review,R=sim.def.review;if(!box||!R)return;const list=rvList(sim),ans=rvLoad(sim.def.id);
  if(sim.rvI===undefined)sim.rvI=0;sim.rvI=Math.max(0,Math.min(list.length,sim.rvI));const i=sim.rvI,q=list[i];
  const save=()=>store.set(rvKey(sim),JSON.stringify(ans));
  const dots=list.map((x,n)=>{const a=ans[x.id],st=a&&a.done?(a.ok?'ok':'no'):'';return `<button type="button" class="rv-dot ${st}${n===i?' cur':''}" data-rv-go="${n}" aria-label="Question ${n+1}${st==='ok'?', right the first time':st==='no'?', missed':''}"${n===i?' aria-current="true"':''}>${st==='ok'?'✓':st==='no'?'✕':n+1}</button>`;}).join('');
  let body='';
  if(q){const a=ans[q.id]||{};const done=!!a.done;
    let input='';
    if(q.num){input=`<div class="rv-num"><label for="${sim.def.id}-rvn">Your answer${q.num.unit?` (${q.num.unit})`:''}</label><div class="row"><input id="${sim.def.id}-rvn" class="vl-in" inputmode="decimal" autocomplete="off" value="${esc(a.val||'')}"${done?' disabled':''}>${done?'':`<button type="button" class="btn primary" data-rv="check">Check</button>${a.tries?'<button type="button" class="btn" data-rv="show">Show the solution</button>':''}`}</div>${!done&&a.tries?'<p class="rv-try">Not yet. Check your setup and units, then try again.</p>':''}</div>`;}
    else{input=`<div class="choices">${chOrder(sim,q).map(n=>{const c=q.choices[n];const cl=done?(n===q.correct?' right':n===a.pick?' wrong':''):'';const mk=done&&n===q.correct?'<b>Correct answer: </b>':done&&n===a.pick?'<b>Your answer: </b>':'';return `<button type="button" class="choice${cl}" data-rv-pick="${n}"${done?' disabled':''}>${mk}${c}</button>`;}).join('')}</div>`;}
    const fb=done?`<div class="rv-fb"><p class="verdict ${a.ok?'ok':'no'}" tabindex="-1">${a.ok?'Right.':'Not quite. Here’s how it works.'}</p><ol class="rv-steps">${q.steps.map(s=>`<li>${s}</li>`).join('')}</ol>${q.lab?`<div class="row"><button type="button" class="btn primary" data-rv="lab">See it in the lab</button></div>`:''}</div>`:'';
    body=`<p class="rv-kind ${q.kind}">${RV_KIND[q.kind]||''}</p><div class="rv-q">${q.q}</div>${input}${fb}
    <div class="row rv-nav"><button type="button" class="btn" data-rv="prev"${i===0?' disabled':''}>Back</button><button type="button" class="btn${done?' primary':''}" data-rv="next">${i===list.length-1?'See my results':'Next question'}</button></div>`;}
  else if(list.length){const got=list.filter(x=>ans[x.id]&&ans[x.id].done&&ans[x.id].ok).length,did=list.filter(x=>ans[x.id]&&ans[x.id].done).length;const missed=list.length-got;
    body=`<h3 class="rv-res">${did<list.length?`${did} of ${list.length} answered. `:''}You got ${got} of ${list.length} right the first time.</h3><p class="help">${missed?'Reset the ones you missed and try them again.':'Nice work.'} Your answers stay on this device. Your teacher sees them only if you turn them in below.</p><div class="row">${missed?'<button type="button" class="btn primary" data-rv="redo">Try the missed ones again</button>':''}<button type="button" class="btn" data-rv="clear">Start over</button>${sim.def.learn?'<button type="button" class="btn" data-rv="learn">Go back to Learn it</button>':''}<button type="button" class="btn" data-rv="prev">Back</button></div>`+(rvMoreN(sim)?`<p class="help">Want more practice? There are ${rvMoreN(sim)} more questions, including everyday uses and your class lab.</p><div class="row"><button type="button" class="btn" data-rv="more">More practice</button></div>`:'')+(sim.def.learn&&sim.def.learn.simple?'':myInline(sim)+tiHTML(sim));}
  else body='<p class="help">No review questions at this detail level yet. Try Closer look or Deep dive.</p>';
  const tsv=Object.values(sim.tScore||{}),tsl=sim.testFlow&&tsv.length?`<p class="help">Part 1: you got ${tsv.filter(Boolean).length} of ${tsv.length} predictions right the first time.</p>`:'';
  box.innerHTML=`<div class="rv-head"><h3>${sim.def.learn?'Test yourself: why questions':'Review'}</h3><div class="rv-dots">${dots}</div></div>${tsl}${body}${apLinksHtml(R.ap,R.apNote,atLeast('ap'))}`;
  const stop=()=>{sim.ui.sec.classList.remove('rv-see');};
  const go=n=>{sim.rvI=n;stop();renderReview(sim,true);};
  box.querySelectorAll('[data-rv-go]').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.rvGo)));
  box.querySelectorAll('[data-rv-pick]').forEach(b=>b.addEventListener('click',()=>{const n=+b.dataset.rvPick;ans[q.id]={done:true,pick:n,ok:n===q.correct};save();renderReview(sim,true);}));
  const act=(k,f)=>{const b=box.querySelector(`[data-rv=${k}]`);if(b)b.addEventListener('click',f);};
  act('prev',()=>go(i-1));act('next',()=>go(i+1));
  act('check',()=>{const inp=box.querySelector('input'),raw=(inp.value||'').trim(),v=parseFloat(raw.replace(/,/g,''));if(!isFinite(v)){inp.focus();return;}const a=ans[q.id]||{tries:0};a.val=raw;const hit=Math.abs(v-q.num.ans)<=q.num.tol;if(hit){a.done=true;a.ok=!a.tries;}else a.tries=(a.tries||0)+1;ans[q.id]=a;save();renderReview(sim,true);});
  act('show',()=>{const a=ans[q.id]||{};a.done=true;a.ok=false;ans[q.id]=a;save();renderReview(sim,true);});
  const ni=box.querySelector('.rv-num input');if(ni&&!ni.disabled)ni.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const c=box.querySelector('[data-rv=check]');if(c)c.click();}});
  act('more',()=>{const n=list.length;sim.rvMore=true;go(n);});
  act('redo',()=>{list.forEach(x=>{if(ans[x.id]&&!ans[x.id].ok)delete ans[x.id];});save();const n=list.findIndex(x=>!ans[x.id]);go(n<0?0:n);});
  act('clear',()=>{store.del(rvKey(sim));go(0);});
  act('lab',()=>{rvOpenLab(sim,q);});tiBind(sim,box);myPaint(sim);act('learn',()=>setMode(sim,'guided',true));
  if(focus){const v=box.querySelector('.verdict');if(v&&v.focus)v.focus({preventScroll:true});box.scrollIntoView&&window.scrollTo(0,Math.max(0,box.getBoundingClientRect().top+window.scrollY-12));}}
function rvOpenLab(sim,q){const L=q.lab,base={};(sim.def.controls||[]).forEach(c=>base[c.id]=c.def);BL.setValues(sim,Object.assign(base,L.set||{}));BL.reset(sim);restoreVisibility(sim);
  sim.ui.sec.classList.add('rv-see');setRunning(sim,true);
  if(L.act){const a=(sim.def.actions||[]).find(x=>x.id===L.act);if(a)a.run(sim);}
  const n=sim.ui.rvNote;n.innerHTML=`<p><b>Set up for you.</b> ${L.look||''}</p><button type="button" class="btn" data-rv="back">Back to the question</button>`;
  n.querySelector('[data-rv=back]').addEventListener('click',()=>{sim.ui.sec.classList.remove('rv-see');window.scrollTo(0,Math.max(0,sim.ui.review.getBoundingClientRect().top+window.scrollY-12));});
  window.dispatchEvent(new Event('resize'));updateReadouts(sim);drawGraph(sim);window.scrollTo(0,Math.max(0,n.getBoundingClientRect().top+window.scrollY-8));}
BL.rvOpenLab=rvOpenLab;
/* ---------- Free-response practice (frq.js): AP-style written questions, self-scored against a scoring guide ----------
   BioLab.addFRQ({<toolId>:[{id,kind,type,title,minutes,stem,parts:[{label,q,pts,kind:'explain'|'calc'|'sketch',num:{ans,tol,unit},guide:[...],model,mistakes:[...]}],lab:{set,act,look}}]})
   gives that tool a Free response mode (#<hash>@frq). With no frq.js, or no entry for a tool, nothing changes.
   Answers stay in this tab's sessionStorage, so a reload keeps them; nothing is sent anywhere. */
const FRQS={};BL.addFRQ=o=>{Object.keys(o||{}).forEach(k=>{const have=FRQS[k]||[];(o[k]||[]).forEach(f=>{if(f&&f.id&&!have.some(x=>x.id===f.id))have.push(f);});FRQS[k]=have;});};
const sstore={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}},del(k){try{sessionStorage.removeItem(k)}catch(e){}}};
const fqKey=id=>LAB_KEY+'-frq-'+id;
function fqLoad(id){try{const o=JSON.parse(sstore.get(fqKey(id))||'{}');return o&&typeof o==='object'?o:{};}catch(e){return {};}}
function fqSave(id,S){sstore.set(fqKey(id),JSON.stringify(S));}
function fqList(d){return (d.frq||[]).filter(f=>atLeast(f.lvl));}
const fqPP=p=>p.pts!==undefined?p.pts:(p.guide||[]).length;
const fqTotal=f=>(f.parts||[]).reduce((s,p)=>s+fqPP(p),0);
const fqPS=(Q,p)=>{const a=Q&&Q.p&&Q.p[p.label];return a&&a.c?Math.min(fqPP(p),(a.k||[]).length):0;};
function fqScore(f,Q){let got=0,done=0;(f.parts||[]).forEach(p=>{const a=Q&&Q.p&&Q.p[p.label];if(a&&a.c){done++;got+=fqPS(Q,p);}});return {got,done,n:(f.parts||[]).length,tot:fqTotal(f)};}
const fqPts=n=>n+' point'+(n===1?'':'s');
const fqPl=p=>'('+p.label+')';
/* Read a typed number. Accepts 2.45, -3, .5, 1,250, 2,45, 3.1e-2, 3.1 × 10^-2 and 10⁻², with or without the expected unit after it. */
const SUP={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
const fqUnitNorm=u=>String(u||'').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g,c=>SUP[c]).replace(/[\s^*·⋅]/g,'').replace(/µ/g,'μ').replace(/^deg(rees?)?$/i,'°');
function fqParseNum(raw,unit){let s=String(raw===undefined||raw===null?'':raw).trim();if(!s)return {err:'empty'};
  s=s.replace(/[−‒–—]/g,'-').replace(/ /g,' ');
  const m=/^([+-]?\s*(?:\d[\d,]*(?:\.\d*)?|\.\d+))\s*(?:[eE]\s*([+-]?\d+)|(?:[x×*·⋅]\s*)?10\s*(?:\^\s*\(?\s*([+-]?\d+)\s*\)?|([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)))?\s*(.*)$/.exec(s);
  if(!m)return {err:'format'};
  let n=m[1].replace(/\s+/g,'');
  if(/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(n))n=n.replace(/,/g,'');else if(/^[+-]?\d+,\d+$/.test(n))n=n.replace(',','.');else if(n.indexOf(',')>=0)return {err:'format'};
  let v=parseFloat(n);const ex=m[2]!==undefined?m[2]:m[3]!==undefined?m[3]:m[4]!==undefined?m[4].replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g,c=>SUP[c]):null;
  if(ex!==null)v*=Math.pow(10,parseInt(ex,10));if(!isFinite(v))return {err:'format'};
  const rest=(m[5]||'').trim();if(!rest)return {v};
  if(unit&&fqUnitNorm(rest)===fqUnitNorm(unit))return {v};
  return {err:/[A-Za-zµμΩ°%]/.test(rest)?'unit':'format',rest};}
function fqFmt(v){const a=Math.abs(v);if(a>=1e5||(a>0&&a<1e-3))return v.toExponential(2).replace('e',' × 10^').replace('+','');return String(+v.toPrecision(4));}
/* the order "Try another" walks: by section, then by topic order */
function fqTools(){const order=d=>{const s=SECTIONS.indexOf(d.apUnit),t=((BL.TOPIC_ORDER||{})[d.apUnit]||[]).indexOf(d.id);return (s<0?99:s)*1000+(t<0?500+(d.order||0):t);};
  return DEFS.filter(d=>d.frq&&fqList(d).length).sort((a,b)=>order(a)-order(b));}
function fqNext(sim,f){const d=sim.def,list=fqList(d),i=list.indexOf(f);if(i>=0&&i<list.length-1)return {d,f:list[i+1]};
  const T=fqTools(),j=T.indexOf(d),nd=T.length>1?T[(j+1)%T.length]:d;return {d:nd,f:fqList(nd)[0]};}
let fqTick=null;
function fqTimerHtml(sim,f){const T=sim.fqT;if(!T||T.id!==f.id)return `<button type="button" class="btn" data-fq="tstart">Start a ${f.minutes}-minute timer</button>`;
  return `<span class="fq-clock${T.left<=0?' up':''}" role="timer" aria-label="Time left">${fqClock(T)}</span><button type="button" class="btn" data-fq="tpause">${T.run?'Pause timer':'Resume timer'}</button><button type="button" class="btn" data-fq="tstop">Stop timer</button>`;}
function fqClock(T){const ms=T.run?Math.max(0,T.end-Date.now()):T.left;if(ms<=0)return 'Time is up';const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' left';}
function fqTimerRun(){if(fqTick)return;fqTick=setInterval(()=>{let any=false;DEFS.forEach(d=>{const sim=sims[d.id],T=sim&&sim.fqT;if(!T||!T.run)return;any=true;const c=sim.ui.frq&&sim.ui.frq.querySelector('.fq-clock');
    if(Date.now()>=T.end){T.run=false;T.left=0;if(c){c.textContent=fqClock(T);c.classList.add('up');const b=sim.ui.frq.querySelector('[data-fq=tpause]');if(b)b.hidden=true;const m=sim.ui.frq.querySelector('.fq-tmsg');if(m)m.textContent='Time is up. On the exam you would move on to the next question.';}}
    else if(c)c.textContent=fqClock(T);});if(!any){clearInterval(fqTick);fqTick=null;}},1000);}
function fqPartHtml(sim,f,p,Q){const id=sim.def.id+'-'+f.id+'-'+String(p.label).replace(/[^A-Za-z0-9]/g,''),a=(Q.p&&Q.p[p.label])||{},done=!!a.c,n=fqPP(p),u=p.num&&p.num.unit?p.num.unit:'';
  const taL=p.kind==='calc'?`Your work for ${fqPl(p)}: the equation you start from, what you substitute, and the result`:p.kind==='sketch'?`Describe your sketch for ${fqPl(p)} (optional)`:`Your answer to ${fqPl(p)}`;
  let h=`<li class="fq-part${done?' done':''}" id="${id}"><div class="fq-ph"><span class="fq-pl">${fqPl(p)}</span><span class="fq-pp">${fqPts(n)}</span>${done?`<span class="fq-pg">${fqPS(Q,p)} of ${n}</span>`:''}</div><div class="fq-q">${p.q}</div>`;
  if(p.kind==='sketch')h+=`<p class="fq-hint">Draw this on paper, the way you would in the exam booklet. Then check it against the scoring guide.</p>`;
  h+=`<label class="fq-l" for="${id}-t">${taL}</label><textarea class="vl-in vl-ta fq-ta" id="${id}-t" rows="${p.kind==='sketch'?2:4}" data-fq-t="${esc(p.label)}"${done?' readonly':''}>${esc(a.t||'')}</textarea>`;
  if(p.kind==='calc'&&p.num)h+=`<div class="fq-num"><label class="fq-l" for="${id}-n">Your final number for ${fqPl(p)}${u?`, in ${u}`:''}</label><div class="vl-cin"><input class="vl-in" id="${id}-n" inputmode="decimal" autocomplete="off" spellcheck="false" data-fq-n="${esc(p.label)}" value="${esc(a.n||'')}"${done?' disabled':''}>${u?`<span class="vl-u" aria-hidden="true">${u}</span>`:''}</div></div>`;
  if(!done)h+=`<div class="row fq-act"><button type="button" class="btn primary" data-fq-check="${esc(p.label)}">Check my answer</button></div><p class="fq-msg" role="status">${a.msg?esc(a.msg):''}</p>`;
  else{let nv='';if(p.kind==='calc'&&p.num&&a.ok!==undefined&&a.ok!==null){const lo=fqFmt(p.num.ans-p.num.tol),hi=fqFmt(p.num.ans+p.num.tol);
      nv=a.ok?`<p class="verdict ok">Your number, ${esc(a.n)}${u?' '+u:''}, is in the accepted range (${lo} to ${hi}${u?' '+u:''}). Now check your work against each point below.</p>`:`<p class="verdict no">Your number, ${esc(a.n)}${u?' '+u:''}, is outside the accepted range (${lo} to ${hi}${u?' '+u:''}). Compare your work with the model answer to find where it went off.</p>`;}
    h+=`<div class="fq-fb"><h4 class="fq-gh" tabindex="-1">Score ${fqPl(p)}</h4>${nv}<fieldset class="fq-guide"><legend>Scoring guide. Tick each point your written answer earns, the way an AP reader would.</legend>${(p.guide||[]).map((g,k)=>`<label class="fq-g"><input type="checkbox" data-fq-g="${esc(p.label)}" value="${k}"${(a.k||[]).includes(k)?' checked':''}><span>${g}</span></label>`).join('')}</fieldset>
      <p class="fq-ps" aria-live="polite">You gave yourself ${fqPS(Q,p)} of ${fqPts(n)} for ${fqPl(p)}.</p>
      ${p.model?`<div class="fq-model"><p class="fq-mh">A full-credit answer</p>${p.model}</div>`:''}
      ${p.mistakes&&p.mistakes.length?`<div class="fq-mis"><p class="fq-mh">Common ways to lose points</p><ul>${p.mistakes.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''}
      <div class="row"><button type="button" class="btn" data-fq-redo="${esc(p.label)}">Try this part again</button></div></div>`;}
  return h+'</li>';}
function fqText(sim,f,Q){const d=sim.def,site=(typeof LAB_NAME!=='undefined'&&LAB_NAME)||'Raider Labs',nm=store.get('raider-labs-name')||'',sc=fqScore(f,Q);
  const o=[`${site}: ${rlTx(d.title)}`,`Free response: ${rlTx(f.title)}`,`Name: ${nm.trim()||'(add your name)'}`,`Date: ${new Date().toLocaleString()}`,''];
  f.parts.forEach(p=>{const a=(Q.p&&Q.p[p.label])||{};o.push(`${fqPl(p)} ${rlTx(p.q)}`);
    if(a.n)o.push(`My final number: ${a.n}${p.num&&p.num.unit?' '+p.num.unit:''}`);
    o.push(`My answer: ${(a.t||'').trim()||(p.kind==='sketch'?'(sketch on paper)':'(blank)')}`);if(a.c)o.push(`I scored myself: ${fqPS(Q,p)} of ${fqPP(p)}`);o.push('');});
  o.push(`Self-score so far: ${sc.got} of ${sc.tot} points (${sc.done} of ${sc.n} parts checked)`);return o.join('\n');}
function fqSumHtml(f,Q){const sc=fqScore(f,Q);if(sc.done<sc.n)return '';const nx=f._next;
  return `<div class="fq-sum"><h4 tabindex="-1">Your score: ${sc.got} of ${sc.tot} points</h4><table class="fq-st"><thead><tr><th scope="col">Part</th><th scope="col">Points</th></tr></thead><tbody>${f.parts.map(p=>`<tr><th scope="row">${fqPl(p)}</th><td>${fqPS(Q,p)} of ${fqPP(p)}</td></tr>`).join('')}</tbody><tfoot><tr><th scope="row">Total</th><td>${sc.got} of ${sc.tot}</td></tr></tfoot></table>
    <p class="help">${sc.got===sc.tot?'Full credit. Try the next one under the timer.':'Go back to any part you missed, read the model answer, and press Try this part again to rewrite it.'}</p>
    <div class="row"><button type="button" class="btn primary" data-fq="next">Try another</button></div>${nx?`<p class="help fq-nx">Next up: <b>${nx.f.title}</b>${nx.d!==f._d?` (${nx.d.tab})`:''}</p>`:''}</div>`;}
function renderFRQ(sim,focus){const box=sim.ui.frq,d=sim.def;if(!box||!d.frq)return;const list=fqList(d),S=fqLoad(d.id);S.q=S.q||{};
  const f=list.find(x=>x.id===S.cur);
  if(!f){const rows=list.map(x=>{const Q=S.q[x.id],sc=fqScore(x,Q);const st=sc.done?(sc.done===sc.n?`Done: ${sc.got} of ${sc.tot} points`:`Started: ${sc.done} of ${sc.n} parts checked`):'';
      return `<li><button type="button" class="fq-item" data-fq-open="${esc(x.id)}"><span class="fq-it">${x.title}</span><span class="fq-im"><span class="fq-type">${x.type||'Free response'}</span><span>${fqPts(fqTotal(x))}${x.minutes?` · about ${x.minutes} minutes`:''}</span></span>${st?`<span class="fq-is">${st}</span>`:''}</button></li>`;}).join('');
    box.innerHTML=`<div class="fq-head"><h3 tabindex="-1">Free-response practice</h3><p class="help">${list.length===1?'One question':list.length+' questions'} in the style of the AP exam. Write your answer, check it, then score yourself point by point with the scoring guide, the way AP readers score the exam. Your answers stay in this browser tab. Nothing is sent anywhere.</p></div>${list.length?`<ul class="fq-pick">${rows}</ul>`:'<p class="help">No free-response questions here yet.</p>'}`;
    box.querySelectorAll('[data-fq-open]').forEach(b=>b.addEventListener('click',()=>{const S2=fqLoad(d.id);S2.cur=b.dataset.fqOpen;fqSave(d.id,S2);renderFRQ(sim,'title');}));
    if(focus){const h=box.querySelector('h3');if(h)h.focus({preventScroll:true});window.scrollTo(0,Math.max(0,box.getBoundingClientRect().top+window.scrollY-12));}
    return;}
  const Q=S.q[f.id]=S.q[f.id]||{p:{}};Q.p=Q.p||{};const save=()=>fqSave(d.id,S);
  const i=list.indexOf(f),sc=fqScore(f,Q);f._d=d;f._next=fqNext(sim,f);
  box.innerHTML=`<div class="fq-top"><button type="button" class="linkbtn" data-fq="list">← All free-response questions</button>${list.length>1?`<span class="fq-n">Question ${i+1} of ${list.length}</span>`:''}</div>
    <p class="fq-type">${f.type||'Free response'}</p><h3 class="fq-title" tabindex="-1">${f.title}</h3>
    <p class="fq-meta">${fqPts(sc.tot)}${f.minutes?` · suggested time about ${f.minutes} minutes`:''}</p>
    <div class="fq-bar"><p class="fq-score" aria-live="polite"><b>${sc.got} of ${sc.tot} points</b> so far <span>(${sc.done} of ${sc.n} parts checked)</span></p>${f.minutes?`<div class="fq-timer row">${fqTimerHtml(sim,f)}</div>`:''}</div><p class="fq-tmsg" role="status"></p>
    <div class="fq-stem">${f.stem||''}</div>
    <ol class="fq-parts">${f.parts.map(p=>fqPartHtml(sim,f,p,Q)).join('')}</ol>
    ${f.lab?`<div class="fq-lab"><p>Check your thinking in the simulation once you have written your answers.</p><button type="button" class="btn" data-fq="lab">See it in the lab</button></div>`:''}
    ${fqSumHtml(f,Q)}
    <div class="fq-copy"><p class="help">Teacher assigned this question? Copy your answers and paste them into Canvas. They are kept only until you close this tab.</p>
      <div class="row"><button type="button" class="btn primary" data-fq="copy">Copy for Canvas</button><span class="fq-cmsg" role="status"></span></div>
      <textarea class="vl-in fq-out" rows="10" readonly hidden aria-label="Your answers, ready to paste into Canvas"></textarea></div>
    <div class="row fq-foot"><button type="button" class="btn" data-fq="clear">Clear my answers to this question</button></div>`;
  const part=lb=>f.parts.find(p=>String(p.label)===lb),ans=lb=>(Q.p[lb]=Q.p[lb]||{});
  const upd=()=>{const s=fqScore(f,Q),b=box.querySelector('.fq-score');if(b)b.innerHTML=`<b>${s.got} of ${s.tot} points</b> so far <span>(${s.done} of ${s.n} parts checked)</span>`;
    f.parts.forEach(p=>{const a=Q.p[p.label];if(!a||!a.c)return;const li=[...box.querySelectorAll('.fq-part')][f.parts.indexOf(p)];if(!li)return;const g=li.querySelector('.fq-pg');if(g)g.textContent=fqPS(Q,p)+' of '+fqPP(p);const ps=li.querySelector('.fq-ps');if(ps)ps.textContent=`You gave yourself ${fqPS(Q,p)} of ${fqPts(fqPP(p))} for ${fqPl(p)}.`;});
    const old=box.querySelector('.fq-sum');if(old){const t=document.createElement('div');t.innerHTML=fqSumHtml(f,Q);const nw=t.firstElementChild;if(nw){old.replaceWith(nw);bindNext();}}};
  box.querySelectorAll('[data-fq-t]').forEach(t=>t.addEventListener('input',()=>{ans(t.dataset.fqT).t=t.value;save();}));
  box.querySelectorAll('[data-fq-n]').forEach(t=>{t.addEventListener('input',()=>{const a=ans(t.dataset.fqN);a.n=t.value;a.msg='';save();});
    t.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const b=box.querySelector(`[data-fq-check="${CSS.escape(t.dataset.fqN)}"]`);if(b)b.click();}});});
  box.querySelectorAll('[data-fq-check]').forEach(b=>b.addEventListener('click',()=>{const lb=b.dataset.fqCheck,p=part(lb),a=ans(lb),li=b.closest('.fq-part');
    const ta=li.querySelector('textarea');if(ta)a.t=ta.value;
    if(p.kind==='calc'&&p.num){const inp=li.querySelector('[data-fq-n]'),u=p.num.unit||'';a.n=(inp.value||'').trim();const r=fqParseNum(a.n,u),msg=li.querySelector('.fq-msg');
      if(r.err){a.msg=r.err==='empty'?`Type your final number first${u?`, in ${u}`:''}.`:r.err==='unit'?(u?`This box takes the number in ${u}, and the unit is already filled in. You typed “${r.rest}” after the number. Convert to ${u} if you need to, then type just the number.`:`Type just the number. This answer has no unit.`):`That is not a number this box can read. Type it like 2.45, -3.1 or 4.2e-3${u?`, in ${u}`:''}.`;
        save();msg.textContent=a.msg;inp.setAttribute('aria-invalid','true');inp.focus();return;}
      inp.removeAttribute('aria-invalid');a.v=r.v;a.ok=Math.abs(r.v-p.num.ans)<=p.num.tol+1e-9;}
    a.c=true;a.k=a.k||[];a.msg='';save();renderFRQ(sim,'part:'+lb);}));
  box.querySelectorAll('[data-fq-g]').forEach(c=>c.addEventListener('change',()=>{const a=ans(c.dataset.fqG),k=+c.value;a.k=(a.k||[]).filter(x=>x!==k);if(c.checked)a.k.push(k);a.k.sort((x,y)=>x-y);save();upd();}));
  box.querySelectorAll('[data-fq-redo]').forEach(b=>b.addEventListener('click',()=>{const a=ans(b.dataset.fqRedo);a.c=false;a.k=[];a.ok=null;save();renderFRQ(sim,'input:'+b.dataset.fqRedo);}));
  const act=(k,fn)=>{const b=box.querySelector(`[data-fq=${k}]`);if(b)b.addEventListener('click',fn);};
  act('list',()=>{S.cur=null;save();renderFRQ(sim,true);});
  act('lab',()=>fqOpenLab(sim,f));
  act('copy',()=>{box.querySelectorAll('[data-fq-t]').forEach(t=>{ans(t.dataset.fqT).t=t.value;});box.querySelectorAll('[data-fq-n]').forEach(t=>{ans(t.dataset.fqN).n=t.value;});save();
    const m=box.querySelector('.fq-cmsg');cvCopy(fqText(sim,f,Q),box.querySelector('.fq-out'),x=>{if(m)m.textContent=x;},true);});
  const clr=box.querySelector('[data-fq=clear]');if(clr)clr.addEventListener('click',()=>{if(!clr._arm){clr._arm=true;clr.textContent='Press again to clear every answer to this question';clearTimeout(clr._h);clr._h=setTimeout(()=>{clr._arm=false;clr.textContent='Clear my answers to this question';},5000);return;}
    delete S.q[f.id];save();if(sim.fqT&&sim.fqT.id===f.id)sim.fqT=null;renderFRQ(sim,'title');});
  const bindNext=()=>{const b=box.querySelector('[data-fq=next]');if(b&&!b._on){b._on=true;b.addEventListener('click',()=>fqGo(sim,f));}};bindNext();
  act('tstart',()=>{sim.fqT={id:f.id,end:Date.now()+f.minutes*60000,left:f.minutes*60000,run:true};fqTimerRun();fqTimerPaint(sim,f,'tpause');});
  act('tpause',()=>{const T=sim.fqT;if(!T)return;if(T.run){T.left=Math.max(0,T.end-Date.now());T.run=false;}else{T.end=Date.now()+T.left;T.run=true;fqTimerRun();}fqTimerPaint(sim,f,'tpause');});
  act('tstop',()=>{sim.fqT=null;fqTimerPaint(sim,f,'tstart');});
  if(focus){let t=null;if(focus==='title')t=box.querySelector('.fq-title');else if(typeof focus==='string'&&focus.indexOf('part:')===0){const li=[...box.querySelectorAll('.fq-part')][f.parts.findIndex(p=>String(p.label)===focus.slice(5))];t=li&&li.querySelector('.fq-gh');}
    else if(typeof focus==='string'&&focus.indexOf('input:')===0){const li=[...box.querySelectorAll('.fq-part')][f.parts.findIndex(p=>String(p.label)===focus.slice(6))];t=li&&li.querySelector('textarea');}
    if(t){t.focus({preventScroll:true});const r=t.getBoundingClientRect();if(r.top<0||r.bottom>window.innerHeight)window.scrollTo(0,Math.max(0,r.top+window.scrollY-(focus==='title'?60:90)));}
    else window.scrollTo(0,Math.max(0,box.getBoundingClientRect().top+window.scrollY-12));}}
function fqTimerPaint(sim,f,focusK){const w=sim.ui.frq.querySelector('.fq-timer');if(!w)return;w.innerHTML=fqTimerHtml(sim,f);const m=sim.ui.frq.querySelector('.fq-tmsg');if(m)m.textContent='';
  const b=(k,fn)=>{const x=w.querySelector(`[data-fq=${k}]`);if(x)x.addEventListener('click',fn);};
  b('tstart',()=>{sim.fqT={id:f.id,end:Date.now()+f.minutes*60000,left:f.minutes*60000,run:true};fqTimerRun();fqTimerPaint(sim,f,'tpause');});
  b('tpause',()=>{const T=sim.fqT;if(!T)return;if(T.run){T.left=Math.max(0,T.end-Date.now());T.run=false;}else{T.end=Date.now()+T.left;T.run=true;fqTimerRun();}fqTimerPaint(sim,f,'tpause');});
  b('tstop',()=>{sim.fqT=null;fqTimerPaint(sim,f,'tstart');});
  if(sim.fqT&&sim.fqT.left<=0){const p=w.querySelector('[data-fq=tpause]');if(p)p.hidden=true;}
  const x=w.querySelector(`[data-fq=${focusK}]`)||w.querySelector('button');if(x)x.focus();}
function fqGo(sim,f){const nx=f._next||fqNext(sim,f);if(!nx||!nx.f)return;const S=fqLoad(nx.d.id);S.cur=nx.f.id;fqSave(nx.d.id,S);
  if(nx.d===sim.def){renderFRQ(sim,'title');return;}const ns=sims[nx.d.id];if(ns)ns.fqFocus=true;location.hash='#'+nx.d.hash+'@frq';}
function fqOpenLab(sim,f){if(f.kind==='ap'&&('ap' in LV)&&level!=='ap'&&setLevelFn)setLevelFn('ap');const L=f.lab,base={};(sim.def.controls||[]).forEach(c=>base[c.id]=c.def);BL.setValues(sim,Object.assign(base,L.set||{}));BL.reset(sim);restoreVisibility(sim);
  sim.ui.sec.classList.add('fq-see');setRunning(sim,true);
  if(L.act){const a=(sim.def.actions||[]).find(x=>x.id===L.act);if(a)a.run(sim);}
  const n=sim.ui.fqNote;n.innerHTML=`<p><b>Set up for you.</b> ${L.look||''}</p><button type="button" class="btn" data-fq="back">Back to the question</button>`;
  n.querySelector('[data-fq=back]').addEventListener('click',()=>{sim.ui.sec.classList.remove('fq-see');const b=sim.ui.frq.querySelector('[data-fq=lab]');if(b)b.focus({preventScroll:true});window.scrollTo(0,Math.max(0,(b||sim.ui.frq).getBoundingClientRect().top+window.scrollY-80));});
  window.dispatchEvent(new Event('resize'));updateReadouts(sim);drawGraph(sim);n.querySelector('button').focus({preventScroll:true});window.scrollTo(0,Math.max(0,n.getBoundingClientRect().top+window.scrollY-8));}
BL.frq={parse:fqParseNum,load:fqLoad,score:fqScore,openLab:fqOpenLab,list:fqList};

const unitFor=(cid,i)=>{const c=(BL.COURSES||[]).find(x=>x.id===cid),u=c&&c.units[+i];return u?{c,u,i:+i,id:'u-'+cid+'-'+i}:null;};
const finalFor=(cid,k)=>{const c=(BL.COURSES||[]).find(x=>x.id===cid),f=c&&c.finals&&c.finals[+k];if(!f)return null;const ids=[],from={};(f.units||[]).forEach(e=>{const i=Array.isArray(e)?e[0]:e,only=Array.isArray(e)?e[1]:null,u=c.units[i];if(u)u.ids.forEach(id=>{if((!only||only.includes(id))&&!ids.includes(id)){ids.push(id);from[id]=u;}});});return {c,u:{n:f.n||'Final review',t:f.t,note:f.note,ids,from},i:'f'+k,id:'f-'+cid+'-'+k,final:true};};
function parseUnit(id){let m=/^u-(.+)-(\d+)$/.exec(id||'');if(m)return unitFor(m[1],m[2]);m=/^f-(.+)-(\d+)$/.exec(id||'');return m?finalFor(m[1],m[2]):null;}
function unitTools(U){const L=linkList(U.u.ids);return U.final?L.filter(d=>toolSteps(d,U).length):L;}
function toolSteps(d,U){const s=[];if(U&&U.final){if(d.learn&&(d.challenges||d.review))s.push(['test','Test yourself']);else if(d.review)s.push(['review','Review questions']);if(d.frq)s.push(['frq','Free-response practice']);return s;}if(d.learn){s.push(['guided','Learn it']);if(d.challenges||d.review)s.push(['test','Test yourself']);}else{if(d.tour&&d.tour.length)s.push(['guided','Guided walkthrough']);if(d.review)s.push(['review','Review questions']);}if(d.frq)s.push(['frq','Free-response practice']);if(!s.length)s.push(['lab','Full lab']);return s;}
function unitPath(U){const out=[];unitTools(U).forEach(d=>toolSteps(d,U).forEach(([m,l])=>out.push({d,m,l})));return out;}
const unitUrl=(d,m,U)=>'#'+d.hash+'@'+m+'@'+U.id;
const seenKey=()=>LAB_KEY+'-unit-seen';
function seenLoad(){try{return JSON.parse(store.get(seenKey())||'{}')||{};}catch(e){return {};}}
function renderPathbar(sim,ctx,mode){const bar=sim.ui.sec.querySelector('.pathbar');if(!bar)return;const U=parseUnit(ctx);if(!U){bar.hidden=true;bar.innerHTML='';return;}
  const path=unitPath(U),n=path.findIndex(p=>p.d===sim.def&&p.m===mode),nx=n>=0?path[n+1]:path[0];
  const seen=seenLoad();seen[sim.def.id+'@'+mode]=1;store.set(seenKey(),JSON.stringify(seen));
  bar.innerHTML=`<a class="pb-back" href="#${U.id}">← ${U.final?'Final review':'Unit path'}</a><span class="pb-t">${U.c.name}, ${U.u.n||'Unit'}${n>=0?` · Step ${n+1} of ${path.length}`:''}</span>${n>=0&&n===path.length-1?`<a class="btn primary" href="#${U.id}">Finish</a>`:nx?`<a class="btn primary" href="${unitUrl(nx.d,nx.m,U)}">Next step →</a>`:''}`;bar.hidden=false;}
function canvasSteps(what,copyWord,img5){return `<ol class="emb-steps">
  <li><b>Copy the embed code</b> with the red button above.</li>
  <li>In Canvas, open the page (or assignment or discussion) and click <b>Edit</b>.<img src="img/canvas-embed-1.jpg" alt="A Canvas page with the Edit button outlined" loading="lazy" width="800" height="300"></li>
  <li>Click where you want ${what} in the text, then open <b>Insert</b> and choose <b>Embed</b>.<img src="img/canvas-embed-2.jpg" alt="The Canvas editor's Insert menu with Embed outlined" loading="lazy" width="800" height="460"></li>
  <li>Paste the code into the <b>Embed Code</b> box and click <b>Submit</b>.<img src="img/canvas-embed-3.jpg" alt="Canvas's Embed box with the code pasted in and Submit outlined" loading="lazy" width="800" height="430"></li>
  <li>Scroll down and click <b>Save</b> (or <b>Save &amp; Publish</b>). Students now see ${what} right in the page.<img src="img/canvas-embed-4.jpg" alt="The bottom of the Canvas editor with the Save button outlined" loading="lazy" width="800" height="220"></li><li>${copyWord}${img5?'<img src="img/canvas-embed-5.jpg" alt="A published Canvas page with the projectile tool embedded" loading="lazy" width="800" height="701">':''}</li></ol>`;}
let unitEl=null,curUnit=null;
function renderUnit(U){curUnit=U;const tools=unitTools(U),seen=seenLoad();let stepN=0;
  const rows=tools.map(d=>{const steps=toolSteps(d,U).map(([m,l])=>{stepN++;const ok=!!seen[d.id+'@'+m];let extra='';if(m==='review'){const list=(d.review.questions||[]).filter(q=>atLeast(q.lvl)),a=rvLoad(d.id),did=list.filter(q=>a[q.id]&&a[q.id].done).length,got=list.filter(q=>a[q.id]&&a[q.id].ok).length;extra=did?` <span class="u-score">${got} of ${list.length} right</span>`:` <span class="u-score">${list.length} questions</span>`;}
      if(m==='frq'){const L=fqList(d),S=fqLoad(d.id),q=S.q||{};let got=0,tot=0,done=0;L.forEach(f=>{const sc=fqScore(f,q[f.id]);tot+=sc.tot;if(sc.done){done++;got+=sc.got;}});extra=done?` <span class="u-score">${got} points so far</span>`:` <span class="u-score">${L.length} question${L.length===1?'':'s'}, ${tot} points</span>`;}
      return `<a class="u-step${ok?' seen':''}" href="${unitUrl(d,m,U)}"><span class="u-n" aria-hidden="true">${ok?'✓':stepN}</span><span>${l}${extra}${ok?'<span class="vh"> (opened)</span>':''}</span></a>`;}).join('');
    const lab=U.final||toolSteps(d,U).some(s=>s[0]==='lab')?'':`<a class="u-opt" href="${unitUrl(d,'lab',U)}">Full lab (optional)</a>`;
    return `<li class="u-tool">${U.final&&U.u.from[d.id]?`<p class="u-from">${U.u.from[d.id].n||''}${U.u.from[d.id].n?': ':''}${U.u.from[d.id].t}</p>`:''}<h3>${d.tab}</h3><p>${d.card||''}</p><div class="u-steps">${steps}</div>${lab}</li>`;}).join('');
  const lessons=(U.u.links||[]).map(x=>`<li><a href="${x.href}" target="_blank" rel="noopener">${x.title} ↗</a></li>`).join('');
  const seenUrl={},ap=[];tools.forEach(d=>{((d.review&&d.review.ap)||[]).forEach(a=>{if(!seenUrl[a.url+a.title]){seenUrl[a.url+a.title]=1;ap.push(a);}});});
  const total=stepN;
  unitEl.innerHTML=`<a class="u-back" href="#path-${U.c.id}">← All ${U.c.name} units</a><p class="eyebrow">${U.c.name}${U.u.n?' · '+U.u.n:''}</p><h2>${U.u.t}</h2>
  <p class="lede">${U.final?`${tools.length} tools, ${total} practice sets, in the order your class covered them.`:`${total} steps, in order. Finish each one, then press <b>Next step</b> to move on.`}</p>
  ${U.final?`<div class="u-missed"><b>Studying for the final?</b> Work down the list, or jump to the units you feel least sure about. Every set has worked answers, and <b>See it in the lab</b> rebuilds a question in the simulation. ${U.u.note||''} This covers the Raider Labs tools only, so use your teacher’s study guide too.</div>`:`<div class="u-missed"><b>Missed class?</b> Start at step 1 and work down. This covers the tools for the unit, not everything your teacher did in class, so still check Canvas for notes and assignments.</div>`}
  ${lessons?`<div class="u-lessons"><h3>Start with the lesson</h3><ul>${lessons}</ul></div>`:''}
  <ol class="u-tools">${rows}</ol>${apLinksHtml(ap,'',atLeast('ap'))}
  <details class="about embed-box"><summary>Put this unit path in Canvas</summary><div class="about-b u-emb"></div></details>
  <p class="help u-note">Checkmarks and scores stay on this device. <button type="button" class="linkbtn" data-u="clear">Clear my checkmarks</button></p>`;
  const clr=unitEl.querySelector('[data-u=clear]');if(clr)clr.addEventListener('click',()=>{store.del(seenKey());renderUnit(U);});
  buildUnitEmbed(U);}
function buildUnitEmbed(U){const box=unitEl.querySelector('.u-emb');if(!box||EMBED)return;const base=location.href.split('#')[0].split('?')[0].replace(/index\.html$/,'');
  box.innerHTML=`<p>Put this whole unit path on a Canvas page, for example on your absent-work page. Students use it with no login, and nothing they do leaves their device.</p>
  <div class="emb-opts"><label>Detail <select class="sel" data-e="level"><option value="">Students choose (starts at Big picture)</option><option value="bio">Big picture</option><option value="honors">Closer look</option><option value="ap">Deep dive</option></select></label><label>Height <select class="sel" data-e="h"><option value="1150">Tall (1150 px)</option><option value="900">Standard (900 px)</option></select></label></div>
  <label class="emb-l" for="u-embcode">Embed code</label><textarea class="emb-code" id="u-embcode" readonly rows="3"></textarea>
  <div class="row"><button type="button" class="btn primary" data-e="copy">Copy embed code</button><button type="button" class="btn" data-e="copylink">Copy link</button><a class="btn" data-e="open" target="_blank" rel="noopener">Preview the embed</a><span class="toast emb-toast" hidden></span></div>
  ${canvasSteps('the unit path','Done. Students see the path right on the page, without the site header. The screenshots show a tool page, and the steps are the same.',false)}
  <p class="help">Prefer a link? In a module, add an <b>External URL</b> with the copied link and tick <b>Load in a new tab</b>.</p>`;
  const get=k=>box.querySelector(`[data-e=${k}]`),code=box.querySelector('.emb-code');let url='';
  const upd=()=>{const q=new URLSearchParams();q.set('embed','1');if(get('level').value)q.set('level',get('level').value);url=base+'?'+q.toString()+'#'+U.id;code.value=`<iframe src="${url}" title="${(U.u.t||'').replace(/"/g,'&quot;')} · ${LAB_NAME}" width="100%" height="${get('h').value}" style="border:0;max-width:1100px" allow="fullscreen" loading="lazy"></iframe>`;get('open').href=url;};
  ['level','h'].forEach(k=>get(k).addEventListener('change',upd));upd();
  const toast=box.querySelector('.emb-toast'),say=m=>{toast.textContent=m;toast.hidden=false;clearTimeout(toast._h);toast._h=setTimeout(()=>{toast.hidden=true;},2400);};
  const copy=(t,ok)=>{const fb=()=>{code.focus();code.select();say('Selected. Press Ctrl+C to copy');};try{navigator.clipboard.writeText(t).then(()=>say(ok),fb);}catch(e){fb();}};
  get('copy').addEventListener('click',()=>copy(code.value,'Embed code copied'));get('copylink').addEventListener('click',()=>copy(url,'Link copied'));}

/* ---------- router, landing page, loop ---------- */
let homeEl,simsEl,jumpEl,backEl;
function ensureBuilt(id){const sim=sims[id];if(sim.ui.sec)return sim;simsEl.appendChild(buildSim(sim));resetSim(sim);applyLevel(sim);buildModebar(sim);setMode(sim,(QMODE&&MODES.includes(QMODE)?QMODE:null)||store.get(modeKey(sim))||(hasGuide(sim)?'guided':'lab'));buildEmbed(sim);return sim;}
function show(hash){const hp=(hash||'').split('@');hash=hp[0];const qm=hp[1],qc=hp[2];if(unitEl){unitEl.hidden=true;}curUnit=null;
  const UQ=parseUnit(hash);if(UQ){active=null;homeEl.hidden=true;backEl.hidden=false;jumpEl.value='';DEFS.forEach(d=>{if(sims[d.id].ui.sec)sims[d.id].ui.sec.hidden=true;});renderUnit(UQ);unitEl.hidden=false;document.title=UQ.u.t+' · '+LAB_NAME;window.scrollTo(0,0);return;}
  if(hash&&/^c-/.test(hash)&&(BL.COURSES||[]).some(c=>c.id===hash.slice(2))&&!DEFS.some(d=>d.hash===hash))hash='path-'+hash.slice(2);
  if(hash&&hash.indexOf('path-')===0){const id=hash.slice(5);if((BL.COURSES||[]).some(c=>c.id===id)||id==='topic'){browse=id;store.set(LAB_KEY+'-browse',browse);buildHome();}hash='';}
  const def=DEFS.find(d=>d.hash===hash);
  if(!def){active=null;homeEl.hidden=false;backEl.hidden=true;jumpEl.value='';DEFS.forEach(d=>{if(sims[d.id].ui.sec)sims[d.id].ui.sec.hidden=true;});document.title=LAB_NAME;drawThumbs();return;}
  const sim=ensureBuilt(def.id);if(qm&&MODES.includes(qm))setMode(sim,qm);renderPathbar(sim,qc,sim.mode);active=sim;homeEl.hidden=true;backEl.hidden=false;jumpEl.value=def.hash;renderRelated(sim);
  DEFS.forEach(d=>{if(sims[d.id].ui.sec)sims[d.id].ui.sec.hidden=d.id!==def.id;});document.title=def.tab+' · '+LAB_NAME;
  window.scrollTo(0,0);if(sim.fqFocus){sim.fqFocus=false;const t=sim.mode==='frq'&&sim.ui.frq&&sim.ui.frq.querySelector('.fq-title');if(t)t.focus({preventScroll:true});}requestAnimationFrame(()=>{updateReadouts(sim);drawGraph(sim);});}
function linkList(ids){return (ids||[]).map(id=>DEFS.find(d=>d.id===id||d.hash===id)).filter(Boolean);}
function renderRelated(sim){const box=sim.ui.sec.querySelector('.related');if(!box)return;const d=sim.def;
  const back=linkList(d.prereq),fwd=linkList(d.next),also=DEFS.filter(x=>x!==d&&(x.prereq||[]).includes(d.id)&&!(d.next||[]).includes(x.id));
  const nextAll=fwd.concat(also);let h='';
  if(back.length)h+=`<p class="rel-row"><span class="rel-l">Start with</span>${back.map(x=>`<a class="chip" href="#${x.hash}">${x.tab}</a>`).join('')}</p>`;
  if(nextAll.length)h+=`<p class="rel-row"><span class="rel-l">Go further</span>${nextAll.map(x=>`<a class="chip${x.apUnit===FURTHER?' adv':''}" href="#${x.hash}">${x.tab}</a>`).join('')}</p>`;
  box.innerHTML=h;box.hidden=!h;}
const thumbSims={};const thumbQueue=[];let thumbBusy=false;let thumbObs=null;
function thumbFor(d){let s=thumbSims[d.id];if(s)return s;s=makeSim(d);resetSim(s);if(d.thumbSetup)d.thumbSetup(s);thumbSims[d.id]=s;
  const LH=Math.round(800/(d.aspect||16/9));thumbCanvas.width=800;thumbCanvas.height=LH;const ctx=thumbCanvas.getContext('2d');const n=d.thumbFrames!==undefined?d.thumbFrames:24;
  for(let i=0;i<n;i++){if(!d.timeless){let dt=0.05*(d.timeScale||1);while(dt>1e-12){const h=Math.min(dt,d.dtMax||0.01);d.step(s,h);s.t+=h;dt-=h;}}else if(d.animated&&d.step){d.step(s,0.05);s.t+=0.05;}s.vt+=0.05;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,800,LH);ctx.save();d.draw(s,ctx,0.05,1.3,s.vt);ctx.restore();}
  return s;}
function paintThumb(cv){const d=DEFS.find(x=>x.id===cv.dataset.sim);if(!d)return;try{const s=thumbFor(d);const LH=Math.round(800/(d.aspect||16/9));thumbCanvas.width=800;thumbCanvas.height=LH;
  const ctx=thumbCanvas.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,800,LH);ctx.save();d.draw(s,ctx,0,1.3,s.vt);ctx.restore();
  const w=cv.clientWidth||300,h=w*9/16;fit(cv,w,h);const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
  const cropH=Math.min(LH,450),sy=(LH-cropH)/2;c.drawImage(thumbCanvas,0,sy,800,cropH,0,0,cv.width,cv.height);cv.dataset.painted='1';}catch(e){console.warn('thumb '+d.id,e);}}
function pumpThumbs(){if(thumbBusy)return;thumbBusy=true;const go=()=>{const cv=thumbQueue.shift();if(!cv){thumbBusy=false;return;}if(cv.isConnected&&!homeEl.hidden)paintThumb(cv);setTimeout(go,0);};go();}
function drawThumbs(force){const cvs=[...document.querySelectorAll('canvas.thumb')];
  if(!thumbObs&&'IntersectionObserver' in window){thumbObs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting&&(!e.target.dataset.painted||e.target._force)){e.target._force=false;thumbQueue.push(e.target);}});pumpThumbs();},{rootMargin:'300px'});}
  cvs.forEach(cv=>{if(force){cv.dataset.painted='';}if(thumbObs){thumbObs.unobserve(cv);thumbObs.observe(cv);}else{thumbQueue.push(cv);}});if(!thumbObs)pumpThumbs();}
const thumbCanvas=document.createElement('canvas');
let browse=store.get(LAB_KEY+'-browse')||'topic';
function sortSec(list,u){const ord=(BL.TOPIC_ORDER||{})[u]||[];const ix=d=>{const i=ord.indexOf(d.id);return i<0?1000+(d.order||0):i;};return list.slice().sort((a,b)=>ix(a)-ix(b));}
function card(d){return `<a class="card${d.apUnit===FURTHER?' adv':''}" href="#${d.hash}"><canvas class="thumb" data-sim="${d.id}" aria-hidden="true"></canvas><span class="card-b"><span class="card-t">${d.tab}</span><span class="card-d">${d.card||''}</span>${d.credit?`<span class="card-by">By ${d.credit.short||d.credit.name}</span>`:''}${d.frq?`<span class="tags">${d.kind?`<span class="kind">${d.kind}</span>`:''}<span class="kind fq-tag">Free response</span></span>`:d.kind?`<span class="kind">${d.kind}</span>`:''}</span></a>`;}
/* A card that links to another site (e.g. a sister lab): {href,title,text,kind,label} */
function extCard(x){return `<a class="card adv ext${x.lesson?' lesson':''}" href="${x.href}"${x.lesson?' target="_blank" rel="noopener"':''}><span class="thumb ext-thumb" aria-hidden="true"><span>${x.label||x.title}</span></span><span class="card-b"><span class="card-t">${x.title} ↗</span><span class="card-d">${x.text||''}</span>${x.kind?`<span class="kind">${x.kind}</span>`:''}</span></a>`;}
function fqUnitLinks(list,cid,i){const L=list.filter(d=>d.frq&&fqList(d).length);if(!L.length)return '';
  return `<p class="unit-frq"><span class="unit-frq-l">Free-response practice</span>${L.map(d=>{const n=fqList(d).length;return `<a class="chip" href="#${d.hash}@frq@u-${cid}-${i}">${d.tab}${n>1?` (${n})`:''}</a>`;}).join('')}</p>`;}
function buildHome(){const units=document.getElementById('units');units.innerHTML='';const courses=BL.COURSES||[];
  const bw=document.getElementById('browse');
  if(bw){bw.innerHTML=['<button type="button" data-b="topic">By topic</button>'].concat(courses.map(c=>`<button type="button" data-b="${c.id}">${c.name}</button>`)).join('');
    bw.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.b===browse));b.onclick=()=>{browse=b.dataset.b;store.set(LAB_KEY+'-browse',browse);buildHome();drawThumbs();};});}
  const course=courses.find(c=>c.id===browse);
  if(course){const intro=el('p',{class:'lede course-lede'},course.blurb||'');units.appendChild(intro);if((course.finals||[]).length){const fb=el('div',{class:'finals-row'});fb.innerHTML=course.finals.map((f,k)=>`<a class="unit-go final-go" href="#f-${course.id}-${k}">${f.t} →</a>`).join('');units.appendChild(fb);}
    course.units.forEach((u,i)=>{const list=linkList(u.ids),ext=u.links||[];if(!list.length&&!ext.length)return;const sec=el('section',{class:'unit'});
      sec.innerHTML=`<h3 class="unit-h"><span class="unit-n">${u.n||('Step '+(i+1))}</span> ${u.t}</h3>${u.note?`<p class="unit-note">${u.note}</p>`:''}${list.length?`<a class="unit-go" href="#u-${course.id}-${i}">Walk through this unit →</a>`:''}${fqUnitLinks(list,course.id,i)}<div class="cards">${ext.map(extCard).join('')}${list.map(card).join('')}</div>`;units.appendChild(sec);});
    const adv=linkList(course.further),ext=course.furtherLinks||[];if(adv.length||ext.length){const sec=el('section',{class:'unit further'});sec.innerHTML=`<h3 class="unit-h"><span class="unit-n">Go further</span> For students who want more</h3><p class="unit-note">Optional tools that go past what class time allows.</p><div class="cards">${adv.map(card).join('')}${ext.map(extCard).join('')}</div>`;units.appendChild(sec);}}
  else{const groups={};DEFS.forEach(d=>{(groups[d.apUnit]=groups[d.apUnit]||[]).push(d);});
    SECTIONS.forEach(u=>{const list=sortSec(groups[u]||[],u);if(!list.length)return;
      const sec=el('section',{class:'unit'+(u===FURTHER?' further':'')});sec.innerHTML=`<h3 class="unit-h"><span class="unit-n">${UNITS[u]&&UNIT_PREFIX?UNIT_PREFIX+' '+u:''}</span> ${secName(u)}</h3>${u===FURTHER?'<p class="unit-note">Optional, advanced tools for students who want to go past what class time allows.</p>':''}<div class="cards">${list.map(card).join('')}</div>`;units.appendChild(sec);});}
  const groups={};DEFS.forEach(d=>{(groups[d.apUnit]=groups[d.apUnit]||[]).push(d);});
  jumpEl.innerHTML='<option value="">All simulations</option>'+SECTIONS.map(u=>{const list=sortSec(groups[u]||[],u);if(!list.length)return '';return `<optgroup label="${secLabel(u)}">${list.map(d=>`<option value="${d.hash}">${d.tab}</option>`).join('')}</optgroup>`;}).join('');}

BL.start=function(){
  if(EMBED)document.documentElement.classList.add('embed');
  homeEl=document.getElementById('home');simsEl=document.getElementById('sims');jumpEl=document.getElementById('jump');backEl=document.getElementById('back');
  DEFS.forEach(d=>{applyPractical(d);applyLearn(d);if(REVIEWS[d.id])d.review=REVIEWS[d.id];if(FRQS[d.id]&&FRQS[d.id].length)d.frq=FRQS[d.id];sims[d.id]=makeSim(d);});
  unitEl=el('section',{id:'unitpage',class:'unitpage'});unitEl.hidden=true;simsEl.parentNode.insertBefore(unitEl,simsEl);
  readPal();buildHome();
  const lvlBtns=[...document.querySelectorAll('#lvl button')];
  const setLevel=l=>{level=l;store.set(LAB_KEY+'-level',l);lvlBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.l===l)));DEFS.forEach(d=>{if(sims[d.id].ui.sec)applyLevel(sims[d.id]);});if(active){updateReadouts(active);drawGraph(active);}if(curUnit)renderUnit(curUnit);};
  setLevelFn=setLevel;BL.setLevel=setLevel;
  lvlBtns.forEach(b=>b.addEventListener('click',()=>setLevel(b.dataset.l)));setLevel(level);
  const vlFlush=()=>{DEFS.forEach(d=>{const s=sims[d.id];if(s&&s.vlab)vlSave(s);});};window.addEventListener('pagehide',vlFlush);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')vlFlush();});
  jumpEl.addEventListener('change',()=>{location.hash=jumpEl.value?'#'+jumpEl.value:'#home';});
  backEl.addEventListener('click',e=>{e.preventDefault();location.hash='#home';});
  window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
  const repaint=()=>{readPal();if(active)drawGraph(active);else drawThumbs(true);};
  if(window.matchMedia)window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',repaint);
  new MutationObserver(repaint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
  let rT;window.addEventListener('resize',()=>{clearTimeout(rT);rT=setTimeout(()=>{if(!active)drawThumbs(true);else drawGraph(active);},150);});
  show(location.hash.slice(1));
  let last=performance.now(),acc=0;
  function frame(now){const rdt=Math.max(0,Math.min(0.05,(now-last)/1000));last=now;const sim=active;
    if(sim){const d=sim.def;const stepping=sim.stepLeft>0;if(stepping)sim.stepLeft-=rdt;const runs=(sim.running||stepping)&&(!d.timeless||d.animated);
      if(runs&&!d.timeless){let dt=rdt*(d.timeScale||1)*sim.speed;while(dt>1e-12){const h=Math.min(dt,d.dtMax||0.01);d.step(sim,h);sim.t+=h;dt-=h;}challengeTick(sim);sample(sim);}
      else if(runs&&d.timeless&&d.step){d.step(sim,rdt*sim.speed);sim.t+=rdt*sim.speed;challengeTick(sim);}
      else if(d.timeless){sim.t+=rdt;challengeTick(sim);}
      const vdt=(sim.running||stepping||d.timeless)?rdt*sim.speed:0;sim.vt+=vdt;drawStageTo(sim,sim.ui.stage,vdt);
      if(sim.game){gameTick(sim);}
      acc+=rdt;if(acc>0.1){acc=0;updateReadouts(sim);if(sim.mode!=='vlab'&&(sim.gmode==='live'||d.timeless))drawGraph(sim);if(sim.game)gameClock(sim);}}
    requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
};
})();
