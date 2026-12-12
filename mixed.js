/* Mixed practice (mixed.js): one shuffled practice set drawn from every tool in a unit path or final review,
   ending with a "Topics to review" list ranked by misses and a retry of the missed questions.
   Idea learned from Mr. Billy Willson's AP Physics Study Showdown (https://wpwillson.github.io/Physics-Study-Game/):
   mix the questions, name the topics a student should go back to, and let the keyboard answer. No code or questions of his are used.
   Loads after BioLab.start(). Uses only the engine's public data (BioLab.COURSES, BioLab.defs, def.review), so engine.js is untouched.
   Also adds A-D / 1-4 / N keyboard answering to every tool's own review questions.
   Nothing leaves the device: the best score is kept in localStorage; the set in play is kept in memory only. */
(function(){
'use strict';
const BL=window.BioLab;if(!BL||!BL.defs)return;
const meta=n=>{const m=document.querySelector('meta[name="'+n+'"]');return m?m.content:null;};
const KEY=(meta('lab-key')||'rjbiolab')+'-mixed-best-',LAB=meta('lab-name')||'Raider BioLab';
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const atLeast=l=>{try{return BL.h.atLeast(l)}catch(e){return true}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plain=h=>{const d=document.createElement('div');d.innerHTML=h;return (d.textContent||'').replace(/\s+/g,' ').trim();};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const LET='ABCDEFGH',KIND={real:'In the real world',test:'On the test',ap:'AP-style'},ORDER={test:0,real:1,ap:2};
const LENGTHS=[['Quick',5],['Standard',10],['Long',20]];

/* ---------- which unit or final is on screen, and its questions ---------- */
function parse(id){const C=BL.COURSES||[];let m=/^u-(.+)-(\d+)$/.exec(id||'');
  if(m){const c=C.find(x=>x.id===m[1]),u=c&&c.units&&c.units[+m[2]];return u?{id,c,title:u.t,ids:(u.ids||[]).slice(),final:false}:null;}
  m=/^f-(.+)-(\d+)$/.exec(id||'');if(!m)return null;const c=C.find(x=>x.id===m[1]),f=c&&c.finals&&c.finals[+m[2]];if(!f)return null;const ids=[];
  (f.units||[]).forEach(e=>{const i=Array.isArray(e)?e[0]:e,only=Array.isArray(e)?e[1]:null,u=c.units[i];if(u)(u.ids||[]).forEach(t=>{if((!only||only.includes(t))&&!ids.includes(t))ids.push(t);});});
  return {id,c,title:f.t,ids,final:true};}
function pool(U){const out=[];U.ids.forEach(t=>{const d=BL.defs.find(x=>x.id===t||x.hash===t);if(!d||!d.review)return;
  (d.review.questions||[]).forEach(q=>{if(!q||!q.id||!atLeast(q.lvl))return;const mc=Array.isArray(q.choices)&&q.choices.length>1&&typeof q.correct==='number';
    const num=q.num&&isFinite(q.num.ans)&&isFinite(q.num.tol);if(mc||num)out.push({d,q,num:!mc});});});return out;}

/* ---------- state ---------- */
let U=null,S=null,host=null,card=null;
const page=()=>document.getElementById('unitpage');
function mount(){const el=page();if(!el||el.hidden)return;const id=(location.hash||'').slice(1).split('@')[0];const u=parse(id);
  if(!u){return;}if(el.querySelector('.mx-card'))return;const P=pool(u);if(P.length<4)return;
  U=u;host=el;if(S&&S.uid!==u.id)S=null;card=document.createElement('section');card.className='mx-card';card.setAttribute('aria-label','Mixed practice');
  const after=el.querySelector('.u-missed')||el.querySelector('.lede');if(after&&after.parentNode===el)after.after(card);else el.insertBefore(card,el.firstChild);
  render();}
function setOn(on){if(host)host.classList.toggle('mx-on',!!on);}

/* ---------- views ---------- */
function render(){if(!card)return;if(!S){setOn(false);return intro();}setOn(true);(S.view==='done'?results:question)();}
function intro(){const P=pool(U),tools=new Set(P.map(x=>x.d.id)).size,best=+store.get(KEY+U.id)||0;
  const opts=LENGTHS.filter(([,n],k)=>k===0||P.length>=n);
  card.innerHTML=`<p class="mx-eye">Mixed practice</p><h3>${U.final?'Mix it up before the final':'Mix up the whole unit'}</h3>
  <p class="mx-p">One shuffled set from all ${tools} tool${tools===1?'':'s'} here (${P.length} questions to draw from). Every answer comes with the worked steps. At the end you get a list of <b>topics to review</b>, with links straight to them.</p>
  <div class="row mx-row">${opts.map(([l,n],k)=>`<button type="button" class="btn${k===0?' primary':''}" data-mx-n="${Math.min(n,P.length)}">${l}: ${Math.min(n,P.length)} questions</button>`).join('')}</div>
  <p class="help mx-help">Press A to D (or 1 to 4) to answer and N for the next question.${best?` Your best here: <b>${best}%</b>.`:''}</p>`;
  card.querySelectorAll('[data-mx-n]').forEach(b=>b.addEventListener('click',()=>start(shuffle(P).slice(0,+b.dataset.mxN),false)));}
function start(items,retry){items=items.slice().sort((a,b)=>(ORDER[a.q.kind]??1)-(ORDER[b.q.kind]??1));
  S={uid:U.id,retry,i:0,view:'q',streak:0,best:0,qs:items.map(x=>({d:x.d,q:x.q,num:x.num,o:x.num?null:(x.q.fixed?x.q.choices.map((_,i)=>i):shuffle(x.q.choices.map((_,i)=>i))),done:false,ok:false,pick:null,val:''}))};
  render();focusCard();}
function focusCard(){if(!card)return;const t=card.querySelector('.mx-verdict')||card.querySelector('.mx-q')||card;if(t.focus)t.focus({preventScroll:true});
  window.scrollTo(0,Math.max(0,card.getBoundingClientRect().top+window.scrollY-12));}
function hud(){const a=S.qs.filter(x=>x.done),ok=a.filter(x=>x.ok).length;
  return `<div class="mx-hud"><span>Question <b>${Math.min(S.i+1,S.qs.length)} of ${S.qs.length}</b></span><span>Right <b>${ok} of ${a.length}</b></span><span class="${S.streak>=3?'hot':''}">In a row <b>${S.streak}</b></span><span class="mx-sp"></span><button type="button" class="linkbtn" data-mx="quit">Stop and go back to the list</button></div>`;}
function question(){const x=S.qs[S.i],q=x.q,last=S.i===S.qs.length-1;let input;
  if(x.num)input=`<div class="rv-num"><label for="mx-num">Your answer${q.num.unit?` (${esc(q.num.unit)})`:''}</label><div class="row"><input id="mx-num" class="vl-in" inputmode="decimal" autocomplete="off" value="${esc(x.val)}"${x.done?' disabled':''}>${x.done?'':'<button type="button" class="btn primary" data-mx="check">Check</button>'}</div>${x.done&&!x.ok?`<p class="mx-ans">Answer: <b>${esc(q.num.ans)}${q.num.unit?' '+esc(q.num.unit):''}</b></p>`:''}</div>`;
  else input=`<div class="choices">${x.o.map((n,k)=>{const cl=x.done?(n===q.correct?' right':k===x.pick?' wrong':''):'';const mk=x.done&&n===q.correct?'<b>Correct answer: </b>':x.done&&k===x.pick?'<b>Your answer: </b>':'';
    return `<button type="button" class="choice mx-ch${cl}" data-mx-pick="${k}"${x.done?' disabled':''}><span class="mx-l" aria-hidden="true">${LET[k]}</span><span>${mk}${q.choices[n]}</span></button>`;}).join('')}</div>`;
  const fb=x.done?`<div class="rv-fb"><p class="verdict mx-verdict ${x.ok?'ok':'no'}" tabindex="-1">${x.ok?'Right.':'Not quite. Here’s how it works.'}</p>${(q.steps||[]).length?`<ol class="rv-steps">${q.steps.map(s=>`<li>${s}</li>`).join('')}</ol>`:''}</div>
    <div class="row mx-row"><button type="button" class="btn primary" data-mx="next">${last?'See my results':'Next question'}</button></div>`:'';
  card.innerHTML=hud()+`<p class="mx-meta"><span class="mx-tag">${esc(x.d.tab||x.d.title||'')}</span>${KIND[q.kind]?`<span>${KIND[q.kind]}</span>`:''}</p><div class="rv-q mx-q" tabindex="-1">${q.q}</div>${input}${fb}<p class="mx-live vh" aria-live="polite"></p>`;
  card.querySelectorAll('[data-mx-pick]').forEach(b=>b.addEventListener('click',()=>pick(+b.dataset.mxPick)));
  on('check',check);on('next',next);on('quit',quit);
  paceQ(x);
  const ni=card.querySelector('#mx-num');if(ni&&!ni.disabled){ni.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check();}});}}
/* Same short "read it first" wait the tools use before answers unlock (?pace=off turns it off everywhere). */
let paceT=0,paceUntil=0;
function paceQ(x){clearTimeout(paceT);paceUntil=0;if(x.done||x.num||x.paced||store.get('raider-labs-pace')==='off')return;const btns=[...card.querySelectorAll('[data-mx-pick]')],box=card.querySelector('.choices');if(!btns.length||!box)return;
  const w=plain(x.q.q).split(/\s+/).length,ms=Math.round(Math.min(5000,Math.max(3000,w*1000/12)));paceUntil=performance.now()+ms;
  const cue=document.createElement('span');cue.className='pace-cue';cue.setAttribute('role','status');cue.innerHTML=`<span>Read the question</span><i style="--pace:${ms}ms"></i>`;box.parentNode.insertBefore(cue,box);
  btns.forEach(b=>{b.classList.add('pace-wait');b.setAttribute('aria-disabled','true');});
  paceT=setTimeout(()=>{x.paced=true;paceUntil=0;cue.remove();btns.forEach(b=>{b.classList.remove('pace-wait');b.removeAttribute('aria-disabled');});},ms);}
const on=(k,f)=>{const b=card.querySelector(`[data-mx=${k}]`);if(b)b.addEventListener('click',f);};
function settle(x,ok){x.done=true;x.ok=ok;S.streak=ok?S.streak+1:0;S.best=Math.max(S.best,S.streak);render();focusCard();const l=card.querySelector('.mx-live');if(l)l.textContent=ok?'Right.':'Not quite.';}
function pick(k){const x=S&&S.qs[S.i];if(!x||x.done||x.num||k<0||k>=x.o.length)return;if(paceUntil&&performance.now()<paceUntil){const c=card.querySelector('.pace-cue');if(c){c.classList.remove('pace-nudge');void c.offsetWidth;c.classList.add('pace-nudge');}return;}x.pick=k;settle(x,x.o[k]===x.q.correct);}
function check(){const x=S&&S.qs[S.i];if(!x||x.done||!x.num)return;const inp=card.querySelector('#mx-num'),raw=(inp.value||'').trim(),v=parseFloat(raw.replace(/,/g,''));if(!isFinite(v)){inp.focus();return;}
  x.val=raw;settle(x,Math.abs(v-x.q.num.ans)<=x.q.num.tol);}
function next(){if(!S||S.view!=='q'||!S.qs[S.i].done)return;if(S.i<S.qs.length-1){S.i++;}else S.view='done';render();focusCard();}
function quit(){S=null;render();focusCard();}
function link(d,mode){return '#'+d.hash+'@'+mode+'@'+U.id;}
function topics(){const T={};S.qs.forEach(x=>{const t=T[x.d.id]=T[x.d.id]||{d:x.d,n:0,miss:0};t.n++;if(!x.ok)t.miss++;});
  return Object.values(T).filter(t=>t.miss).sort((a,b)=>b.miss-a.miss||b.miss/b.n-a.miss/a.n);}
function summary(){const ok=S.qs.filter(x=>x.ok).length,W=topics();
  return [`${LAB}: ${U.c.name}, ${U.title}`,`Mixed practice${S.retry?' (second try at the ones I missed)':''}: ${ok} of ${S.qs.length} right. Most in a row: ${S.best}.`,
    W.length?'Topics to review: '+W.map(t=>`${t.d.tab||t.d.title} (missed ${t.miss} of ${t.n})`).join('; ')+'.':'No missed questions.',
    'Missed questions: '+(S.qs.filter(x=>!x.ok).map(x=>plain(x.q.q).slice(0,90)).join(' | ')||'none')].join('\n');}
function results(){const n=S.qs.length,ok=S.qs.filter(x=>x.ok).length,pct=Math.round(100*ok/n),W=topics(),missed=S.qs.filter(x=>!x.ok);let pb=false;
  if(!S.retry&&!S.saved){S.saved=true;const b=+store.get(KEY+U.id)||0;if(pct>b&&n>=5){store.set(KEY+U.id,String(pct));S.pb=b>0;}}pb=!!S.pb;
  const rows=W.map(t=>{const d=t.d,first=d.learn||(d.tour&&d.tour.length)?`<a class="btn" href="${link(d,'guided')}">${d.learn?'Learn it':'Guided walkthrough'}</a>`:`<a class="btn" href="${link(d,'lab')}">Open the tool</a>`;
    return `<li><span class="mx-t"><b>${esc(d.tab||d.title||'')}</b><span>missed ${t.miss} of ${t.n}</span></span><span class="mx-go">${first}<a class="btn" href="${link(d,d.learn&&(d.challenges||d.review)?'test':'review')}">All its questions</a></span></li>`;}).join('');
  card.innerHTML=`<p class="mx-eye">Mixed practice${S.retry?': second try':''}</p>${pb?'<p class="mx-pb">New personal best!</p>':''}<h3 class="mx-res" tabindex="-1">You got ${ok} of ${n} right (${pct}%).</h3>
  <p class="mx-p">Most in a row: <b>${S.best}</b>.${W.length?'':' You didn’t miss any. Try a longer set, or move on to the free-response practice if your course has it.'}</p>
  ${W.length?`<h4>Topics to review</h4><p class="help">Most missed first. Open the walkthrough for the idea, then come back and retry.</p><ul class="mx-topics">${rows}</ul>`:''}
  <div class="row mx-row">${missed.length?`<button type="button" class="btn primary" data-mx="retry">Retry the ${missed.length} I missed</button>`:''}<button type="button" class="btn${missed.length?'':' primary'}" data-mx="again">New set</button><button type="button" class="btn" data-mx="copy">Copy my results for Canvas</button><button type="button" class="btn" data-mx="quit">Back to the list</button><span class="mx-msg" aria-live="polite"></span></div>
  <textarea class="mx-out" rows="4" readonly hidden aria-label="Your results, ready to copy"></textarea>`;
  on('retry',()=>start(missed,true));on('again',()=>{S=null;render();focusCard();});on('quit',quit);
  on('copy',()=>{const t=summary(),out=card.querySelector('.mx-out'),msg=card.querySelector('.mx-msg');out.value=t;out.hidden=false;
    const fb=()=>{out.focus();out.select();msg.textContent='Selected. Press Ctrl+C to copy.';};try{navigator.clipboard.writeText(t).then(()=>{msg.textContent='Copied. Paste it into Canvas.';},fb);}catch(e){fb();}});
  const h=card.querySelector('.mx-res');if(h)h.focus({preventScroll:true});}

/* ---------- keyboard: mixed practice, and every tool's own review questions ---------- */
const vis=el=>!!(el&&el.offsetParent!==null);
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,tag=t&&t.tagName;
  if(/^(INPUT|TEXTAREA|SELECT)$/.test(tag||'')||(t&&t.isContentEditable))return;const k=(e.key||'').toLowerCase();
  let i='abcd'.indexOf(k);if(k.length!==1)i=-1;if(i<0&&k.length===1)i='1234'.indexOf(k);const nx=k==='n';if(i<0&&!nx)return;
  if(S&&S.view==='q'&&vis(card)){const x=S.qs[S.i];if(nx&&x.done){e.preventDefault();next();}else if(i>=0&&!x.done&&!x.num&&i<x.o.length){e.preventDefault();pick(i);}return;}
  const a=document.activeElement,boxes=[...document.querySelectorAll('.panel.review')].filter(vis);if(boxes.length!==1)return;const box=boxes[0];
  if(a&&a!==document.body&&!box.contains(a))return;
  if(nx){const b=box.querySelector('[data-rv=next].primary');if(b){e.preventDefault();b.click();}return;}
  const picks=box.querySelectorAll('[data-rv-pick]:not([disabled])');if(i<picks.length){e.preventDefault();picks[i].click();}});

/* ---------- styles (uses the lab's own colors) ---------- */
const css=document.createElement('style');css.textContent=`
.mx-card{margin:14px 0 18px;padding:16px 18px;border:1px solid var(--line);border-left:4px solid var(--rj);border-radius:10px;background:var(--card);max-width:80ch}
.mx-card h3{margin:2px 0 6px}.mx-card h4{margin:14px 0 2px}.mx-eye{margin:0;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--rj-ink)}
.mx-p{margin:0 0 10px;max-width:70ch}.mx-row{margin-top:10px;flex-wrap:wrap;gap:8px;align-items:center}.mx-help{margin:8px 0 0}
.unitpage.mx-on>*:not(.mx-card){display:none}
.mx-hud{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin-bottom:10px;font-size:14px;color:var(--muted)}
.mx-hud>span:not(.mx-sp){background:var(--card2);border:1px solid var(--line);border-radius:99px;padding:3px 12px}.mx-hud b{color:var(--fg);margin-left:4px}.mx-hud .hot b{color:var(--good)}.mx-sp{flex:1}
.mx-meta{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;margin:0 0 6px;font-size:13px;color:var(--muted)}.mx-tag{background:var(--card2);border:1px solid var(--line);border-radius:8px;padding:1px 10px;color:var(--fg);font-weight:600}
.mx-q:focus,.mx-res:focus,.mx-verdict:focus{outline:0}.mx-ch{display:flex;gap:10px;align-items:flex-start;width:100%}
.mx-l{flex:none;width:26px;height:26px;border-radius:7px;border:1px solid var(--line);display:grid;place-items:center;font-weight:700;font-size:13px;color:var(--muted);background:var(--card)}
.mx-ans{margin:8px 0 0}.mx-pb{display:inline-block;margin:6px 0 0;padding:2px 12px;border-radius:99px;background:var(--good);color:#fff;font-weight:700;font-size:13px}
.mx-topics{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:8px}.mx-topics li{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--card2)}
.mx-t{display:flex;flex-direction:column}.mx-t span{font-size:13px;color:var(--muted)}.mx-go{display:flex;flex-wrap:wrap;gap:6px}.mx-go .btn{text-decoration:none;color:var(--fg)}
.mx-out{display:block;width:100%;margin-top:10px;font:13px/1.4 var(--font,inherit);border:1px solid var(--line);border-radius:8px;padding:8px;background:var(--card2);color:var(--fg)}.mx-msg{font-size:13px;color:var(--muted)}`;
document.head.appendChild(css);

/* ---------- boot: add the card whenever the engine draws a unit path or final review ---------- */
function boot(){const el=page();if(!el){return setTimeout(boot,300);}
  new MutationObserver(()=>{if(!el.querySelector('.mx-card')){card=null;el.classList.remove('mx-on');mount();}}).observe(el,{childList:true,attributes:true,attributeFilter:['hidden']});
  window.addEventListener('hashchange',()=>{const id=(location.hash||'').slice(1).split('@')[0];if(S&&S.uid!==id){S=null;el.classList.remove('mx-on');}setTimeout(mount,0);});
  mount();}
boot();
})();
