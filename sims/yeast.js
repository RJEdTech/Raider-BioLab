(function(){
'use strict';
const {clamp,rr,txt,PAL,axes,legend}=BioLab.h;

/* Yeast balloon lab: five sealed flasks of yeast, each with a different sugar (or none).
   The CO2 the yeast give off fills a balloon. Split out of the glycolysis tool on Nov 20, 2026 (Paul Stearman's request),
   so it is its own lab with its own guide sheet.
   Nov 30, 2026: amounts now follow Paul's Lactase Demo Student Guide exactly (20 mL yeast solution + 50 mL water +
   15 g sugar per flask, lactase = 1 Lact-Aid pill), and the demo itself is a virtual lab (labs: LAB_LD). */
const SUG={glu:{l:'Glucose',f:1,lag:3},suc:{l:'Sucrose',f:0.85,lag:6},lac:{l:'Lactose',f:0.03,lag:6},lacz:{l:'Lactose + lactase',f:0.85,lag:9,S:7.5},none:{l:'Water only',f:0,lag:3,S:0}};
/* lacz: one Lact-Aid pill splits the 15 g of lactose into glucose + galactose over the first several minutes (the longer lag).
   Baker's yeast ferment the glucose half at once; galactose needs GAL genes switched on (hours), so in a class period
   only the glucose half (~7.5 g) is usable. With 15 g in every flask, sugar never runs short in an hour, so the
   lactase balloon ends close to the sucrose balloon, as in Paul's photo of the real demo. */
const FLASK=['glu','suc','lac','lacz','none'],BCOL={glu:'#f2c12e',suc:'#2f8fd8',lac:'#ec6fa8',lacz:'#8a4fc8',none:'#26262b'},BTXT={glu:'#3a2a00',suc:'#fff',lac:'#3a0d22',lacz:'#fff',none:'#fff'};
const yT=T=>Math.pow(2,(T-30)/10)/(1+Math.exp((T-45)/2.5));
const SUGAR_G=15;

function newYeast(){const y={};for(const k in SUG)y[k]={V:0,S:SUG[k].S!==undefined?SUG[k].S:SUGAR_G,rate:0};return y;}
/* one step of fermentation for one flask; t = minutes since the balloons went on, nz = per-flask variation */
function ferment(f,sg,T,t,dt,nz){const r=12*yT(T)*sg.f*(nz||1)*f.S/(f.S+0.5)*(1-Math.exp(-t/sg.lag));f.rate=Math.max(0,r);f.V+=f.rate*dt;f.S=Math.max(0,f.S-f.rate*dt*0.004);}

/* ---------- Virtual lab: Paul Stearman's Lactase Demo ----------
   Bench state (sim.vlab.bench, saved with the notebook): yeast, sugar, pill, on (balloons on), t (min since balloons on), att, last.
   sim.st.B = {kind:'ld', nz:[5], stopped, hold}. The stopwatch pauses at 30 min for the readings. */
const LD_T=30,LD_MAX=60,INFL=60; // a balloon "stands up" above about 60 mL of gas
const isLD=sim=>!!(sim.vlab&&sim.vlab.lab&&sim.vlab.lab.id==='lactase-demo');
const ldB=sim=>sim.st&&sim.st.B&&sim.st.B.kind==='ld'?sim.st.B:null;
/* which sugar each flask really acts like on the bench: flask 4 without its pill is just lactose */
const ldSug=(b,key)=>key==='lacz'&&!b.pill?SUG.lac:SUG[key];
function ldNoise(sim){const b=sim.vlab.bench,r=sim.vlab.rng(1000+(b.att||0));return FLASK.map(()=>Math.exp(0.12*((r()+r()+r())-1.5)));}
function ldInit(sim){return {kind:'ld',nz:ldNoise(sim),stopped:false,hold:false};}
function ldFresh(sim){const s=sim.st;s.y=newYeast();s.B=ldInit(sim);}
function ldStep(sim,dt){const b=sim.vlab.bench,B=ldB(sim);if(!B)return;if(B.hold){if(!sim.running)return;B.hold=false;}if(!b.on)return;
  const t0=b.t||0;let t1=Math.min(LD_MAX,t0+dt);
  if(!B.stopped&&t0<LD_T&&t1>=LD_T){t1=LD_T;B.stopped=true;if(sim.p.pauseRead){B.hold=true;b.t=LD_T;ldRun(sim,t0,t1);BioLab.pause(sim);return;}}
  ldRun(sim,t0,t1);b.t=Math.round(t1*1000)/1000;}
function ldRun(sim,t0,t1){const b=sim.vlab.bench,B=ldB(sim),s=sim.st,h=0.02;
  for(let t=t0;t<t1-1e-9;t+=h){const d=Math.min(h,t1-t);FLASK.forEach((key,i)=>{if(!b.yeast||(!b.sugar&&key!=='none'))return;ferment(s.y[key],ldSug(b,key),sim.p.temp,t+d,d,B.nz[i]);});}}
/* rebuild the flasks after a reload or Reset bench: replay the saved stopwatch time */
function ldRestore(sim){ldFresh(sim);const b=sim.vlab.bench,B=ldB(sim);if(b.on&&b.t>0){ldRun(sim,0,b.t);if(b.t>=LD_T-1e-6){B.stopped=true;}}}
function ldVols(sim){return FLASK.map(k=>sim.st.y[k].V);}
function ldInflCheck(sim,rv,v){const b=sim.vlab.bench,i=['1','2','3','4','5'].indexOf(String(rv));if(i<0)return null;
  const run=b.on?{t:b.t||0,V:ldVols(sim)}:b.last;
  if(!run)return 'Run the demo on the bench first: put the balloons on and let the yeast work for 30 minutes.';
  if(run.t<20)return 'Give the yeast more time. Let the stopwatch reach 30 minutes, then look at the balloons.';
  const up=run.V[i]>=INFL,yes=/^y/i.test(v);
  if(yes&&!up)return 'Look at balloon '+(i+1)+' on the bench again. Is it round and standing up, or still hanging limp over the side of the flask?';
  if(!yes&&up)return 'Look at balloon '+(i+1)+' on the bench again. Is it really still limp?';
  return null;}

const LAB_LD={id:'lactase-demo',title:'Lactase Demo: what sugars can yeast digest?',course:'Biology and Honors Biology',teachers:'Stearman',
  source:{label:'Lactase Demo Student Guide.docx'},level:'bio',
  purpose:'<p><b>What enzymes are contained in yeast? What sugars can yeast digest?</b></p><p>Five flasks get the same yeast and water and a different sugar, with a balloon on each. A balloon that inflates means the yeast are breaking that sugar down and giving off CO₂.</p>',
  background:'<p>Sugars that are two sugars joined together have to be split by an enzyme before yeast can use them:</p>'+
    '<p><b>Lactose → glucose + galactose</b> (enzyme: lactase)<br><b>Sucrose → glucose + fructose</b> (enzyme: sucrase)</p>'+
    '<p>Lactose is the sugar in milk. The lactase in this lab comes from a Lact-Aid pill, the pill people who are lactose intolerant take with milk.</p>'+
    '<p><b>About the virtual bench.</b> The bench runs a model of the real demo. Each flask gets 20 mL of yeast solution, 50 mL of warm water and 15 g of its sugar; flask 5 gets no sugar. The yeast ferment any sugar they can use and give off CO₂, which inflates the balloon. Each run varies a little, as real yeast do. At 1× speed, one second on the stopwatch is about one minute in the lab.</p>'+
    '<p><b>Beyond the demo.</b> The lactase in lactose-free milk is made by a different yeast, the dairy yeast <i>Kluyveromyces lactis</i>, which makes the enzyme baker’s yeast lack. And baker’s yeast given a missing human gene make about half of the world’s insulin.</p>',
  materials:['Five flasks, numbered 1 to 5','Five balloons (yellow, blue, pink, purple, black)','Yeast solution: 20 mL per flask','Warm water: 50 mL per flask','15 g each of glucose, sucrose and lactose (lactose for two flasks)','1 Lact-Aid (lactase) pill','Graduated cylinder and a balance'],
  hypothesis:{prompt:'<p>Predict which of the five balloons will inflate, and why.</p>'},
  setup(sim){ldRestore(sim);BioLab.refresh(sim);},
  controls:['pauseRead','ld-yeast','ld-sugar','ld-pill','ld-balloon','ld-clean'],
  steps:[
    {title:'Get set up',text:'<p>The bench has five empty flasks, numbered 1 to 5, and five balloons. Flask 1 gets glucose, flask 2 sucrose, flask 3 lactose, flask 4 lactose and lactase, and flask 5 water only.</p><p>Leave <b>Pause at 30 minutes</b> on, so the stopwatch stops for your observations.</p>'},
    {title:'Add the yeast and water',text:'<p>Each flask receives 20 mL of yeast solution and 50 mL of water. Warm the water and yeast when possible: warm yeast work faster.</p>',done:sim=>!!sim.vlab.bench.yeast,doneHint:'Press <b>Add 20 mL yeast solution + 50 mL warm water to each flask</b>.'},
    {title:'Add the sugars',text:'<p>Add 15 g of the right sugar to each flask: glucose to flask 1, sucrose to flask 2, and lactose to flasks 3 and 4. Flask 5 gets no sugar.</p>',done:sim=>!!sim.vlab.bench.sugar,doneHint:'Press <b>Add 15 g of sugar to flasks 1 to 4</b>.'},
    {title:'Add the lactase',text:'<p>The lactase is 1 Lact-Aid pill. Drop it into flask 4 only.</p>',done:sim=>!!sim.vlab.bench.pill,doneHint:'Press <b>Drop 1 lactase pill into flask 4</b>.'},
    {title:'Put on the balloons',text:'<p>Stretch a balloon over the mouth of each flask. The stopwatch starts when the balloons go on.</p>',done:sim=>!!sim.vlab.bench.on,doneHint:'Press <b>Stretch a balloon over each flask</b>.'},
    {title:'Watch for 30 minutes',text:'<p>Watch the flasks. Where do you see bubbles? Which balloons start to lift and fill?</p><p>Let the yeast work until the stopwatch reads 30 minutes.</p>',
     done:sim=>(sim.vlab.bench.t||0)>=LD_T-0.01,doneHint:sim=>!sim.vlab.bench.on?'Put the balloons on first.':'Let the stopwatch reach 30 minutes. Press <b>Play</b> if it is paused.'},
    {title:'Record your results',text:'<p>Fill in the data table. Did each balloon inflate? Choose Yes or No. Under <b>Other observations</b>, write what else you see: bubbles, foam, how big the balloon is.</p>'},
    {title:'Answer the questions',text:'<p>Answer the six questions below the bench. Then answer the two opening questions in the conclusion.</p>'},
    {title:'Clean up',text:'<p>Press <b>Empty and rinse the flasks</b>. In the real lab, follow your teacher’s directions.</p>'}],
  tables:[{id:'t1',title:'Lactase Demo results',cols:[{id:'flask',label:'Flask Number',rows:['1','2','3','4','5'],rowLabels:['1: Glucose','2: Sucrose','3: Lactose','4: Lactose + lactase','5: Water']},
    {id:'inf',label:'Inflated (Yes/No)',input:'select',options:[{v:'Yes',l:'Yes'},{v:'No',l:'No'}],check:ldInflCheck},
    {id:'obs',label:'Other Observations',input:'text'}]}],
  questions:[
    {id:'q1',n:'1',q:'<p>Which balloons inflated?</p>'},
    {id:'q2',n:'2',q:'<p>Why did glucose inflate?</p>'},
    {id:'q3',n:'3',q:'<p>Why did sucrose inflate?</p>'},
    {id:'q4',n:'4',q:'<p>Why did lactase + lactose inflate?</p>'},
    {id:'q5',n:'5',q:'<p>Why did lactose by itself not inflate?</p>'},
    {id:'q6',n:'6',q:'<p>Why did water by itself not inflate?</p>'}],
  conclusion:{prompt:'<p>Use your results to answer the demo’s two opening questions: <b>What enzymes are contained in yeast? What sugars can yeast digest?</b></p>'}};

const SIM={
  id:'yeast',hash:'yeast',apUnit:3,order:5,kind:'Simulation',tab:'Yeast balloon lab',
  card:'Five flasks of yeast, five balloons. Find out which sugars yeast can use, and what warming them does. Includes the class Lactase Demo as a virtual lab.',
  title:'Yeast balloon lab: which sugars can yeast use?',
  prereq:['glycolysis'],
  lede:{bio:'Yeast break down sugar without oxygen and give off a gas, CO₂. Each flask has a balloon on top, so the size of the balloon shows how much sugar the yeast have used.',
        honors:'Yeast ferment sugar to ethanol and CO₂. Compare five flasks (glucose, sucrose, lactose, lactose with the enzyme lactase, and water only) and find how temperature changes the rate.',
        ap:'Use CO₂ volume as a measure of fermentation rate. Explain each flask from the enzymes yeast do and do not make, and explain the shape of the rate–temperature curve.'},
  scale:'A lab bench: five flasks in a water bath, each with 20 mL of yeast solution, 50 mL of water and 15 g of sugar (the water flask has none), as in the class Lactase Demo. One second on screen is one minute in the lab.',
  timeScale:1,dtMax:0.02,sampleDt:0.1,window:40,unit:'min',chChange:3,chReveal:10,
  clock(sim){if(isLD(sim)){const t=sim.vlab.bench.on?(sim.vlab.bench.t||0):0;return 'Stopwatch: '+t.toFixed(1)+' min';}return 'Yeast lab: '+sim.t.toFixed(1)+' min';},
  controls:[
    {id:'temp',label:'Water bath temperature',type:'range',min:5,max:55,step:1,def:30,unit:' °C',lvl:'bio',help:'Warmer speeds the yeast up, until it gets too hot for their enzymes (about 45 °C).'},
    // virtual lab bench only (hidden in the other views)
    {id:'pauseRead',label:'Pause at 30 minutes',type:'toggle',def:true,vlab:true,noTrial:true,help:'The stopwatch stops at 30 minutes so you can record what you see.'}
  ],
  actions:[
    {id:'ld-yeast',label:'Add 20 mL yeast solution + 50 mL warm water to each flask',vlab:true,enabled:s=>!!ldB(s)&&!s.vlab.bench.yeast,
     run(s){if(!ldB(s))return;s.vlab.bench.yeast=true;BioLab.play(s);}},
    {id:'ld-sugar',label:'Add 15 g of sugar to flasks 1 to 4',vlab:true,enabled:s=>!!ldB(s)&&!!s.vlab.bench.yeast&&!s.vlab.bench.sugar,
     run(s){const b=ldB(s)&&s.vlab.bench;if(!b||!b.yeast)return;b.sugar=true;BioLab.play(s);}},
    {id:'ld-pill',label:'Drop 1 lactase pill into flask 4',vlab:true,enabled:s=>!!ldB(s)&&!!s.vlab.bench.sugar&&!s.vlab.bench.pill&&!s.vlab.bench.on,
     run(s){const b=ldB(s)&&s.vlab.bench;if(!b||!b.sugar||b.on)return;b.pill=true;BioLab.play(s);}},
    {id:'ld-balloon',label:'Stretch a balloon over each flask',primary:true,vlab:true,enabled:s=>!!ldB(s)&&!!s.vlab.bench.sugar&&!s.vlab.bench.on,
     run(s){const b=ldB(s)&&s.vlab.bench;if(!b||!b.sugar||b.on)return;b.on=true;b.t=0;ldFresh(s);BioLab.play(s);}},
    {id:'ld-clean',label:'Empty and rinse the flasks',vlab:true,enabled:s=>!!ldB(s)&&!!s.vlab.bench.yeast,
     run(s){const b=ldB(s)&&s.vlab.bench;if(!b)return;if(b.on&&(b.t||0)>=20)b.last={t:b.t,V:ldVols(s)};
       b.yeast=b.sugar=b.pill=b.on=false;b.t=0;b.att=(b.att||0)+1;ldFresh(s);BioLab.play(s);}}
  ],
  labs:[LAB_LD],
  /* what the bench shows right now (used by the virtual-lab tests) */
  benchRead(sim){if(!ldB(sim))return null;const b=sim.vlab.bench;return {stopwatch:b.on?b.t:0,balloons:ldVols(sim).map(v=>Math.round(v)),inflated:ldVols(sim).map(v=>v>=INFL),hold:ldB(sim).hold};},
  init(sim){const s={y:newYeast()};if(sim&&isLD(sim))s.B=ldInit(sim);return s;},
  step(sim,dt){const s=sim.st,p=sim.p;
    if(s.B){ldStep(sim,dt);return;}
    for(const k in SUG)ferment(s.y[k],SUG[k],p.temp,sim.t,dt,1);},
  metrics:[
    {id:'b_glu',label:'Balloon 1: glucose',unit:'mL CO₂',lvl:'bio',min:0,max:null,d:0,get:s=>s.st.y.glu.V},
    {id:'b_suc',label:'Balloon 2: sucrose',unit:'mL CO₂',lvl:'bio',min:0,max:null,d:0,get:s=>s.st.y.suc.V},
    {id:'b_lac',label:'Balloon 3: lactose',unit:'mL CO₂',lvl:'bio',min:0,max:null,d:0,get:s=>s.st.y.lac.V},
    {id:'b_lacz',label:'Balloon 4: lactose + lactase',unit:'mL CO₂',lvl:'bio',min:0,max:null,d:0,get:s=>s.st.y.lacz.V},
    {id:'b_none',label:'Balloon 5: water only',unit:'mL CO₂',lvl:'bio',min:0,max:null,d:0,get:s=>s.st.y.none.V}
  ],
  graphs:[{id:'balloons',label:'Yeast balloons (CO₂ volume)',custom:true}],
  defaultGraph:'balloons',
  plot(sim,ctx,box){const keys=['b_glu','b_suc','b_lac','b_lacz','b_none'],names=['Glucose','Sucrose','Lactose','Lactose + lactase','Water only'],cols=['#c99a00','#2f8fd8','#e0559a','#8a4fc8','#26262b'];
    const h=sim.hist,xmax=Math.max(40,sim.t),xmin=xmax-40;let ymax=50;h.forEach(r=>keys.forEach(k=>{if(r.v[k]>ymax)ymax=r.v[k];}));
    const ax=axes(ctx,{...box,T:34,H:box.H-22},{xmin,xmax,ymin:0,ymax:ymax*1.1,xl:'Time (min)',yl:'CO₂ in balloon (mL)'});
    keys.forEach((k,i)=>{const pts=h.filter(r=>r.t>=xmin);if(pts.length<2)return;ctx.strokeStyle=cols[i];ctx.lineWidth=2.5;ctx.beginPath();pts.forEach((r,j)=>{j?ctx.lineTo(ax.X(r.t),ax.Y(r.v[k])):ctx.moveTo(ax.X(r.t),ax.Y(r.v[k]));});ctx.stroke();});
    legend(ctx,box.L,14,names.map((n,i)=>({label:n,color:cols[i]})));},
  initVis(sim){sim.vis.bub=[[],[],[],[],[]];},
  draw(sim,ctx,vdt,k,t){if(!sim.vis.bub)SIM.initVis(sim);drawBalloons(sim,ctx,vdt,k,t);},
  narrate(sim){const y=sim.st.y,p=sim.p;
    if(ldB(sim)){const b=sim.vlab.bench;
      if(!b.yeast)return '<b>Five empty flasks.</b> Follow the procedure: yeast and water first.';
      if(!b.sugar)return '<b>Yeast and warm water in every flask.</b> Nothing happens yet: the yeast have no sugar.';
      if(!b.on)return '<b>Sugar in.</b>'+(b.pill?' Flask 4 has its lactase pill.':'')+' Put the balloons on to catch any gas.';
      if(ldB(sim).hold)return '<b>30 minutes.</b> Look at each balloon and record what you see in the data table.';
      return '<b>The yeast are working.</b> Watch for bubbles, and for balloons that lift and fill.';}
    if(p.temp>=48)return '<b>Too hot.</b> Above about 45 °C the yeast’s enzymes lose their shape, so fermentation nearly stops. Glucose: '+y.glu.V.toFixed(0)+' mL so far.';
    return '<b>Yeast ferment sugar and release CO₂</b>, which inflates the balloons. Glucose: '+y.glu.V.toFixed(0)+' mL, sucrose: '+y.suc.V.toFixed(0)+' mL, lactose: '+y.lac.V.toFixed(0)+' mL, lactose + lactase: '+y.lacz.V.toFixed(0)+' mL, water only: '+y.none.V.toFixed(0)+' mL at '+p.temp+' °C.';},
  tour:[
    {title:'Five flasks, one question',text:'Each flask holds the same yeast. Four get a different sugar, and one gets only water. A balloon on each flask catches any gas the yeast give off.',focus:[0,40,800,410],speed:2,setup(sim){BioLab.setValues(sim,{temp:30});}},
    {title:'Glucose and sucrose fill',text:{bio:'Bubbles rise and the first two balloons swell. Yeast can use glucose directly, and they can split table sugar (sucrose) to get glucose.',honors:'Yeast ferment glucose directly. They also make an enzyme (invertase, also called sucrase) that splits sucrose into glucose and fructose, so the sucrose balloon is close behind.'},focus:[14,60,300,400],speed:2},
    {title:'Lactose stays flat, until lactase is added',text:'Lactose is milk sugar. Baker’s yeast make no lactase, the enzyme that splits it, so flask 3 barely changes. Flask 4 has the same lactose plus lactase, and its balloon fills.',focus:[326,60,300,400],speed:2},
    {title:'Water only: the control',text:'The last flask has yeast and water but no sugar. Its balloon stays flat, which shows the gas comes from the sugar and not from the yeast or the water.',focus:[638,60,160,400],speed:2},
    {title:'Now change the temperature',text:'Skip to the full lab, press Reset, and try 15, 25, 35 and 45 °C. Record the balloon volumes at 20 minutes each time. To run the class Lactase Demo step by step, choose Virtual lab.',focus:[0,40,800,410],speed:2}
  ],
  lab:{bio:'<p><b>Question:</b> Which sugars can yeast use?</p><ol><li>Run the lab at 30 °C. At 20 minutes, press Pause and record the five balloon volumes as a trial.</li><li>Rank the flasks from most CO₂ to least.</li></ol><p>Explain what the water-only flask tells you, and why the lactose balloon stays flat but the lactose + lactase balloon fills.</p>',
       honors:'<p><b>Question:</b> Which sugars can yeast ferment, and how does temperature change the rate?</p><ol><li>Record the five balloon volumes at 20 minutes.</li><li>Repeat at 15, 25, 35 and 45 °C (press Reset before each run).</li><li>Plot temperature (x) against the glucose balloon volume (y).</li></ol><p>Explain why the lactose balloon stays flat but the lactose + lactase balloon fills, and why the lactase balloon starts later than glucose.</p>',
       ap:'<p><b>Question:</b> What limits the rate of fermentation?</p><ol><li>Collect glucose balloon volume at 20 minutes for at least five temperatures from 10 to 55 °C.</li><li>Graph rate against temperature and mark the optimum.</li></ol><p><b>Claim–evidence–reasoning:</b> Explain both sides of the curve, and explain flasks 3 and 4 in terms of the enzymes yeast do and do not make.</p>'},
  terms:[{t:'Fermentation',d:'Breaking down sugar for energy without oxygen. In yeast it makes ethanol and CO₂.'},{t:'Yeast',d:'A single-celled fungus. Baker’s yeast is the kind used to make bread rise.'},{t:'Control',d:'The flask with no sugar. It shows what happens when the thing you are testing is left out.'},
    {t:'Lactase',d:'The enzyme that splits lactose (milk sugar) into glucose and galactose. Baker’s yeast do not make it. A Lact-Aid pill is lactase.'},{lvl:'honors',t:'Substrate',d:'The molecule an enzyme works on. Here, each sugar is a possible substrate.'},{lvl:'honors',t:'Optimum temperature',d:'The temperature at which the yeast’s enzymes work fastest.'}],
  about:'<p>Each flask has 20 mL of yeast solution, 50 mL of water and 15 g of sugar, as in the class Lactase Demo; the lactase is one Lact-Aid pill. The rate of CO₂ follows how much usable sugar is left, doubles for every 10 °C of warming, and falls off above about 45 °C as the yeast’s enzymes denature. Sucrose is a little slower than glucose because it has to be split first. Plain lactose gives almost nothing. With lactase added, the pill first has to split the lactose, so that balloon starts later; the yeast then ferment the glucose half (they need hours to switch on the genes for galactose). With 15 g of sugar, no flask runs short in an hour. Real balloons also stretch unevenly and leak a little. One second on screen stands for one minute in the lab.</p>',
  challenges:[
    {lvl:'bio',q:'This flask holds yeast and water but no sugar. What happens to its balloon?',choices:['It inflates like the others','It stays almost flat','It inflates the most'],correct:1,reveal:22,changeText:'Yeast flasks fermenting',watch:'balloons',
     explain:'Fermentation needs a sugar to break down. With no sugar, the yeast make almost no CO₂, so the balloon stays flat. This flask is the control.'},
    {lvl:'bio',q:'Baker’s yeast is given lactose (milk sugar). Will it inflate the balloon like glucose does?',choices:['Yes, about the same','No, it barely inflates','It inflates faster than glucose'],correct:1,reveal:22,changeText:'Yeast flasks fermenting',watch:'balloons',
     explain:'Baker’s yeast don’t make lactase, the enzyme that splits lactose into glucose and galactose. Without it they can’t ferment lactose, so almost no CO₂ is made.'},
    {lvl:'bio',q:'Flask 4 has the same lactose, plus the enzyme lactase. What happens to its balloon?',choices:['It stays flat, like plain lactose','It fills, close to the sucrose balloon','It fills more than glucose'],correct:1,reveal:22,changeText:'Yeast flasks fermenting',watch:'balloons',
     explain:'Lactase splits each lactose into glucose and galactose. The yeast ferment that glucose, so the balloon fills. It starts a little behind glucose because the lactase has to split the lactose first, and yeast need hours to switch on the genes for galactose.'},
    {lvl:'bio',q:'You warm the yeast flasks from 20 °C to 37 °C. What happens to the glucose balloon?',choices:['It inflates faster','It inflates slower','No change'],correct:0,baseline:{temp:20},change:{temp:37},at:2,reveal:14,changeText:'Warmed to 37 °C',watch:'balloons',
     explain:'Fermentation runs on enzymes. Warming them toward their optimum speeds up the reactions, so CO₂ builds up faster. Too hot (above about 45 °C) and the enzymes denature.'}
  ]
};
/* a balloon on the flask mouth: limp and draped over the side when nearly empty (as in the real demo), round once it fills */
function drawBalloon(ctx,cx,top,V,key,k,showNum){const col=BCOL[key];
  if(V<INFL){const a=clamp(V/INFL,0,1);ctx.fillStyle=col;
    // collar over the flask mouth
    ctx.beginPath();ctx.ellipse(cx,top+2,23,7,0,0,6.29);ctx.fill();
    // the limp body, hanging down the outside of the neck on the left; it lifts and rounds out as gas collects
    const drop=46*(1-a),lift=a*22,tx=cx-30+a*14,ty=top+drop-lift;
    ctx.beginPath();ctx.moveTo(cx+21,top+2);
    ctx.bezierCurveTo(cx+18,top-14-lift,cx-14,top-16-lift,cx-22,top-2-lift*0.5);
    ctx.bezierCurveTo(cx-30,top+6,tx-14,ty-8,tx-8,ty+6);
    ctx.bezierCurveTo(tx-2,ty+16,tx+12,ty+8,cx-14,top+8);
    ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(0,0,0,.16)';ctx.beginPath();ctx.ellipse(tx-4,ty+2,5,9,0.3,0,6.29);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.ellipse(cx+2,top-6-lift*0.8,10,3,0,0,6.29);ctx.fill();
    if(showNum)txt(ctx,V.toFixed(0)+' mL',cx,top-34,{s:13*k,w:700,a:'center'});return;}
  const r=12+4.4*Math.cbrt(V);const by=top-r+6;
  ctx.fillStyle=col;ctx.fillRect(cx-10,top-4,20,10);
  ctx.beginPath();ctx.ellipse(cx,by,r*0.9,r,0,0,6.29);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.ellipse(cx-r*0.35,by-r*0.35,r*0.18,r*0.28,-0.5,0,6.29);ctx.fill();
  if(showNum){if(r>=24)txt(ctx,V.toFixed(0)+' mL',cx,by+5,{s:13*k,w:700,c:BTXT[key],a:'center'});else txt(ctx,V.toFixed(0)+' mL',cx,by-r-8,{s:13*k,w:700,a:'center'});}}
function drawBalloons(sim,ctx,vdt,k,t){const s=sim.st,p=sim.p,v=sim.vis,LD=!!ldB(sim),b=LD?sim.vlab.bench:null;
  ctx.fillStyle=PAL['card'];ctx.fillRect(0,0,800,450);
  if(!LD){ctx.fillStyle=PAL['cv-water'];rr(ctx,20,250,760,150,14);ctx.fill();ctx.strokeStyle=PAL['cv-glass'];ctx.lineWidth=2;rr(ctx,20,250,760,150,14);ctx.stroke();}
  ctx.fillStyle=PAL['cv-bench'];ctx.fillRect(0,400,800,50);
  if(LD){const tm=b.on?(b.t||0):0,mm=Math.floor(tm),ss=Math.floor((tm-mm)*60);
    txt(ctx,'Lactase Demo · Stopwatch '+mm+':'+String(ss).padStart(2,'0')+(b.on?'':' (starts when the balloons go on)'),16,28,{s:15*k,w:700});
    txt(ctx,k>1.15?'20 mL yeast + 50 mL water + 15 g sugar':'Each flask: 20 mL yeast solution + 50 mL warm water + 15 g sugar (flask 5: no sugar) · flask 4: 1 lactase pill',16,48,{s:12.5*k,c:PAL['cv-soft']});}
  else{txt(ctx,'Yeast lab: '+sim.t.toFixed(1)+' min',16,28,{s:15*k,w:700});txt(ctx,k>1.15?p.temp+' °C · 20 mL yeast + 50 mL water + 15 g sugar':'Water bath at '+p.temp+' °C · each flask: 20 mL yeast solution + 50 mL water + 15 g sugar (water flask: no sugar)',16,48,{s:12.5*k,c:PAL['cv-soft']});}
  FLASK.forEach((key,i)=>{const f=s.y[key],cx=88+i*156,bot=390,top=230;const full=!LD||b.yeast;
    // flask (70 mL of liquid in a 100 mL flask)
    const path=()=>{ctx.beginPath();ctx.moveTo(cx-20,top);ctx.lineTo(cx-20,top+60);ctx.lineTo(cx-62,bot);ctx.lineTo(cx+62,bot);ctx.lineTo(cx+20,top+60);ctx.lineTo(cx+20,top);};
    if(full){ctx.fillStyle='rgba(214,170,90,.55)';path();ctx.closePath();ctx.save();ctx.clip();ctx.fillRect(cx-70,top+90,140,bot-top-90);ctx.restore();}
    else{ctx.fillStyle='rgba(225,236,244,.35)';path();ctx.closePath();ctx.fill();}
    ctx.strokeStyle=PAL['cv-glass'];ctx.lineWidth=3;path();ctx.stroke();
    if(LD){const tm=b.on?(b.t||0):0;
      // undissolved sugar at the bottom, dissolving over the first few minutes
      if(b.sugar&&key!=='none'){const a=clamp(1-tm/4,0,1);if(a>0){ctx.fillStyle='rgba(255,255,255,'+(0.9*a)+')';ctx.beginPath();ctx.ellipse(cx,bot-6,34,6,0,0,6.29);ctx.fill();}}
      // the lactase pill in flask 4, breaking up
      if(b.pill&&key==='lacz'){const a=clamp(1-tm/8,0,1);if(a>0){ctx.fillStyle='rgba(250,250,247,'+a+')';ctx.strokeStyle='rgba(120,120,120,'+a+')';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(cx+18,bot-9,10,4.5,0,0,6.29);ctx.fill();ctx.stroke();}}}
    // bubbles at the model's CO2 rate
    v.bub[i]=v.bub[i]||[];if(full&&Math.random()<f.rate*vdt*0.6)v.bub[i].push({x:cx+(Math.random()-.5)*80,y:bot-6});
    v.bub[i].forEach(bb=>{bb.y-=40*vdt;ctx.fillStyle=PAL['cv-bubble'];ctx.strokeStyle=PAL['cv-bstroke'];ctx.lineWidth=1;ctx.beginPath();ctx.arc(bb.x,bb.y,2.5,0,6.29);ctx.fill();ctx.stroke();});
    v.bub[i]=v.bub[i].filter(bb=>bb.y>top+95);
    // balloon (on the bench, only once it has been put on; the virtual lab shows no numbers: students observe)
    if(!LD||b.on)drawBalloon(ctx,cx,top,f.V,key,k,!LD);
    if(k>1.15){const L={lacz:['Lactose +','lactase'],none:['Water']}[key]||[SUG[key].l];L.forEach((l,j)=>txt(ctx,l,cx,bot+20+j*17*k,{s:12.5*k,w:700,a:'center'}));}
    else{txt(ctx,'Flask '+(i+1),cx,bot+20,{s:11.5*k,w:600,c:PAL['cv-soft'],a:'center'});txt(ctx,SUG[key].l,cx,bot+38,{s:13*k,w:700,a:'center'});}});
}
BioLab.register(SIM);
})();
