(function(){
'use strict';
const {clamp,rr,txt,pill,polyline,atLeast,PAL,FONT,RM,serColor,lvText}=BioLab.h;

/* Light reactions on the thylakoid membrane feed ATP and NADPH to the Calvin cycle in the stroma.
   Pools are normalized (0–1). Linear electron flow slows when NADP⁺ runs out; ATP synthase slows when ADP runs out. */
const FILT={white:1,red:0.9,blue:0.95,green:0.15};
const LIGHTC={white:'rgba(255,214,90,',red:'rgba(230,60,60,',blue:'rgba(70,120,240,',green:'rgba(60,180,80,'};
const K={KI:60,KE:8,KC:1.5,KS:60,KF:6,KR:8,KG:8,CAP:15,CH:20,CC:5};
const fTc=T=>Math.pow(2,(T-25)/10)/(1+Math.exp((T-38)/2));
const EPATH=polyline([[95,262],[190,262],[262,262],[262,300],[332,328],[400,300],[400,262],[470,214],[520,200]]);
const W={x:690,y:96,r:58};

/* ---------- Calvin cycle close-up (Dec 14, 2026; asked for by Paul Stearman, Honors Biology) ----------
   One round of the cycle, replayed in a loop. Every carbon is its own ball, tracked the whole way round
   (the glycolysis close-up idea), so students watch the molecules change instead of reading that they did:
     1. 3 CO₂ slide into 3 RuBP one at a time (5 C → 6 C), then each 6-carbon chain snaps into two 3-carbon 3-PGA
     2. one ATP and one NADPH land on each 3-PGA; it gets a green ring (G3P). The meter counts what is spent
     3. 1 G3P leaves to build sugar
     4. 3 more ATP land; the 15 carbons of the other 5 G3P move, ball by ball, into 3 RuBP
   Its speed follows the model's sugar rate (st.Exp), so it stops in the dark or without CO₂.
   Blue carbons are the ones that just came in as CO₂. Only the carbon skeletons and phosphates are drawn. */
const CZ={T:20,S:{rubp:[230,96],rub:[400,96],pga:[570,96],red:[628,222],g3p:[570,344],out:[400,344],g5:[230,344],reg:[172,222]},
  L:{rubp:[230,142],rub:[400,146],pga:[540,160],red:[540,160],g3p:[570,286],out:[400,286],g5:[230,286],reg:[262,160]},   /* where each stop's label sits, inside the loop */
  PATH:[[0,.08,'rubp','rub'],[.08,.24,'rub','rub'],[.24,.30,'rub','pga'],[.30,.38,'pga','red'],[.38,.54,'red','red'],[.54,.62,'red','g3p'],[.62,.68,'g3p','out'],[.68,.76,'out','out'],[.76,.80,'out','g5'],[.80,.84,'g5','reg'],[.84,.95,'reg','reg'],[.95,1.01,'reg','rubp']],
  WIN:{1:[0,.24],2:[.24,.54],3:[.54,.76],4:[.76,1]},
  CARB:'#69727d',NEW:'#2a6fdb',PHOS:'#e0a400',HOT:'#2e9b4f',
  RX:[-24,-12,0,12,24],C6:[-30,-18,6,18,30],PG:[-42,-30,18,30,42],
  STEP:[{n:{bio:'Carbon enters',honors:'Carbon fixation'},d:'3 CO₂ + 3 RuBP → 6 3-PGA',at:[300,68]},
        {n:{bio:'Energy is added',honors:'Reduction'},d:'6 ATP + 6 NADPH → 6 G3P',at:[652,112]},
        {n:{bio:'One G3P leaves',honors:'One G3P leaves'},d:'1 of every 6 goes to build sugar',at:[500,372]},
        {n:{bio:'RuBP is rebuilt',honors:'Regeneration'},d:'5 G3P + 3 ATP → 3 RuBP',at:[146,306]}]};
const ez=x=>x<=0?0:x>=1?1:x*x*(3-2*x),sg=(f,a,b)=>clamp((f-a)/(b-a),0,1),mix=(A,B,u)=>[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u],lp1=(a,b,u)=>a+(b-a)*u;
const czStep=f=>f<0.24?0:f<0.54?1:f<0.76?2:3;
const czRow=r=>(r-1)*20;
/* the six 3-carbon molecules after the split: A = left half of a row (ends in the new carbon), B = right half */
const CZM=[0,1,2,3,4,5].map(m=>({r:m>>1,A:!(m&1)}));
const czIn=r=>[0.04+r*0.035,0.09+r*0.035];          // when CO₂ number r slides into its RuBP
const czRing=m=>0.42+m*0.02;                          // when molecule m has its ATP and NADPH and becomes G3P
/* every ball, bond and phosphate at phase f, relative to the group's centre */
function czScene(f){const o={b:[],bonds:[],ph:[],g:[]},X=CZ;
  if(f<0.24){const s=ez(sg(f,0.19,0.24));o.s=s;
    for(let r=0;r<3;r++){const w=czIn(r),g=ez(sg(f,w[0],w[1])),y=czRow(r),xs=[];o.g[r]=g;
      for(let j=0;j<5;j++){const x=lp1(lp1(X.RX[j],X.C6[j],g),X.PG[j],s);xs.push(x);o.b.push({x,y});}
      const xn=lp1(-6,-18,s),pl=lp1(lp1(-36,-42,g),-54,s),pr=lp1(lp1(36,42,g),54,s);
      if(g>=1)o.b.push({x:xn,y,nw:1});
      o.ph.push({x:pl,y,a:1},{x:pr,y,a:1});
      if(s>0)o.bonds.push({p:[pl,y,xn,y],a:1},{p:[xs[2],y,pr,y],a:1});else o.bonds.push({p:[pl,y,pr,y],a:1});}
    return o;}
  const q=ez(sg(f,0.87,0.94)),lv=ez(sg(f,0.68,0.76)),nwA=1-sg(f,0.95,1);let k=0;
  CZM.forEach((M,m)=>{const y=czRow(M.r),xs=M.A?[-42,-30,-18]:[18,30,42],px=M.A?-54:54,ring=f>=0.54?1:f>=czRing(m)?1:0;
    if(m===4){if(f>=0.76)return;const dx=lv*30,dy=lv*118;xs.forEach((x,i)=>o.b.push({x:x+dx,y:y+dy,nw:i===2?1:0,ring}));o.ph.push({x:px+dx,y:y+dy,a:1});o.bonds.push({p:[px+dx,y+dy,xs[2]+dx,y+dy],a:1});return;}
    const pts=xs.map((x,i)=>{const t=[X.RX[k%5],czRow(Math.floor(k/5))];k++;return [lp1(x,t[0],q),lp1(y,t[1],q)];});
    pts.forEach((P,i)=>o.b.push({x:P[0],y:P[1],nw:M.A&&i===2?nwA:0,ring:ring*(1-q)}));
    if(q<0.5){o.bonds.push({p:[lp1(px,M.A?pts[0][0]:pts[2][0],q*2),pts[M.A?0:2][1],pts[M.A?2:0][0],pts[M.A?2:0][1]],a:1-q*2});}
    o.ph.push({x:px,y,a:1-q});});
  if(q>0)for(let r=0;r<3;r++){o.ph.push({x:-36,y:czRow(r),a:q},{x:36,y:czRow(r),a:q});if(q>0.5)o.bonds.push({p:[-36,czRow(r),36,czRow(r)],a:q*2-1});}
  o.q=q;return o;}
function czDot(ctx,q,col,hollow,a){ctx.globalAlpha=a===undefined?1:a;ctx.beginPath();ctx.arc(q[0],q[1],5.5,0,6.29);if(hollow){ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke();}else{ctx.fillStyle=col;ctx.fill();}ctx.globalAlpha=1;}
/* an energy carrier: flies in full, sits on its molecule, leaves spent (hollow) */
function czCarrier(ctx,f,t0,tGo,src,dst,col){const u=sg(f,t0,t0+0.03),u2=sg(f,tGo,tGo+0.05);if(u<=0||u2>=1)return;
  if(u2>0)czDot(ctx,mix(dst,[src[0],src[1]+28],ez(u2)),col,true,1-u2*0.4);else czDot(ctx,mix(src,dst,ez(u)),col,false);}
function drawCalvin(sim,ctx,vdt,k,t){const s=sim.st,p=sim.p,v=sim.vis,hon=atLeast('honors'),S=CZ.S,small=k<1.3,ink=PAL['cv-ink'],soft=PAL['cv-soft'];
  ctx.fillStyle=PAL['cv-bg2'];ctx.fillRect(0,0,800,450);ctx.fillStyle='rgba(80,160,80,.10)';ctx.fillRect(0,0,800,450);
  if(v.cz===undefined){v.cz=0;v.czOut=0;v.czH=0;}
  const rate=clamp(s.Exp/0.27,0,1.3),stalled=rate<0.08,win=CZ.WIN[p.czstep];
  if(win){if(v.cz<win[0]||v.cz>win[1])v.cz=win[0];      // replay one step: play it, hold on the result, play it again
    if(v.cz>=win[1]-0.0005){v.czH+=vdt;if(v.czH>1.4){v.cz=win[0];v.czH=0;}}else v.cz=Math.min(win[1]-0.0004,v.cz+rate*vdt/CZ.T);}
  else{const was=v.cz;v.cz+=rate*vdt/CZ.T;if(was<0.76&&v.cz>=0.76)v.czOut++;if(v.cz>=1)v.cz-=1;}
  const f=clamp(v.cz,0,0.9999),st=czStep(f);v.czf=f;
  txt(ctx,'STROMA',12,22,{s:12*k,w:700,c:soft});
  // the loop and its direction
  ctx.save();ctx.globalAlpha=.22;ctx.strokeStyle=PAL['s3'];ctx.lineWidth=30;rr(ctx,172,96,456,248,70);ctx.stroke();ctx.globalAlpha=.75;ctx.fillStyle=PAL['s3'];
  [[315,96,0],[485,96,0],[628,165,1.57],[628,285,1.57],[485,344,3.14],[315,344,3.14],[172,285,4.71],[172,165,4.71]].forEach(q=>{ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(q[2]);ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-6,-8);ctx.lineTo(-6,8);ctx.closePath();ctx.fill();ctx.restore();});ctx.restore();
  // rubisco, drawn as the big enzyme it is
  ctx.fillStyle='#7d9440';ctx.beginPath();ctx.ellipse(S.rub[0],S.rub[1],66,42,0,0,6.29);ctx.fill();
  if(small)txt(ctx,hon?'rubisco':'the enzyme rubisco',S.rub[0]-66,42,{s:12*k,w:600,a:'right',c:ink});
  // numbered stops; the one happening now is bright
  CZ.STEP.forEach((q,i)=>{const on=i===st,r=(on?13:11)*Math.min(k,1.4);ctx.globalAlpha=on?1:.4;ctx.fillStyle='#c8102e';ctx.beginPath();ctx.arc(q.at[0],q.at[1],r,0,6.29);ctx.fill();txt(ctx,String(i+1),q.at[0],q.at[1]+1,{s:12*k,w:700,c:'#fff',a:'center',b:'middle'});ctx.globalAlpha=1;});
  txt(ctx,(small?'Step '+(st+1)+': ':'')+lvText(CZ.STEP[st].n),400,small?212:222,{s:15*k,w:700,a:'center',b:'middle',c:ink});
  if(small){txt(ctx,CZ.STEP[st].d,400,235,{s:12*k,a:'center',b:'middle',c:ink});}
  // where the group is on the loop
  const sgm=CZ.PATH.find(q=>f<q[1])||CZ.PATH[0],u0=ez(sg(f,sgm[0],sgm[1])),c=mix(S[sgm[2]],S[sgm[3]],u0),lp=mix(CZ.L[sgm[2]],CZ.L[sgm[3]],u0);
  const sc=czScene(f),AT=PAL['cv-atp'],NA=PAL['s5'];
  // CO₂ waiting, then sliding in one at a time; its two oxygens fall away as the carbon joins the chain
  if(f<0.24)for(let r=0;r<3;r++){const g=sc.g[r];if(g>=1)continue;const q=mix([482+r*38,76],[c[0]-6,c[1]+czRow(r)],g),oa=1-g,sp=10+g*8;
    ctx.globalAlpha=oa;ctx.strokeStyle=CZ.CARB;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(q[0]-sp,q[1]);ctx.lineTo(q[0]+sp,q[1]);ctx.stroke();[-sp,sp].forEach(d=>{ctx.fillStyle='#d6453d';ctx.beginPath();ctx.arc(q[0]+d,q[1],4.5,0,6.29);ctx.fill();});ctx.globalAlpha=1;czDot(ctx,q,CZ.NEW);}
  // bonds, phosphates, then every carbon
  sc.bonds.forEach(b=>{if(b.a<=0)return;ctx.globalAlpha=b.a;ctx.strokeStyle=CZ.CARB;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(c[0]+b.p[0],c[1]+b.p[1]);ctx.lineTo(c[0]+b.p[2],c[1]+b.p[3]);ctx.stroke();});
  sc.ph.forEach(q=>{if(q.a<=0)return;ctx.globalAlpha=q.a;ctx.fillStyle=CZ.PHOS;ctx.strokeStyle='#8a6500';ctx.lineWidth=1;ctx.beginPath();ctx.arc(c[0]+q.x,c[1]+q.y,4.6,0,6.29);ctx.fill();ctx.stroke();});ctx.globalAlpha=1;
  sc.b.forEach(b=>{const x=c[0]+b.x,y=c[1]+b.y;ctx.fillStyle=CZ.CARB;ctx.beginPath();ctx.arc(x,y,5.5,0,6.29);ctx.fill();if(b.nw>0){ctx.globalAlpha=b.nw;ctx.fillStyle=CZ.NEW;ctx.fill();ctx.globalAlpha=1;}if(b.ring>0){ctx.globalAlpha=b.ring;ctx.strokeStyle=CZ.HOT;ctx.lineWidth=2.2;ctx.stroke();ctx.globalAlpha=1;}});
  // the snap: each 6-carbon chain breaks in the middle
  if(sc.s>0&&sc.s<1)for(let r=0;r<3;r++){const y=c[1]+czRow(r),a=1-sc.s;ctx.globalAlpha=a;ctx.strokeStyle='#c8102e';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(c[0]-4,y-9);ctx.lineTo(c[0]+2,y-3);ctx.lineTo(c[0]-3,y+3);ctx.lineTo(c[0]+3,y+9);ctx.stroke();ctx.globalAlpha=1;}
  // energy carriers land on their own molecule (step 2); 3 more ATP for the rebuild (step 4)
  let aUsed=0,nUsed=0;
  CZM.forEach((M,m)=>{const ta=0.38+m*0.02,at=[c[0]+(M.A?-30:30),c[1]+czRow(M.r)];if(f>=ta+0.03&&f<0.99)aUsed++;if(f>=ta+0.04&&f<0.99)nUsed++;
    if(f>=0.30&&f<0.62){czCarrier(ctx,f,ta,ta+0.045,[786,172],[at[0]-6,at[1]-11],AT);czCarrier(ctx,f,ta+0.01,ta+0.045,[786,286],[at[0]+6,at[1]+11],NA);}});
  for(let i=0;i<3;i++){const ta=0.84+i*0.012;if(f>=ta+0.03&&f<0.99)aUsed++;if(f>=0.80)czCarrier(ctx,f,ta,0.93,[14,172],[S.reg[0]-64,S.reg[1]+czRow(i)],AT);}
  // what the group is right now, in words and carbons
  let lab,carb;const PGA=hon?'3-PGA':small?'3-carbon pieces':'3-carbon',inN=f<0.24?sc.g.filter(g=>g>=1).length:3;
  if(f<0.19){lab=inN?'3 RuBP + '+inN+' CO₂':'3 RuBP';carb=15+inN;}else if(f<0.52){lab='6 '+PGA;carb=18;}else if(f<0.72){lab='6 G3P';carb=18;}else if(f<0.905){lab='5 G3P';carb=15;}else{lab='3 RuBP';carb=15;}
  txt(ctx,lab,lp[0],lp[1]-(small?0:-4),{s:13*k,w:700,a:'center',b:'middle',c:ink});if(small)txt(ctx,carb+' carbons',lp[0],lp[1]+17,{s:12*k,a:'center',b:'middle',c:soft});
  ctx.globalAlpha=st===1?1:.45;txt(ctx,'6 ATP',792,128,{s:13*k,w:700,a:'right',c:ink});txt(ctx,'6 NADPH',792,336,{s:13*k,w:700,a:'right',c:ink});
  ctx.globalAlpha=st===3?1:.45;txt(ctx,'3 ATP',8,128,{s:13*k,w:700,c:ink});ctx.globalAlpha=1;
  if(small){txt(ctx,'from the light reactions',792,146,{s:11.5*k,a:'right',c:soft});txt(ctx,'from the light reactions',8,146,{s:11.5*k,c:soft});}
  txt(ctx,'3 CO₂',S.rub[0]+74,34,{s:13*k,w:700,c:ink});if(small)txt(ctx,'from the air',S.rub[0]+74,52,{s:11.5*k,c:soft});
  // the bill for this round: a slot fills each time a carrier is spent (the glycolysis ATP meter idea)
  if(small){const meter=(label,n,used,col,y)=>{txt(ctx,label,612,y+4,{s:11.5*k,w:700,c:ink});for(let i=0;i<n;i++){ctx.beginPath();ctx.arc(676+i*13,y,5,0,6.29);if(i<used){ctx.fillStyle=col;ctx.fill();}else{ctx.strokeStyle=soft;ctx.lineWidth=1.3;ctx.stroke();}}};
    txt(ctx,'Spent this round',612,20,{s:11.5*k,c:soft});meter('ATP',9,aUsed,AT,38);meter('NADPH',6,nUsed,NA,58);}
  // sugar leaving
  ctx.strokeStyle=PAL['s3'];ctx.fillStyle=PAL['s3'];ctx.lineWidth=4;ctx.globalAlpha=.75;ctx.beginPath();ctx.moveTo(400,388);ctx.lineTo(400,418);ctx.stroke();ctx.beginPath();ctx.moveTo(400,430);ctx.lineTo(391,416);ctx.lineTo(409,416);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
  txt(ctx,win?'1 G3P out':'G3P out: '+v.czOut,434,414,{s:13*k,w:700,c:ink});if(small)txt(ctx,'to build glucose and other sugars',434,432,{s:11.5*k,c:soft});
  // key
  if(small){let x=12;const key=(col,label)=>{ctx.beginPath();ctx.arc(x+6,430,5.5,0,6.29);ctx.fillStyle=col;ctx.fill();txt(ctx,label,x+16,434,{s:11.5*k,c:soft});ctx.font='400 '+11.5*k+'px '+FONT;x+=22+ctx.measureText(label).width+12;};
    key(CZ.CARB,'carbon');key(CZ.NEW,'from CO₂');key(CZ.PHOS,'phosphate');ctx.beginPath();ctx.arc(18,410,5.5,0,6.29);ctx.fillStyle=CZ.CARB;ctx.fill();ctx.strokeStyle=CZ.HOT;ctx.lineWidth=2.2;ctx.stroke();txt(ctx,'green ring: energy added',28,414,{s:11.5*k,c:soft});}
  if(stalled)pill(ctx,p.dcmu||p.light*FILT[p.color]<3?'Stopped: no ATP or NADPH':p.co2<0.03?'Stopped: no CO₂':'Almost stopped',400,258,'#c8102e','#fff',13*k);
}
function czSay(sim){const s=sim.st,p=sim.p,hon=atLeast('honors'),st=czStep(sim.vis&&sim.vis.czf||0);
  if(s.Exp/0.27<0.08)return '<b>The cycle has stopped.</b> It needs CO₂ from the air, and ATP and NADPH from the light reactions. Take one away and no sugar is made.';
  return ['<b>Step 1: carbon enters.</b> The enzyme rubisco joins 3 CO₂ to 3 RuBP, a 5-carbon molecule. Each 6-carbon product splits right away, so you get 6 three-carbon molecules'+(hon?' (3-PGA). This is <b>carbon fixation</b>.':'.')+' Watch each blue carbon slide into a chain, then watch the chain snap in two.',
    '<b>Step 2: energy is added.</b> 6 ATP and 6 NADPH from the light reactions turn the 6 '+(hon?'3-PGA':'three-carbon molecules')+' into 6 G3P, a 3-carbon sugar'+(hon?'. This is <b>reduction</b>':'')+'. Watch one ATP and one NADPH land on each molecule: it gets a green ring. The empty carriers go back to be recharged.',
    '<b>Step 3: one G3P leaves.</b> Watch 1 of the 6 G3P drop out of the loop. Two G3P build one glucose, so one glucose takes 6 CO₂.',
    '<b>Step 4: RuBP is rebuilt.</b> Watch the 15 carbons of the other 5 G3P move into 3 chains of 5: that is 3 RuBP. It costs 3 more ATP'+(hon?'. This is <b>regeneration</b>':'')+'. Now the cycle can take 3 more CO₂.'][st];}


const SIM={
  id:'chloroplast',hash:'chloroplast',apUnit:3,order:5,kind:'Simulation',tab:'Light reactions and Calvin cycle',
  card:'Go inside a leaf cell and watch light, water and carbon dioxide become sugar, in two stages.',
  title:'Inside a chloroplast: how light becomes sugar',
  ledeMore:'<p><b>Think of a solar charger and a factory.</b> The first stage works like a solar panel: light charges up two kinds of “batteries” (ATP and NADPH). The second stage is a factory that spends those batteries to build sugar from carbon dioxide.</p><p>No light, no charged batteries. No carbon dioxide, nothing to build with. The plant needs both.</p>',
  prereq:['photosynthesis'],next:['respiration'],
  lede:{bio:'Inside a leaf cell, light energy is caught and used to turn carbon dioxide into sugar, in two stages. Watch both.',
        honors:'Follow electrons from photosystem II to NADP⁺, watch the H⁺ gradient drive ATP synthase, and see how the light reactions and the Calvin cycle depend on each other.',
        ap:'Test the coupling between the light reactions and carbon fixation with darkness, CO₂ starvation and the herbicide DCMU, and account for the ATP and NADPH each CO₂ costs.'},
  scale:'Zoomed in on a slice of one chloroplast’s inner membrane, about 100 nanometers wide, roughly 1/800 the width of a human hair.',
  timeScale:1,dtMax:0.01,prewarm:60,sampleDt:0.1,window:40,unit:'s',chChange:4,chReveal:18,
  /* Dec 14, 2026 (Paul Stearman): Full lab is the whole picture with a zoom on the Calvin cycle; the variables are their own tab */
  factors:{label:'Factors affecting photosynthesis',lab:['view','czstep'],labTitle:'View'},
  controls:[
    {id:'view',label:'Zoom',type:'seg',def:'whole',lvl:'bio',noTrial:true,options:[{v:'whole',l:'Whole view'},{v:'calvin',l:'Calvin cycle'}],help:'Zoom in on the Calvin cycle to follow every carbon through one round.'},
    {id:'czstep',label:'Calvin cycle: play',type:'seg',def:'all',lvl:'bio',noTrial:true,options:[{v:'all',l:'Whole round'},{v:'1',l:'Step 1'},{v:'2',l:'Step 2'},{v:'3',l:'Step 3'},{v:'4',l:'Step 4'}],help:'Pick one step to replay it until it makes sense.',onChange(sim){if(sim.p.czstep!=='all'&&sim.p.view!=='calvin')BioLab.setValues(sim,{view:'calvin'});}},
    {id:'light',label:'Light intensity',type:'range',min:0,max:100,step:1,def:80,unit:'%',lvl:'bio'},
    {id:'co2',label:'CO₂ available',type:'range',min:0,max:1,step:0.05,def:0.6,unit:'',d:2,lvl:'bio',help:'Relative CO₂ in the stroma.'},
    {id:'color',label:'Light color',type:'seg',def:'white',lvl:'honors',options:[{v:'white',l:'White'},{v:'red',l:'Red'},{v:'blue',l:'Blue'},{v:'green',l:'Green'}]},
    {id:'temp',label:'Temperature',type:'range',min:5,max:45,step:1,def:25,unit:' °C',lvl:'honors',help:'Calvin-cycle enzymes like rubisco are temperature-sensitive.'},
    {id:'dcmu',label:'DCMU herbicide',type:'toggle',def:false,lvl:'ap',help:'Blocks electron flow from photosystem II to plastoquinone'}
  ],
  init(){return {H:0.3,A:0.4,N:0.3,R:0.5,P:0.3,G:0.3,Je:0,Jc:0,F:0,Red:0,Exp:0,ATPr:0,Rs:0,o2:0,sugar:0};},
  afterPrewarm(sim){sim.st.sugar=0;},
  step(sim,dt){const p=sim.p,s=sim.st;
    const I=p.light*FILT[p.color],Il=I/(I+K.KI);
    s.Je=p.dcmu?0:K.KE*Il*Math.max(0,1-s.N);          // linear flow: needs NADP⁺
    s.Jc=p.dcmu?0:K.KC*Il*s.N;                         // cyclic flow around PSI tops up ATP
    const Hin=(3*s.Je+2*s.Jc)*(1-0.6*s.H);s.Rs=K.KS*s.H*Math.max(0,1-s.A);const leak=1*s.H;s.ATPr=s.Rs/3;
    const c=p.co2/(p.co2+0.2),fT=fTc(p.temp);
    s.F=K.KF*s.R*c*fT;s.Red=K.KR*s.P*s.A*s.N*fT;const Reg=K.KG*s.G*s.A*fT;s.Exp=s.Red/6;s.Reg=Reg;
    s.H=clamp(s.H+(Hin-s.Rs-leak)/K.CH*dt,0,1);
    s.A=clamp(s.A+(s.ATPr-s.Red-Reg*0.6)/K.CAP*dt,0,1);
    s.N=clamp(s.N+(s.Je/2-s.Red)/K.CAP*dt,0,1);
    s.R=Math.max(0,s.R+(Reg*0.6-s.F)/K.CC*dt);s.P=Math.max(0,s.P+(2*s.F-s.Red)/K.CC*dt);s.G=Math.max(0,s.G+(s.Red*5/6-Reg)/K.CC*dt);
    s.o2=s.Je/4;s.sugar+=s.Exp*dt;},
  metrics:[
    {id:'o2',label:'O₂ released',unit:'µmol/m²/s',lvl:'bio',min:0,max:25,d:1,get:s=>s.st.o2*20},
    {id:'g3p',label:'Sugar (G3P) made',unit:'per min',lvl:'bio',min:0,max:25,d:1,get:s=>s.st.Exp*60},
    {id:'atp',label:'ATP supply',unit:'% full',lvl:'bio',min:0,max:100,d:0,get:s=>s.st.A*100},
    {id:'nadph',label:'NADPH supply',unit:'% full',lvl:'honors',min:0,max:100,d:0,get:s=>s.st.N*100},
    {id:'hg',label:'H⁺ gradient',unit:'% of max',lvl:'honors',min:0,max:100,d:0,get:s=>s.st.H*100},
    {id:'fix',label:'CO₂ fixed by rubisco',unit:'per min',lvl:'ap',min:0,max:120,d:1,get:s=>s.st.F*60}
  ],
  graphs:[{id:'o2',label:'O₂ released',lines:['o2']},{id:'g3p',label:'Sugar (G3P) made',lines:['g3p']},{id:'carriers',label:'ATP and NADPH supply',lvl:'honors',lines:['atp','nadph']},{id:'hg',label:'H⁺ gradient',lvl:'honors',lines:['hg']}],
  defaultGraph:'o2',
  initVis(sim){const v=sim.vis;v.e=[];v.h=[];v.tok=[];v.o2=[];v.co2=[];v.sug=[];v.acc={e:0,h:0,s:0,t:0,o:0,c:0,g:0};v.rot=0;v.wh=0;
    v.lumen=[];for(let i=0;i<70;i++)v.lumen.push([20+Math.random()*760,320+Math.random()*112,Math.random()*6.28]);},
  /* the zoom: the membrane view scales up around the Calvin wheel while the close-up opens from it */
  draw(sim,ctx,vdt,k,t){const v=sim.vis,now=performance.now(),dz=Math.min(0.1,(now-(v.zt||now))/1000),tz=sim.p.view==='calvin'?1:0;v.zt=now;
    if(v.zm===undefined||RM)v.zm=tz;else v.zm=tz>v.zm?Math.min(1,v.zm+dz*1.7):Math.max(0,v.zm-dz*1.7);
    if(v.zm>=1){drawCalvin(sim,ctx,vdt,k,t);return;}
    if(v.zm<=0){SIM.drawWhole(sim,ctx,vdt,k,t);return;}
    const e=ez(v.zm),sc=1+1.8*e;ctx.save();ctx.translate(W.x,W.y);ctx.scale(sc,sc);ctx.translate(-W.x,-W.y);SIM.drawWhole(sim,ctx,vdt,k,t);ctx.restore();
    ctx.save();ctx.beginPath();ctx.arc(W.x,W.y,e*860,0,6.29);ctx.clip();drawCalvin(sim,ctx,vdt,k,t);ctx.restore();},
  onClick(sim,x,y){if(sim.mode==='lab'&&!sim.fx&&!(sim.tour&&sim.tour.on)&&sim.p.view==='whole'&&Math.hypot(x-W.x,y-W.y)<W.r+22)BioLab.setValues(sim,{view:'calvin'});},
  drawWhole(sim,ctx,vdt,k,t){const s=sim.st,p=sim.p,v=sim.vis,hon=atLeast('honors'),ap=atLeast('ap'),R=Math.random;if(!v.acc)SIM.initVis(sim);
    // stroma, membrane, lumen
    ctx.fillStyle=PAL['cv-bg2'];ctx.fillRect(0,0,800,226);ctx.fillStyle='rgba(80,160,80,.10)';ctx.fillRect(0,0,800,226);
    ctx.fillStyle=PAL['cv-ims'];ctx.fillRect(0,298,800,152);ctx.fillStyle=PAL['cv-tail'];ctx.fillRect(0,226,800,72);
    ctx.strokeStyle=PAL['cv-head'];ctx.lineWidth=1.3;ctx.globalAlpha=.5;ctx.beginPath();for(let x=6;x<800;x+=11){ctx.moveTo(x-2,236);ctx.lineTo(x-2,256);ctx.moveTo(x+2,236);ctx.lineTo(x+2,256);ctx.moveTo(x-2,268);ctx.lineTo(x-2,288);ctx.moveTo(x+2,268);ctx.lineTo(x+2,288);}ctx.stroke();ctx.globalAlpha=1;
    ctx.fillStyle=PAL['cv-head'];for(let x=6;x<800;x+=11){ctx.beginPath();ctx.arc(x,231,5,0,6.29);ctx.fill();ctx.beginPath();ctx.arc(x,293,5,0,6.29);ctx.fill();}
    txt(ctx,'STROMA',170,22,{s:12*k,w:700,c:PAL['cv-soft']});txt(ctx,hon?'THYLAKOID SPACE (LUMEN)':'INSIDE THE THYLAKOID',12,442,{s:12*k,w:700,c:PAL['cv-soft']});
    // light rays
    const I=p.light*FILT[p.color]/100,lc=LIGHTC[p.color];
    if(p.light>0){[[95,210],[400,210]].forEach((tg,j)=>{const sx=tg[0]-110,sy=-10;ctx.strokeStyle=lc+clamp(0.15+I*0.75,0,0.9)+')';ctx.lineWidth=3;
      for(let r=0;r<3;r++){ctx.beginPath();for(let q=0;q<=20;q++){const f=q/20,x=sx+(tg[0]-sx)*f+r*14,y=sy+(tg[1]-sy)*f;const off=Math.sin(f*18-t*8)*4;q?ctx.lineTo(x+off,y-off):ctx.moveTo(x+off,y-off);}ctx.stroke();}});}
    // H+ in lumen
    const nH=Math.round(5+s.H*60);ctx.fillStyle=PAL['cv-h'];for(let i=0;i<nH&&i<v.lumen.length;i++){const q=v.lumen[i];ctx.beginPath();ctx.arc(q[0]+(RM?0:Math.sin(t*1.6+q[2])*1.5),q[1],4,0,6.29);ctx.fill();}
    // complexes
    const lab=(s_,x,y,sz)=>txt(ctx,s_,x,y,{s:sz*k,w:700,c:'#fff',a:'center',b:'middle'});
    ctx.fillStyle='#2f7d45';rr(ctx,55,206,82,108,14);ctx.fill();
    ctx.fillStyle='#cf8619';ctx.beginPath();ctx.ellipse(190,262,15,11,0,0,6.29);ctx.fill();
    ctx.fillStyle='#2a8276';rr(ctx,236,214,54,96,12);ctx.fill();
    ctx.fillStyle='#4f7fc2';ctx.beginPath();ctx.arc(332,328,13,0,6.29);ctx.fill();
    ctx.fillStyle='#246134';rr(ctx,362,206,78,108,14);ctx.fill();
    ctx.fillStyle='#c4533b';ctx.beginPath();ctx.arc(470,212,12,0,6.29);ctx.fill();
    ctx.fillStyle='#5d72a0';rr(ctx,500,176,46,52,10);ctx.fill();
    lab(hon?'PSII':'PS II',96,262,15);lab('PS I',401,262,15);if(hon){lab('PQ',190,263,10);lab('b6f',263,262,12);lab('PC',332,329,10);lab('Fd',470,213,10);}
    txt(ctx,'Photosystem II',96,196,{s:12*k,w:600,a:'center'});txt(ctx,'Photosystem I',401,196,{s:12*k,w:600,a:'center'});
    if(k<1.3)txt(ctx,hon?'NADP⁺ reductase':'makes NADPH',515,168,{s:11.5*k,w:600,a:'center'});
    // ATP synthase
    v.rot+=s.Rs*0.02*vdt;ctx.fillStyle='#8e1023';rr(ctx,616,232,48,60,10);ctx.fill();
    for(let i=0;i<6;i++){const a=v.rot+i*Math.PI/3,c=Math.cos(a);if(c<0)continue;ctx.fillStyle=c>.5?'#e0455f':'#b5122d';rr(ctx,640+18*Math.sin(a)-4,236,8,52,4);ctx.fill();}
    ctx.fillStyle='#8e1023';ctx.fillRect(636,206,8,28);[[624,196],[640,190],[656,196]].forEach((q,i)=>{ctx.fillStyle=i===1?'#e0455f':'#b5122d';ctx.beginPath();ctx.arc(q[0],q[1],12,0,6.29);ctx.fill();});
    txt(ctx,'ATP synthase',640,312,{s:11.5*k,w:600,a:'center'});  /* below the membrane: above it collided with the Calvin labels */
    // water splitting
    txt(ctx,'2 H₂O → O₂ + 4 H⁺',96,342,{s:12*k,w:600,a:'center'});
    if(p.dcmu){ctx.strokeStyle='#d32f2f';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(150,246);ctx.lineTo(176,278);ctx.moveTo(176,246);ctx.lineTo(150,278);ctx.stroke();pill(ctx,'DCMU',163,214,'#d32f2f','#fff',12*k);}
    // ATP / NADPH supply gauges
    [['ATP',s.A,PAL['cv-atp'],455],['NADPH',s.N,PAL['s5'],530]].forEach(g=>{const x=g[3];ctx.fillStyle=PAL['card'];rr(ctx,x,34,36,92,6);ctx.fill();ctx.strokeStyle=PAL['line'];ctx.lineWidth=1;rr(ctx,x,34,36,92,6);ctx.stroke();
      ctx.fillStyle=g[2];const h=86*g[1];rr(ctx,x+3,123-h,30,h,4);ctx.fill();txt(ctx,g[0],x+18,146,{s:11.5*k,w:700,a:'center'});});
    // Calvin cycle wheel
    v.wh+=s.F*0.25*vdt;ctx.strokeStyle=PAL['s3'];ctx.lineWidth=10;ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(W.x,W.y,W.r,0,6.29);ctx.stroke();ctx.globalAlpha=1;
    for(let i=0;i<6;i++){const a=v.wh+i*Math.PI/3;ctx.fillStyle=serColor(2);ctx.beginPath();ctx.arc(W.x+Math.cos(a)*W.r,W.y+Math.sin(a)*W.r,6,0,6.29);ctx.fill();}
    if(sim.mode==='lab'&&!sim.fx&&!(sim.tour&&sim.tour.on)){ctx.save();ctx.strokeStyle='#c8102e';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.lineDashOffset=RM?0:-t*10;ctx.beginPath();ctx.arc(W.x,W.y,W.r+15,0,6.29);ctx.stroke();ctx.restore();}
    txt(ctx,'Calvin',W.x,W.y-4,{s:15*k,w:700,a:'center'});txt(ctx,'cycle',W.x,W.y+14,{s:15*k,w:700,a:'center'});
    if(hon&&k<1.3){txt(ctx,'fixation (rubisco)',790,W.y+W.r+12,{s:11*k,c:PAL['cv-soft'],a:'right'});txt(ctx,'reduction',W.x-W.r-8,W.y+8,{s:11*k,c:PAL['cv-soft'],a:'right'});txt(ctx,'regeneration',W.x,W.y-W.r-10,{s:11*k,c:PAL['cv-soft'],a:'center'});}
    if(k<1.3)txt(ctx,'sugar made: '+(s.sugar).toFixed(1),790,188,{s:12*k,w:600,a:'right'});
    // particles at rates from the model
    v.acc.e+=s.Je*0.9*vdt;while(v.acc.e>=1){v.acc.e--;v.e.push({d:0});}
    v.acc.h+=(3*s.Je+2*s.Jc)*0.25*vdt;while(v.acc.h>=1){v.acc.h--;const x=R()<.4?96+R()*30-15:263+R()*20-10;v.h.push({x,y:x<150?318:200,vy:x<150?40:120,end:x<150?380:340});}
    v.acc.s+=s.Rs*0.05*vdt;while(v.acc.s>=1){v.acc.s--;v.h.push({x:640,y:330,vy:-110,end:200});}
    v.acc.o+=s.o2*1.4*vdt;while(v.acc.o>=1){v.acc.o--;v.o2.push({x:96,y:350,life:2.5});}
    v.acc.t+=s.Red*1.1*vdt;while(v.acc.t>=1){v.acc.t--;v.tok.push({x:640,y:184,tx:W.x-W.r,ty:W.y+20,l:'ATP',c:PAL['cv-atp'],life:1.6});v.tok.push({x:523,y:176,tx:W.x-W.r,ty:W.y+36,l:'NADPH',c:PAL['s5'],life:1.6});}
    v.acc.c+=s.F*0.8*vdt;while(v.acc.c>=1){v.acc.c--;v.co2.push({x:800,y:W.y+30+R()*30,life:2});}
    v.acc.g+=s.Exp*3*vdt;while(v.acc.g>=1){v.acc.g--;v.sug.push({x:W.x+W.r,y:W.y-20,life:2.2});}
    v.e.forEach(e=>{e.d+=200*vdt;const q=EPATH.at(e.d);ctx.fillStyle=PAL['cv-e'];ctx.strokeStyle=PAL['cv-estroke'];ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(q[0],q[1],4.4,0,6.29);ctx.fill();ctx.stroke();});
    v.e=v.e.filter(e=>e.d<EPATH.L);
    v.h.forEach(h=>{h.y+=h.vy*vdt;ctx.fillStyle=PAL['cv-h'];ctx.beginPath();ctx.arc(h.x,h.y,4,0,6.29);ctx.fill();});
    v.h=v.h.filter(h=>h.vy>0?h.y<h.end:h.y>h.end);
    v.o2.forEach(o=>{o.life-=vdt;o.x-=30*vdt;o.y+=10*vdt;ctx.globalAlpha=clamp(o.life,0,1);txt(ctx,'O₂',o.x,o.y,{s:12*k,w:700,c:PAL['s2']});});
    v.tok.forEach(o=>{o.life-=vdt;o.x+=(o.tx-o.x)*Math.min(1,vdt*2);o.y+=(o.ty-o.y)*Math.min(1,vdt*2);ctx.globalAlpha=clamp(o.life,0,1);ctx.fillStyle=o.c;ctx.beginPath();ctx.arc(o.x,o.y,5,0,6.29);ctx.fill();});  /* dots in the bar colors; words on moving tokens piled up (Nov 18) */
    v.co2.forEach(o=>{o.life-=vdt;o.x+=((W.x+W.r)-o.x)*Math.min(1,vdt*1.8);ctx.globalAlpha=clamp(o.life,0,1);txt(ctx,'CO₂',o.x,o.y,{s:11*k,w:700,c:PAL['cv-soft'],a:'center'});});
    v.sug.forEach(o=>{o.life-=vdt;o.x+=20*vdt;o.y-=26*vdt;ctx.globalAlpha=clamp(o.life,0,1);ctx.fillStyle=PAL['s4'];ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;i?ctx.lineTo(o.x+Math.cos(a)*7,o.y+Math.sin(a)*7):ctx.moveTo(o.x+7,o.y);}ctx.closePath();ctx.fill();});
    ctx.globalAlpha=1;['h','o2','tok','co2','sug','e'].forEach(kk=>{v[kk]=v[kk].filter(o=>o.life===undefined||o.life>0);if(v[kk].length>150)v[kk].splice(0,v[kk].length-150);});
    // legend
    ctx.fillStyle=PAL['cv-e'];ctx.beginPath();ctx.arc(600,438,4.4,0,6.29);ctx.fill();txt(ctx,'electron',610,442,{s:12*k,c:PAL['cv-soft']});
    ctx.fillStyle=PAL['cv-h'];ctx.beginPath();ctx.arc(690,438,4,0,6.29);ctx.fill();txt(ctx,'H⁺ ion',700,442,{s:12*k,c:PAL['cv-soft']});
  },
  narrate(sim){const s=sim.st,p=sim.p,hon=atLeast('honors');
    if(p.view==='calvin')return czSay(sim);
    if(p.dcmu)return '<b>DCMU blocks electrons leaving photosystem II.</b> Water is no longer split, so O₂ release stops, and without new ATP and NADPH the Calvin cycle soon stops too.';
    if(p.light<3){return s.Exp>0.02?'<b>The light is off, but the Calvin cycle is still running</b> on the ATP and NADPH left over. Watch the supply gauges drain. When they are empty, sugar production stops.':
      '<b>Dark.</b> No light means no electron flow, so no ATP or NADPH. With its fuel used up, the Calvin cycle has stopped making sugar.';}
    if(p.co2<0.03)return '<b>No CO₂ to fix.</b> The Calvin cycle stops spending ATP and NADPH, so they pile up. With no NADP⁺ left to accept electrons, the light reactions slow and O₂ release drops.';
    if(hon&&p.color==='green')return '<b>Green light mostly reflects off chlorophyll.</b> Little is absorbed, so few electrons get excited and O₂ and sugar production fall.';
    if(p.temp>=39)return '<b>Too hot for the Calvin cycle enzymes.</b> Rubisco and its partners lose their shape, so ATP and NADPH go unused and back up.';
    const lightLim=s.N<0.5;
    return 'Light splits water at photosystem II, releasing O₂. Electrons flow to NADP⁺ and pump H⁺ into the thylakoid, which drives ATP synthase. The Calvin cycle spends that ATP and NADPH to turn CO₂ into sugar. '+(lightLim?'<b>Right now light is the limit:</b> NADPH is used as fast as it is made.':'<b>Right now the Calvin cycle is the limit:</b> ATP and NADPH are waiting to be used.');},
  tour:[
    {title:'Where we are',text:'This is a slice of the thylakoid membrane inside a chloroplast. Above it is the stroma, where sugar is built. Below is the thylakoid space, where H⁺ collects.',focus:[0,190,800,130],speed:0.5},
    {title:'Light splits water',text:'Light hits photosystem II and excites electrons in chlorophyll. To replace them, PSII splits water: 2 H₂O → O₂ + 4 H⁺ + 4 electrons. That O₂ is what plants release.',focus:[40,186,110,174],speed:0.2},
    {title:'Electrons pump H⁺',text:{bio:'The electrons pass along a chain of proteins. Their energy pumps H⁺ into the thylakoid space.',honors:'Electrons pass from PSII to plastoquinone (PQ), the cytochrome b6f complex and plastocyanin (PC). Plastoquinone and b6f use the energy to pump H⁺ into the lumen.'},focus:[150,200,210,150],speed:0.2},
    {title:'Photosystem I makes NADPH',text:'Light re-energizes the electrons at photosystem I. They go to ferredoxin and then NADP⁺ reductase, which makes NADPH.',focus:[355,155,200,165],speed:0.2},
    {title:'ATP synthase',text:'H⁺ flows back out to the stroma through ATP synthase and spins it to make ATP. This is chemiosmosis, the same mechanism mitochondria use.',focus:[600,155,80,180],speed:0.25},
    {title:'The Calvin cycle',text:{bio:'The Calvin cycle uses ATP and NADPH to turn CO₂ from the air into sugar.',honors:'Rubisco fixes CO₂ onto RuBP. ATP and NADPH reduce the product to G3P. Most G3P regenerates RuBP, and one in six leaves as sugar.'},focus:[[440,20,140,140],[625,26,175,150]],speed:0.4},
    {title:'Turn off the light',text:'Watch what happens in the dark. The Calvin cycle keeps running for a few seconds on stored ATP and NADPH, then stops when the gauges are empty.',focus:[[440,20,140,140],[625,26,175,150]],speed:1,setup(sim){BioLab.setValues(sim,{light:0});}},
    {lvl:'ap',title:'The cost of one sugar',text:'Fixing 3 CO₂ into one G3P uses 9 ATP and 6 NADPH. Linear electron flow makes slightly less ATP than that, so cyclic flow around photosystem I tops up the ATP.',focus:[0,0,800,450],speed:1,setup(sim){BioLab.setValues(sim,{light:80});}}
  ],
  onTourExit(sim){BioLab.setValues(sim,{light:80,dcmu:false,co2:0.6,color:'white'});},
  lab:{bio:'<p><b>Question:</b> What does the Calvin cycle need from the light reactions?</p><ol><li>Record a trial at 80% light.</li><li>Turn the light to 0%. Record trials after 2 seconds and after 15 seconds.</li><li>Compare sugar made and ATP supply.</li></ol><p>Explain why sugar keeps being made for a short time in the dark.</p>',
       honors:'<p><b>Question:</b> How do light intensity and color affect the light reactions?</p><ol><li>Record O₂ released at light 10, 25, 50, 75 and 100% (white).</li><li>Repeat at 100% with red, blue and green light.</li><li>Plot light intensity (x) against O₂ released (y).</li></ol><p>Explain the shape of your curve and the green-light result.</p>',
       ap:'<p><b>Question:</b> How are the light reactions and the Calvin cycle coupled?</p><ol><li>Record steady-state trials for baseline, no CO₂, DCMU and darkness.</li><li>Compare O₂ release, ATP and NADPH supply, H⁺ gradient and CO₂ fixation.</li></ol><p><b>Claim–evidence–reasoning:</b> Explain why removing CO₂ slows O₂ release even though CO₂ is not used in the light reactions.</p>'},
  terms:[{t:'Thylakoid',d:'A flattened membrane sac inside the chloroplast where the light reactions happen.'},{t:'Light reactions',d:'Use light to split water, release O₂ and make ATP and NADPH.'},{t:'Calvin cycle',d:'Uses ATP, NADPH and CO₂ to build sugar in the stroma.'},
    {lvl:'honors',t:'Photosystem',d:'A cluster of chlorophyll and proteins that captures light and excites electrons (PSII and PSI).'},{lvl:'honors',t:'Rubisco',d:'The enzyme that attaches CO₂ to RuBP, the first step of carbon fixation.'},{lvl:'honors',t:'G3P',d:'The 3-carbon sugar the Calvin cycle exports to build glucose.'},{lvl:'honors',t:'RuBP',d:'The 5-carbon molecule that picks up CO₂. The cycle rebuilds it every round.'},{lvl:'honors',t:'3-PGA',d:'The 3-carbon molecule made when rubisco adds CO₂ to RuBP. ATP and NADPH turn it into G3P.'},{lvl:'honors',t:'Carbon fixation',d:'Building carbon from CO₂ gas into a molecule the cell can use.'},
    {lvl:'ap',t:'Chemiosmosis',d:'Using an H⁺ gradient across a membrane to drive ATP synthase. Chloroplasts pump H⁺ into the lumen; mitochondria pump it into the intermembrane space.'},{lvl:'ap',t:'Cyclic electron flow',d:'Electrons from PSI cycle back to b6f, pumping H⁺ for extra ATP without making NADPH.'}],
  about:'<p>Pools of ATP, NADPH, RuBP, 3-PGA and G3P are tracked as fractions of their maximum. Linear electron flow rises with absorbed light, I ÷ (I + 60), and slows when NADP⁺ runs out. Cyclic flow adds a little ATP. Each electron moves about 3 H⁺, ATP synthase makes 1 ATP per 3 H⁺, and it slows when ADP runs out. The Calvin cycle uses 2 ATP and 2 NADPH per CO₂ for reduction and 1 ATP per CO₂ to regenerate RuBP, exporting 1 G3P per 3 CO₂. Calvin enzymes double in speed per 10 °C and denature above about 38 °C.</p><p>O₂ and sugar rates are in model units scaled to realistic leaf values. The model leaves out photorespiration, stomata and the light-harvesting antenna. Green light is given a low absorption (15%), though leaves do absorb some green.</p><p><b>Calvin cycle close-up:</b> it replays one round of the cycle’s counts (3 CO₂ in, 9 ATP and 6 NADPH spent, 1 G3P out) at a speed set by the model’s sugar rate. It shows 4 stops, not the real 13 reactions. Only carbons and phosphates are drawn. Each carbon is tracked as its own ball; the real rearrangement in step 4 swaps carbons between sugars in a more complicated order.</p>',
  challenges:[
    {lvl:'bio',q:'You switch off the light. What happens to sugar (G3P) production?',choices:['It stops instantly, the moment light is gone','It keeps going for a few seconds, then stops','It speeds up, since the Calvin cycle runs in the dark'],correct:1,change:{light:0},changeText:'Light switched off',watch:'g3p',
     explain:'The Calvin cycle doesn’t need light directly. It runs on ATP and NADPH from the light reactions. In the dark it keeps going until the supply runs out, then stops.'},
    {lvl:'bio',q:'You remove all the CO₂. What happens to oxygen release?',choices:['It rises','It slows down','It doesn’t change'],correct:1,change:{co2:0},changeText:'CO₂ removed',watch:'o2',
     explain:'Without CO₂ the Calvin cycle stops using NADPH. NADP⁺ runs out, so electrons from water have nowhere to go, and water splitting (O₂ release) slows. The two halves of photosynthesis depend on each other.'},
    {lvl:'honors',q:'You shine only green light on the chloroplast. What happens to O₂ release?',choices:['It rises','It drops sharply','It stays the same'],correct:1,change:{color:'green'},changeText:'Green light only',watch:'o2',
     explain:'Chlorophyll absorbs red and blue light and reflects most green. Less absorbed light means fewer excited electrons, less water split and less O₂.'},
    {lvl:'honors',q:'With no CO₂, what happens to the ATP and NADPH supplies?',choices:['They pile up','They run out','They don’t change'],correct:0,change:{co2:0},changeText:'CO₂ removed',watch:'carriers',
     explain:'The light reactions keep making ATP and NADPH for a while, but the Calvin cycle has stopped spending them. They build up until the light reactions slow down.'},
    {lvl:'ap',q:'You add DCMU, which blocks electrons leaving photosystem II. What happens to O₂ release?',choices:['It stops','It increases','Only the Calvin cycle'],correct:0,change:{dcmu:true},changeText:'DCMU added',watch:'o2',
     explain:'With PSII unable to pass electrons on, it can’t keep splitting water, so O₂ release stops. ATP and NADPH production stops too, so the Calvin cycle shuts down.'},
    {lvl:'ap',instant:true,q:'To make one G3P from 3 CO₂, how many ATP and NADPH does the Calvin cycle use?',choices:['3 ATP and 3 NADPH','9 ATP and 6 NADPH','6 ATP and 9 NADPH','2 ATP and 2 NADPH'],correct:1,
     explain:'Reduction uses 6 ATP and 6 NADPH to make 6 G3P from 6 3-PGA. Regenerating 3 RuBP from 5 G3P uses 3 more ATP. That is 9 ATP and 6 NADPH per G3P exported.'},
    {lvl:'ap',instant:true,q:'How are the chloroplast and mitochondrial electron transport chains alike?',choices:['Both split water to get the electrons they pass','Both pump H⁺ and use its flow through ATP synthase','Both make NADPH that is used to build sugar'],correct:1,
     explain:'Both use chemiosmosis. The chloroplast pumps H⁺ into the thylakoid lumen and the mitochondrion into the intermembrane space. Either way, H⁺ flowing back through ATP synthase makes ATP.'}
  ]
};
BioLab.register(SIM);
})();
