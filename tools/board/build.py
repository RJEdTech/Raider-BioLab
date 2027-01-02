# Writes <BioLab>/board.html (the Raider Review Board). Data comes from extract.py.
import sys, re
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/raider-biolab'
H = '/home/claude/hub/'
mast = open(H + 'masthead.html').read().replace('<h1>Raider BioLab</h1>', '<h1>Raider Review Board</h1>')
mast = re.sub(r'<p class="tagline">.*?</p>', '<p class="tagline">Pick a class · pick your units · play for points</p>', mast)
gc = open(H + 'gc.html').read()
V = '202701012330'
CSS = r'''
.rb{max-width:1150px;margin:0 auto;padding:18px 18px 60px}
.rb h2{margin:0 0 8px;font-size:24px}.rb .sub{color:var(--muted);margin:0 0 16px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px;margin:0 0 14px}
.card h3{margin:0 0 10px;font-size:18px}.card h3 b{display:inline-block;background:var(--rj);color:#fff;width:28px;height:28px;line-height:28px;text-align:center;border-radius:50%;margin-right:8px;font-size:15px}
select,input[type=text],input[type=number],textarea{font:inherit;font-size:17px;padding:9px 11px;border:1px solid var(--line);border-radius:9px;background:var(--card2);color:var(--fg);max-width:100%}
select{min-width:min(420px,100%)}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{border:2px solid var(--line);background:var(--card2);color:var(--fg);padding:8px 12px;border-radius:10px;cursor:pointer;font:inherit;font-size:15px;text-align:left}
.chip[aria-pressed=true]{border-color:var(--rj);background:var(--rj);color:#fff;font-weight:700}
.chip:disabled{opacity:.45;cursor:not-allowed}
.b{border:1px solid var(--line);background:var(--card2);color:var(--fg);padding:10px 16px;border-radius:10px;font:inherit;font-weight:700;font-size:16px;cursor:pointer}
.b.p{background:var(--rj);border-color:var(--rj);color:#fff}.b.big{font-size:19px;padding:13px 24px}.b:disabled{opacity:.5;cursor:not-allowed}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.hint{color:var(--muted);font-size:14px;margin:8px 0 0}
.score{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 12px}
.team{flex:1 1 150px;background:var(--card);border:2px solid var(--line);border-radius:12px;padding:8px 14px}
.team.on{border-color:var(--rj);box-shadow:0 0 0 3px color-mix(in srgb,var(--rj) 25%,transparent)}
.team small{display:block;color:var(--muted);font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.04em}
.team b{font-size:30px;font-variant-numeric:tabular-nums}.team i{font-style:normal;color:var(--rj-ink);font-weight:700;font-size:13px;margin-left:8px}
.grid{display:grid;gap:8px}
.cat{background:#2a2a2a;color:#fff;border-radius:10px;padding:10px 8px;text-align:center;font-weight:700;font-size:15px;line-height:1.25;display:flex;align-items:center;justify-content:center;min-height:74px;border-top:4px solid var(--rj)}
.cell{background:var(--rj);color:#fff;border:0;border-radius:10px;font:inherit;font-weight:800;font-size:30px;padding:16px 4px;cursor:pointer;min-height:70px}
.cell:hover,.cell:focus-visible{filter:brightness(1.15);outline:3px solid var(--focus)}
.cell.l1{background:#d23a54}.cell.l2{background:#C11430}.cell.l3{background:#8f0e23}
.cell.done{background:var(--card2);color:var(--muted);cursor:default;font-size:18px;border:1px dashed var(--line)}
.cell.done.ok{color:var(--good)}.cell.done.no{color:var(--bad)}
.key i{display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;margin-right:6px}
.key{display:flex;flex-wrap:wrap;gap:14px;color:var(--muted);font-size:14px;margin:10px 0 0}
.ov{position:fixed;inset:0;background:rgba(0,0,0,.62);display:flex;align-items:flex-start;justify-content:center;padding:4vh 14px;overflow:auto;z-index:20}
.q{background:var(--card);border-radius:14px;max-width:820px;width:100%;padding:20px 22px;border-top:6px solid var(--rj)}
.q .top{display:flex;flex-wrap:wrap;gap:10px;align-items:baseline;margin-bottom:10px}
.q .pts{background:var(--rj);color:#fff;font-weight:800;border-radius:8px;padding:3px 12px;font-size:20px}
.q .lv{color:var(--muted);font-weight:700;font-size:14px;text-transform:uppercase;letter-spacing:.04em}
.q .who{margin-left:auto;font-weight:700;color:var(--rj-ink)}
.q .text{font-size:20px;line-height:1.45;margin:6px 0 14px;overflow-x:auto}
.q .text table{border-collapse:collapse;font-size:16px}.q .text td,.q .text th{border:1px solid var(--line);padding:4px 8px}.q .text svg,.q .text img{max-width:100%;height:auto}
.opts{display:grid;gap:8px}
.opt{text-align:left;border:2px solid var(--line);background:var(--card2);color:var(--fg);border-radius:10px;padding:12px 14px;font:inherit;font-size:17px;cursor:pointer}
.opt:hover:not(:disabled){border-color:var(--rj)}.opt.right{border-color:var(--good);background:color-mix(in srgb,var(--good) 14%,var(--card))}.opt.wrong{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 12%,var(--card))}
.fb{margin-top:14px;padding:12px 14px;border-radius:10px;background:var(--card2);border-left:5px solid var(--line)}
.fb.ok{border-left-color:var(--good)}.fb.no{border-left-color:var(--bad)}.fb b.v{font-size:19px}.fb ol{margin:8px 0 0 20px;padding:0}.fb li{margin:3px 0}
.mk{display:grid;gap:10px}.mk .cg{border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--card2)}
.mk .qr{display:grid;grid-template-columns:54px 1fr 1fr;gap:8px;margin-top:8px;align-items:start}.mk .qr b{padding-top:9px;color:var(--rj-ink)}
.mk textarea{width:100%;min-height:44px;resize:vertical;font-size:15px}.mk input[type=text]{width:100%;font-size:15px}
.mk .wr{grid-column:2/4;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.link{width:100%;font-size:14px}
.foot{margin-top:30px;color:var(--muted);font-size:14px;border-top:1px solid var(--line);padding-top:14px}
@media (max-width:720px){.cat{font-size:12px;min-height:60px;padding:6px 3px}.cell{font-size:20px;min-height:52px;padding:10px 2px}.mk .qr{grid-template-columns:44px 1fr}.mk .wr{grid-column:1/3;grid-template-columns:1fr}.q .text{font-size:18px}}
'''
JS = r'''
(function(){
var $=function(i){return document.getElementById(i)},el=function(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.textContent=h;return e;};
var VALS=[100,200,300,400,500],LV=['bio','bio','honors','honors','ap'],LN={bio:'Big picture',honors:'Closer look',ap:'Deep dive'},ORD=['bio','honors','ap'];
var BASE='https://rjedtech.github.io/Raider-BioLab/board.html';
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function shuf(a,r){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function b64e(u8){var s='';for(var i=0;i<u8.length;i++)s+=String.fromCharCode(u8[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function b64d(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
async function pack(o){var raw=new TextEncoder().encode(JSON.stringify(o));try{var cs=new CompressionStream('deflate-raw'),w=cs.writable.getWriter();w.write(raw);w.close();return 'z'+b64e(new Uint8Array(await new Response(cs.readable).arrayBuffer()));}catch(e){return 'j'+b64e(raw);}}
async function unpack(s){var u=b64d(s.slice(1));if(s[0]==='z'){var ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(u);w.close();u=new Uint8Array(await new Response(ds.readable).arrayBuffer());}return JSON.parse(new TextDecoder().decode(u));}
function loadLab(lab){return new Promise(function(ok,no){if(window.RAIDER_BOARD&&RAIDER_BOARD[lab])return ok(RAIDER_BOARD[lab]);var s=document.createElement('script');s.src='board-data/'+lab+'.js?v=__V__';s.onload=function(){ok(RAIDER_BOARD[lab]);};s.onerror=function(){no(new Error('Could not load the questions for '+lab+'.'));};document.head.appendChild(s);});}
var S={players:1,names:[],pick:[],lab:null,course:null,data:null,custom:null};
var view=$('view');
function show(node){view.textContent='';view.appendChild(node);window.scrollTo(0,0);}

/* ---------- setup ---------- */
function uname(u){return (/^(ap )?(unit|chapter|fall|spring|issue)\b/i.test(u.n||'')?u.n+': ':'')+u.t;}
function unitPool(D,u){var out=[];u.ids.forEach(function(id){var t=D.bank[id];t.q.forEach(function(q,k){out.push({q:q,tool:t,key:id+':'+k});});});return out;}
function setup(){var w=el('div');var h=el('h2',null,S.custom?'Play “'+S.custom.t+'”':'Set up your board');w.appendChild(h);
 w.appendChild(el('p','sub',S.custom?'A classmate or teacher made this set. Pick who is playing, then start.':'Five units across the top. Points down the side: the bigger the number, the harder the question.'));
 var n=0;function card(title){n++;var c=el('div','card'),h3=el('h3');h3.appendChild(el('b',null,String(n)));h3.appendChild(document.createTextNode(title));c.appendChild(h3);w.appendChild(c);return c;}
 var unitsBox,startBtn,msg=el('p','hint');
 if(!S.custom){var c1=card('Pick your class'),sel=el('select');sel.setAttribute('aria-label','Class');var o0=el('option',null,'Choose a class…');o0.value='';sel.appendChild(o0);
  RAIDER_BOARD_INDEX.forEach(function(L){var g=document.createElement('optgroup');g.label=L.lab;L.courses.forEach(function(c){var o=el('option',null,c[1]);o.value=L.lab+'|'+c[0];g.appendChild(o);});sel.appendChild(g);});
  c1.appendChild(sel);var c2=card('Pick up to five units');unitsBox=el('div','chips');c2.appendChild(unitsBox);var uh=el('p','hint','Choose a class first.');c2.appendChild(uh);
  sel.onchange=function(){S.pick=[];unitsBox.textContent='';if(!sel.value){uh.textContent='Choose a class first.';upd();return;}var p=sel.value.split('|');uh.textContent='Loading questions…';
   loadLab(p[0]).then(function(D){S.lab=p[0];S.data=D;S.course=D.courses.filter(function(c){return c.id===p[1];})[0];var us=S.course.units.filter(function(u){return unitPool(D,u).length>=5;});
    us.forEach(function(u){var b=el('button','chip',uname(u));b.type='button';b.setAttribute('aria-pressed','false');b.onclick=function(){var i=S.pick.indexOf(u);if(i>=0)S.pick.splice(i,1);else if(S.pick.length<5)S.pick.push(u);paint();};b._u=u;unitsBox.appendChild(b);});
    uh.textContent=us.length?'Tap the units you want. Two is the fewest; five fills the board.':'This class does not have enough review questions yet.';upd();}).catch(function(e){uh.textContent=e.message;});};
  function paint(){[].forEach.call(unitsBox.children,function(b){var on=S.pick.indexOf(b._u)>=0;b.setAttribute('aria-pressed',on?'true':'false');b.disabled=!on&&S.pick.length>=5;});upd();}
  if(S.pre){sel.value=S.pre.lab+'|'+S.pre.course;if(sel.value)setTimeout(function(){sel.onchange();},0);}
 }
 var c3=card('Who is playing?'),pr=el('div','chips');[['1','Just me'],['2','2 teams'],['3','3 teams'],['4','4 teams']].forEach(function(x){var b=el('button','chip',x[1]);b.type='button';b.setAttribute('aria-pressed',S.players==+x[0]?'true':'false');b.onclick=function(){S.players=+x[0];[].forEach.call(pr.children,function(y){y.setAttribute('aria-pressed',y===b?'true':'false');});names();};pr.appendChild(b);});
 c3.appendChild(pr);var nb=el('div','row');nb.style.marginTop='10px';c3.appendChild(nb);
 function names(){nb.textContent='';if(S.players<2)return;for(var i=0;i<S.players;i++){var inp=el('input');inp.type='text';inp.maxLength=18;inp.placeholder='Team '+(i+1);inp.value=S.names[i]||'';inp.setAttribute('aria-label','Name of team '+(i+1));(function(i,inp){inp.oninput=function(){S.names[i]=inp.value;};})(i,inp);nb.appendChild(inp);}}
 names();c3.appendChild(el('p','hint','Teams share one screen and take turns. A right answer adds the points. A miss costs nothing, and the next team picks.'));
 var r=el('div','row');startBtn=el('button','b p big','Start the board');startBtn.type='button';r.appendChild(startBtn);
 if(!S.custom){var mk=el('button','b','Make your own set');mk.type='button';mk.onclick=function(){builder();};r.appendChild(mk);}else{var ob=el('button','b','Play a class board instead');ob.type='button';ob.onclick=function(){S.custom=null;history.replaceState(null,'',location.pathname+location.search);setup();};r.appendChild(ob);}
 w.appendChild(r);w.appendChild(msg);
 function upd(){if(S.custom){startBtn.disabled=false;return;}startBtn.disabled=S.pick.length<2;msg.textContent=S.pick.length<2?'':'';}
 startBtn.onclick=function(){if(S.custom)play(fromCustom(S.custom));else play(fromUnits(S.data,S.course,S.pick.slice().sort(function(a,b){return a.i-b.i;}),(Math.random()*1e9)|0));};
 upd();show(w);}

/* ---------- build a board ---------- */
function fromUnits(D,course,units,seed){var r=rng(seed),used={};var cats=units.map(function(u){var pool=shuf(unitPool(D,u),r);var cells=VALS.map(function(v,row){var want=LV[row],order=[want].concat(ORD.filter(function(x){return x!==want;}).sort(function(a,b){return Math.abs(ORD.indexOf(a)-ORD.indexOf(want))-Math.abs(ORD.indexOf(b)-ORD.indexOf(want));}));
   for(var k=0;k<order.length;k++){for(var i=0;i<pool.length;i++){var c=pool[i];if(!used[c.key]&&c.q.l===order[k]){used[c.key]=1;return mk(c,v,r);}}}return null;});
  return {name:uname(u),cells:cells};});
 function mk(c,v,r){var q=c.q,o={v:v,html:q.q,why:q.w||[],tool:c.tool.t,link:D.url+'#'+c.tool.h,lvl:q.l};if(q.c){var idx=shuf(q.c.map(function(_,i){return i;}),r);o.opts=idx.map(function(i){return q.c[i];});o.ans=idx.indexOf(q.a);o.ohtml=true;}else{o.num=q.n;o.tol=q.t;o.unit=q.u;}return o;}
 return {title:course.name,cats:cats,share:'b='+[S.lab,course.id,units.map(function(u){return u.i;}).join('-'),seed].join('.')};}
function fromCustom(C){var r=rng(7);return {title:C.t,custom:true,cats:C.c.map(function(c){return {name:c.n,cells:VALS.map(function(v,i){var q=c.q[i];if(!q||!q[0])return null;var o={v:v,text:q[0],lvl:LV[i]};var wrong=(q[2]||[]).filter(function(x){return x;});if(wrong.length){var all=shuf([q[1]].concat(wrong),r);o.opts=all;o.ans=all.indexOf(q[1]);}else{o.reveal=q[1];}return o;})};})};}

/* ---------- play ---------- */
function play(B){var T=[],turn=0,left=0;for(var i=0;i<S.players;i++)T.push({name:S.players<2?'Your score':(S.names[i]||'').trim()||'Team '+(i+1),score:0,right:0});
 var w=el('div');w.appendChild(el('h2',null,B.title));var sc=el('div','score');w.appendChild(sc);
 var g=el('div','grid');g.style.gridTemplateColumns='repeat('+B.cats.length+',minmax(0,1fr))';B.cats.forEach(function(c){g.appendChild(el('div','cat',c.name));});
 var cells=[];VALS.forEach(function(v,row){B.cats.forEach(function(c,ci){var q=c.cells[row],b=el('button','cell l'+(row<2?1:row<4?2:3),q?String(v):'');b.type='button';if(!q){b.className='cell done';b.disabled=true;b.textContent='—';}else{left++;b.setAttribute('aria-label',c.name+' for '+v+' points');b.onclick=function(){if(!b.classList.contains('done'))ask(q,c,b);};}g.appendChild(b);cells.push(b);});});
 w.appendChild(g);var key=el('div','key');[['100–200','Big picture','#d23a54'],['300–400','Closer look','#C11430'],['500','Deep dive','#8f0e23']].forEach(function(k){var s=el('span'),sw=el('i');sw.style.background=k[2];s.appendChild(sw);s.appendChild(el('b',null,k[0]));s.appendChild(document.createTextNode(' '+k[1]));key.appendChild(s);});w.appendChild(key);
 var r=el('div','row');r.style.marginTop='14px';var quit=el('button','b','End the game');quit.type='button';quit.onclick=function(){finish();};r.appendChild(quit);w.appendChild(r);
 function paint(){sc.textContent='';T.forEach(function(t,i){var d=el('div','team'+(i===turn&&S.players>1?' on':''));d.appendChild(el('small',null,t.name));d.appendChild(el('b',null,String(t.score)));if(i===turn&&S.players>1)d.appendChild(el('i',null,'your pick'));sc.appendChild(d);});}
 function ask(q,c,btn){var ov=el('div','ov'),box=el('div','q');ov.appendChild(box);ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  var top=el('div','top');top.appendChild(el('span','pts',String(q.v)));top.appendChild(el('span','lv',c.name+(B.custom?'':' · '+LN[q.lvl])));if(S.players>1)top.appendChild(el('span','who',T[turn].name));box.appendChild(top);
  var tx=el('div','text');if(q.html!=null)tx.innerHTML=q.html;else tx.textContent=q.text;box.appendChild(tx);var area=el('div');box.appendChild(area);var done=false;
  function result(ok,ansText){if(done)return;done=true;var t=T[turn];if(ok){t.score+=q.v;t.right++;}btn.classList.add('done',ok?'ok':'no');btn.textContent=ok?'✓ '+(S.players>1?t.name:'+'+q.v):'✗';btn.disabled=true;left--;
   var fb=el('div','fb '+(ok?'ok':'no'));fb.appendChild(el('b','v',ok?'Right. +'+q.v+(S.players>1?' for '+t.name:''):'Not this time.'));if(ansText!=null){var p=el('p');p.style.margin='6px 0 0';p.appendChild(el('b',null,'Answer: '));var sp=el('span');if(q.ohtml)sp.innerHTML=ansText;else sp.textContent=ansText;p.appendChild(sp);fb.appendChild(p);}
   if(q.why&&q.why.length){var ol=el('ol');q.why.forEach(function(s){var li=el('li');li.innerHTML=s;ol.appendChild(li);});fb.appendChild(ol);}
   if(q.link){var lp=el('p');lp.style.margin='8px 0 0';var a=el('a',null,'See it in the tool: '+q.tool+' ↗');a.href=q.link;a.target='_blank';a.rel='noopener';lp.appendChild(a);fb.appendChild(lp);}
   box.appendChild(fb);var rr=el('div','row');rr.style.marginTop='14px';var back=el('button','b p big',left?'Back to the board':'See the final score');back.type='button';back.onclick=function(){document.body.removeChild(ov);if(S.players>1)turn=(turn+1)%S.players;paint();if(!left)finish();};rr.appendChild(back);box.appendChild(rr);setTimeout(function(){back.focus();back.scrollIntoView({block:'nearest'});},250);}
  if(q.opts){var ops=el('div','opts');q.opts.forEach(function(o,i){var b=el('button','opt');b.type='button';if(q.ohtml)b.innerHTML=o;else b.textContent=o;b.onclick=function(){[].forEach.call(ops.children,function(x,j){x.disabled=true;if(j===q.ans)x.classList.add('right');});if(i!==q.ans)b.classList.add('wrong');result(i===q.ans,null);};ops.appendChild(b);});area.appendChild(ops);}
  else if(q.num!=null){var rw=el('div','row'),inp=el('input');inp.type='text';inp.inputMode='decimal';inp.placeholder='Your answer';inp.setAttribute('aria-label','Your answer');var un=el('span',null,q.unit==='$'?'':q.unit||'');var ck=el('button','b p','Check');ck.type='button';if(q.unit==='$')rw.appendChild(el('span',null,'$'));rw.appendChild(inp);rw.appendChild(un);rw.appendChild(ck);area.appendChild(rw);area.appendChild(el('p','hint','Work it out on paper first. You get one try.'));
   var go=function(){var v=parseFloat(String(inp.value).replace(/[,$%\s]/g,'').replace('−','-'));if(!isFinite(v)){inp.focus();return;}inp.disabled=true;ck.disabled=true;var a=q.num,show=(Math.abs(a)>=1000?Math.round(a*100)/100:+a.toPrecision(6)).toLocaleString('en-US');result(Math.abs(v-a)<=q.tol+1e-9,(q.unit==='$'?'$':'')+show+(q.unit&&q.unit!=='$'?(q.unit==='%'?'%':' '+q.unit):''));};ck.onclick=go;inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();go();}};setTimeout(function(){inp.focus();},30);}
  else{var sb=el('button','b p','Show the answer');sb.type='button';sb.onclick=function(){area.textContent='';var p=el('p');p.style.fontSize='19px';p.appendChild(el('b',null,'Answer: '));p.appendChild(document.createTextNode(q.reveal));area.appendChild(p);var rw=el('div','row'),y=el('button','b p','Got it'),n=el('button','b','Missed it');y.type=n.type='button';y.onclick=function(){area.removeChild(rw);result(true,null);};n.onclick=function(){area.removeChild(rw);result(false,null);};rw.appendChild(y);rw.appendChild(n);area.appendChild(rw);};area.appendChild(el('p','hint','Say your answer out loud or write it down, then check it.'));area.appendChild(sb);}
  document.body.appendChild(ov);}
 function finish(){var w2=el('div');w2.appendChild(el('h2',null,'Final score'));var max=0;B.cats.forEach(function(c){c.cells.forEach(function(q){if(q)max+=q.v;});});var sorted=T.slice().sort(function(a,b){return b.score-a.score;});
  var c=el('div','card');sorted.forEach(function(t,i){var p=el('p');p.style.cssText='font-size:22px;margin:4px 0';p.appendChild(el('b',null,(S.players>1?(i+1)+'. ':'')+t.name+': '+t.score));p.appendChild(document.createTextNode(S.players>1?'':' of '+max+' points'));c.appendChild(p);});
  if(S.players>1&&sorted.length>1)c.appendChild(el('p','hint',sorted[0].score===sorted[1].score?'It is a tie.':sorted[0].name+' wins.'));w2.appendChild(c);
  var line=B.title+' review board: '+sorted.map(function(t){return t.name+' '+t.score;}).join(', ')+(S.players>1?'':' of '+max);
  var rr=el('div','row');var cp=el('button','b','Copy my result');cp.type='button';cp.onclick=function(){copy(line,cp);};rr.appendChild(cp);
  var again=el('button','b p','Play again');again.type='button';again.onclick=function(){S.pre=S.lab&&!S.custom?{lab:S.lab,course:S.course.id}:null;setup();};rr.appendChild(again);w2.appendChild(rr);
  var sh=el('div','card');sh.style.marginTop='14px';sh.appendChild(el('h3',null,B.custom?'Send this set to someone':'Challenge a classmate'));sh.appendChild(el('p','sub',B.custom?'Anyone with this link plays your set.':'This link opens the same board with the same questions. Compare scores.'));
  var li=el('input','link');li.type='text';li.readOnly=true;li.value=B.custom?location.href:BASE+'#'+B.share;sh.appendChild(li);var cb=el('button','b','Copy the link');cb.type='button';cb.style.marginTop='8px';cb.onclick=function(){copy(li.value,cb);};sh.appendChild(cb);w2.appendChild(sh);show(w2);}
 paint();show(w);}
function copy(t,b){var done=function(){var o=b.textContent;b.textContent='Copied';setTimeout(function(){b.textContent=o;},1500);};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,function(){prompt('Copy this:',t);});else{var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done();}catch(e){}document.body.removeChild(ta);}}

/* ---------- make your own ---------- */
function builder(){var D;try{D=JSON.parse(localStorage.getItem('rjboard-draft')||'null');}catch(e){}D=D||{t:'',c:[]};while(D.c.length<3)D.c.push({n:'',q:[]});
 var w=el('div');w.appendChild(el('h2',null,'Make your own set'));w.appendChild(el('p','sub','Write questions to test a classmate, a study group or your whole class. You get a link to send. Nothing is saved anywhere except in the link and on this device.'));
 var c0=el('div','card');c0.appendChild(el('h3',null,'Name your set'));var ti=el('input');ti.type='text';ti.maxLength=60;ti.placeholder='Unit 6 polynomials, by Sam';ti.value=D.t;ti.style.width='100%';ti.oninput=function(){D.t=ti.value;save();};c0.appendChild(ti);w.appendChild(c0);
 var box=el('div','mk');w.appendChild(box);function save(){try{localStorage.setItem('rjboard-draft',JSON.stringify(D));}catch(e){}}
 function draw(){box.textContent='';D.c.forEach(function(c,ci){var g=el('div','cg');var n=el('input');n.type='text';n.maxLength=40;n.placeholder='Category '+(ci+1)+' (a topic)';n.value=c.n;n.oninput=function(){c.n=n.value;save();};g.appendChild(n);
   VALS.forEach(function(v,i){var q=c.q[i]||(c.q[i]=['','',['','','']]);var r=el('div','qr');r.appendChild(el('b',null,String(v)));var a=el('textarea');a.placeholder=(i<2?'An easier':i<4?'A harder':'The hardest')+' question';a.maxLength=300;a.value=q[0];a.oninput=function(){q[0]=a.value;save();};var b=el('input');b.type='text';b.placeholder='The right answer';b.maxLength=120;b.value=q[1];b.oninput=function(){q[1]=b.value;save();};r.appendChild(a);r.appendChild(b);
    var wr=el('div','wr');[0,1,2].forEach(function(k){var x=el('input');x.type='text';x.maxLength=120;x.placeholder='Wrong answer '+(k+1)+' (optional)';x.value=(q[2]||[])[k]||'';x.oninput=function(){q[2]=q[2]||['','',''];q[2][k]=x.value;save();};wr.appendChild(x);});r.appendChild(wr);g.appendChild(r);});box.appendChild(g);});}
 draw();var r=el('div','row');r.style.marginTop='12px';var add=el('button','b','Add a category');add.type='button';add.onclick=function(){if(D.c.length<5){D.c.push({n:'',q:[]});draw();}add.disabled=D.c.length>=5;};r.appendChild(add);w.appendChild(r);
 w.appendChild(el('p','hint','Leave the wrong answers blank and players will say their answer, then check it themselves. Add wrong answers and it becomes multiple choice. Use first names only, and nothing private.'));
 var out=el('div','card');out.style.marginTop='14px';out.appendChild(el('h3',null,'Get your link'));var msg=el('p','hint','');var li=el('input','link');li.type='text';li.readOnly=true;li.hidden=true;
 var r2=el('div','row');var mkb=el('button','b p','Make my link');mkb.type='button';var cp=el('button','b','Copy the link');cp.type='button';cp.hidden=true;var pl=el('button','b','Play it now');pl.type='button';pl.hidden=true;var bk=el('button','b','Back');bk.type='button';bk.onclick=function(){setup();};
 function clean(){var C={t:(D.t||'').trim()||'My set',c:[]};D.c.forEach(function(c){var qs=VALS.map(function(v,i){var q=c.q[i]||[];var a=(q[0]||'').trim(),b=(q[1]||'').trim();if(!a||!b)return null;var wr=(q[2]||[]).map(function(x){return (x||'').trim();}).filter(function(x){return x;});return wr.length?[a,b,wr]:[a,b];});if((c.n||'').trim()&&qs.some(function(x){return x;}))C.c.push({n:c.n.trim(),q:qs});});return C;}
 mkb.onclick=function(){var C=clean();if(C.c.length<1){msg.textContent='Name at least one category and give it one question with its answer.';return;}pack(C).then(function(s){li.value=BASE+'#s='+s;li.hidden=false;cp.hidden=false;pl.hidden=false;var n=0;C.c.forEach(function(c){c.q.forEach(function(q){if(q)n++;});});msg.textContent=n+' question'+(n===1?'':'s')+' in '+C.c.length+' categor'+(C.c.length===1?'y':'ies')+'. Send the link in Teams or email.'+(li.value.length>6000?' This link is long. Some apps cut long links, so test it first.':'');pl.onclick=function(){S.custom=C;history.replaceState(null,'','#s='+s);setup();};});};
 cp.onclick=function(){copy(li.value,cp);};r2.appendChild(mkb);r2.appendChild(cp);r2.appendChild(pl);r2.appendChild(bk);out.appendChild(r2);out.appendChild(li);out.appendChild(msg);w.appendChild(out);show(w);}

/* ---------- start ---------- */
function boot(){var h=(location.hash||'').slice(1);var m=/^s=(.+)$/.exec(h);
 if(m){unpack(m[1]).then(function(C){if(!C||!Array.isArray(C.c))throw 0;S.custom={t:String(C.t||'A set').slice(0,60),c:C.c.slice(0,5).map(function(c){return {n:String(c.n||'').slice(0,40),q:(c.q||[]).slice(0,5).map(function(q){return q?[String(q[0]||'').slice(0,300),String(q[1]||'').slice(0,120),(q[2]||[]).slice(0,3).map(function(x){return String(x||'').slice(0,120);})]:null;})};})};setup();}).catch(function(){setup();var p=el('p','hint','That link did not open a set. It may have been cut short.');view.insertBefore(p,view.firstChild);});return;}
 m=/^b=([A-Za-z]+)\.([A-Za-z0-9_-]+)\.([0-9-]+)\.(\d+)$/.exec(h);
 if(m){loadLab(m[1]).then(function(D){var c=D.courses.filter(function(x){return x.id===m[2];})[0],ix=m[3].split('-').map(Number),us=c.units.filter(function(u){return ix.indexOf(u.i)>=0;});if(!us.length)throw 0;S.lab=m[1];S.data=D;S.course=c;S.challenge={D:D,c:c,us:us,seed:+m[4]};challenge();}).catch(function(){setup();});return;}
 m=/^c=([A-Za-z]+)\.([A-Za-z0-9_-]+)$/.exec(h);if(m)S.pre={lab:m[1],course:m[2]};setup();}
function challenge(){var C=S.challenge,w=el('div');w.appendChild(el('h2',null,'You have been challenged: '+C.c.name));w.appendChild(el('p','sub','This is the same board, with the same questions, that a classmate played. Units: '+C.us.map(function(u){return u.t;}).join('; ')+'.'));
 var r=el('div','row');var go=el('button','b p big','Play this board');go.type='button';go.onclick=function(){S.players=1;play(fromUnits(C.D,C.c,C.us,C.seed));};var other=el('button','b','Set up a different board');other.type='button';other.onclick=function(){history.replaceState(null,'',location.pathname);S.pre={lab:S.lab,course:C.c.id};setup();};r.appendChild(go);r.appendChild(other);w.appendChild(r);show(w);}
boot();
})();
'''
page = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Raider Review Board</title>
<meta name="description" content="A points-board review game for Regis Jesuit classes, built from the Raider Labs review questions. Play solo or in teams, or make your own set and send it to a classmate.">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="stylesheet" href="biolab.css?v=202612141800">
<style>{CSS}</style>
</head>
<body>
{mast}
<main class="rb">
  <div id="view"><p class="sub">Loading…</p></div>
  <p class="foot"><a href="classes.html">Find your class: every unit and tool</a><br>Questions come from the Review sets in the Raider Labs tools. Sets you make live only in the link you send; nothing is stored on a server.<br>
  © 2027 Jason Beyer, RJ Ed Tech. <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>. AP® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this site.</p>
</main>
<script src="board-data/index.js?v={V}"></script>
<script>{JS.replace('__V__', V)}</script>
{gc}
</body>
</html>
'''
open(OUT + '/board.html', 'w').write(page); print('board.html', len(page))
