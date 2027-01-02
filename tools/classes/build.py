# Build the Raider Labs "Find your class" page from labs.json (made by extract.py).
# Output: <BioLab>/classes.html, <BioLab>/classes-data.js, and canvas-page.html (body for the PD course page).
import json, re, html, sys, datetime
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/raider-biolab'
labs = json.load(open('labs.json'))
SUB = {'BioLab':'Biology, AP Biology, AP Environmental Science, Genetic Engineering','ChemLab':'Chemistry, Honors and AP Chemistry','PhysLab':'Physics, AP Physics, Engineering, Robotics','MathLab':'Algebra 1 through Calculus 3, Statistics','ForensicsLab':'Forensic Science, cybersecurity','AnatomyLab':'Anatomy & Physiology','SportsMedLab':'Scientific Principles of Athletic Training','HealthLab':'Health','FinanceLab':'Personal Finance','CivicsLab':'Government, economics, social justice','AILab':'How AI works'}
un = lambda s: html.unescape(s or '')
strip = lambda s: re.sub(r'<[^>]+>', '', un(s)).strip()
def sem_map(c):
    m = {}
    for f in c.get('finals_full', []): pass
    return m
import os
BOARD = {}
_bi = OUT + '/board-data/index.js'
if os.path.exists(_bi):
    for x in json.loads(open(_bi).read().split('=', 1)[1].rstrip(';\n')): BOARD[x['lab']] = [c[0] for c in x['courses']]
data = []
for L in labs:
    cs = []
    for c in L['courses']:
        units = [dict(i=u['i'], n=strip(u['n']), t=strip(u['t']), note=strip(u['note']), tools=[[L['T'][x]['h'], strip(L['T'][x]['t'])] for x in u['ids']]) for u in c['units'] if u['ids']]
        cs.append(dict(id=c['id'], name=strip(c['name']), blurb=strip(c['blurb']), units=units, finals=[[f['k'], strip(f['t'])] for f in c['finals']]))
    data.append(dict(name=L['name'], url=L['url'], sub=SUB[L['name']], tools=L['tools'], courses=cs, board=BOARD.get(L['name'], [])))
today = datetime.date(2027, 1, 1).strftime('%B %-d, %Y')
pub = [d for d in data if d['name'] != 'CivicsLab']   # Jason's rule: CivicsLab is not linked from the other lab sites
open(OUT + '/classes-data.js', 'w').write('/* Made by tools/classes/build.py from each lab\'s courses.js. Do not edit by hand: rerun the build. */\nwindow.RAIDER_CLASSES=' + json.dumps(dict(updated=today, labs=pub), ensure_ascii=False, separators=(',', ':')) + ';\n')
mast = open('masthead.html').read().replace('<h1>Raider BioLab</h1>', '<h1>Raider Labs</h1>')
mast = re.sub(r'<p class="tagline">.*?</p>', '<p class="tagline">Find your class · every unit, in the order your class covers it</p>', mast)
gc = open('gc.html').read()
page = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Raider Labs: find your class</title>
<meta name="description" content="Every Raider Labs tool, by class and unit, in the order Regis Jesuit classes cover them.">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="stylesheet" href="biolab.css?v=202612141800">
<style>
.fc-wrap{{max-width:1100px;margin:0 auto;padding:18px 18px 60px}}
.fc-how{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:6px 0 18px}}
.fc-how div{{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-size:16px}}
.fc-how b.n{{display:inline-block;background:var(--rj);color:#fff;width:28px;height:28px;line-height:28px;text-align:center;border-radius:50%;margin-right:8px}}
.fc-find{{position:sticky;top:0;z-index:5;background:var(--bg);padding:10px 0 12px}}
.fc-find label{{display:block;font-weight:700;font-size:18px;margin-bottom:6px}}
.fc-find input{{width:100%;font:inherit;font-size:20px;padding:12px 14px;border:2px solid var(--rj);border-radius:12px;background:var(--card);color:var(--fg)}}
.fc-chips{{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}}
.fc-chips a{{border:1px solid var(--line);background:var(--card);color:var(--fg);padding:6px 12px;border-radius:999px;text-decoration:none;font-weight:600;font-size:15px}}
.fc-chips a:hover{{border-color:var(--rj)}}
.fc-lab{{margin-top:26px;scroll-margin-top:150px}}
.fc-lab>h2{{display:flex;flex-wrap:wrap;align-items:baseline;gap:10px;border-bottom:3px solid var(--rj);padding-bottom:6px;margin:0 0 10px}}
.fc-lab>h2 small{{font-weight:500;color:var(--muted);font-size:15px}}
.fc-lab>h2 a{{margin-left:auto;font-size:15px;color:var(--rj-ink)}}
details.fc-c{{background:var(--card);border:1px solid var(--line);border-radius:12px;margin:10px 0;scroll-margin-top:150px}}
details.fc-c>summary{{cursor:pointer;padding:14px 16px;font-size:19px;font-weight:700;list-style:none;display:flex;gap:12px;align-items:center}}
details.fc-c>summary::-webkit-details-marker{{display:none}}
details.fc-c>summary::before{{content:"+";display:inline-block;width:28px;height:28px;line-height:26px;text-align:center;border-radius:8px;background:var(--rj);color:#fff;font-weight:700;flex:0 0 auto}}
details.fc-c[open]>summary::before{{content:"–"}}
details.fc-c>summary span{{margin-left:auto;font-size:14px;font-weight:500;color:var(--muted);white-space:nowrap}}
.fc-body{{padding:0 16px 16px}}
.fc-blurb{{color:var(--muted);margin:0 0 10px}}
.fc-u{{display:grid;grid-template-columns:44px 1fr;gap:0 12px;position:relative;padding-bottom:14px}}
.fc-u::before{{content:"";position:absolute;left:21px;top:40px;bottom:0;width:2px;background:var(--line)}}
.fc-u:last-of-type::before{{display:none}}
.fc-dot{{width:44px;height:44px;border-radius:50%;background:var(--card2);border:2px solid var(--rj);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:16px}}
.fc-u h3{{margin:0;font-size:17px;line-height:1.3}}
.fc-u h3 em{{font-style:normal;color:var(--rj-ink);font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;display:block}}
.fc-note{{color:var(--muted);font-size:14px;margin:2px 0 0}}
.fc-tools{{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}}
.fc-tools a{{border:1px solid var(--line);background:var(--card2);color:var(--fg);padding:7px 12px;border-radius:9px;text-decoration:none;font-size:15px}}
.fc-tools a:hover,.fc-tools a:focus{{border-color:var(--rj);color:var(--rj-ink)}}
.fc-tools a.all{{background:var(--rj);border-color:var(--rj);color:#fff;font-weight:700}}
.fc-fin{{margin-top:6px;padding-top:12px;border-top:1px dashed var(--line)}}
.fc-fin b{{display:block;margin-bottom:6px}}
.fc-none{{padding:30px 0;font-size:18px;color:var(--muted)}}
.fc-foot{{margin-top:36px;color:var(--muted);font-size:14px;border-top:1px solid var(--line);padding-top:14px}}
body.embed .rj-masthead,body.embed .fc-how,body.embed .fc-foot{{display:none}}
body.embed .fc-wrap{{padding-top:6px}}
@media (max-width:700px){{.fc-how{{grid-template-columns:1fr}}details.fc-c>summary span{{display:none}}}}
</style>
</head>
<body>
{mast}
<main class="fc-wrap">
  <div class="fc-how" aria-label="How to use this page">
    <div><b class="n">1</b><b>Find your class.</b> Type it, or pick a lab below.</div>
    <div><b class="n">2</b><b>Open your unit.</b> Units are in the order your class covers them.</div>
    <div><b class="n">3</b><b>Pick a tool.</b> Each one opens with a question and walks you through.</div>
  </div>
  <div class="fc-find">
    <label for="q">What class are you in?</label>
    <input id="q" type="search" placeholder="Type a class or a topic: Biology, Algebra 2, AP Physics, circles…" autocomplete="off">
    <div class="fc-chips" id="chips"></div>
  </div>
  <div id="list"></div>
  <p class="fc-none" id="none" hidden>No class or topic matches that. Try a shorter word, or clear the box to see every lab.</p>
  <p class="fc-foot">Unit order comes from each RJ teacher’s Canvas course. Your teacher decides what your class uses. Updated <span id="upd"></span>.<br>
  © 2026 Jason Beyer, RJ Ed Tech. <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>. AP® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this site.</p>
</main>
<script src="classes-data.js?v={datetime.datetime(2027,1,1,23,30).strftime('%Y%m%d%H%M')}"></script>
<script>
(function(){{
var D=window.RAIDER_CLASSES,Q=new URLSearchParams(location.search);if(Q.get('embed'))document.body.classList.add('embed');
var esc=function(s){{return String(s).replace(/[&<>"]/g,function(c){{return {{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}}[c];}});}};
var list=document.getElementById('list'),chips=document.getElementById('chips'),h='';
document.getElementById('upd').textContent=D.updated;
D.labs.forEach(function(L){{
 var a=document.createElement('a');a.href='#'+L.name;a.textContent=L.name;chips.appendChild(a);
 h+='<section class="fc-lab" id="'+L.name+'" data-lab="'+esc(L.name+' '+L.sub)+'"><h2>'+L.name+' <small>'+esc(L.sub)+'</small><a href="'+L.url+'" target="_blank" rel="noopener">Open '+L.name+' →</a></h2>';
 if(!L.courses.length)h+='<details class="fc-c" data-s="'+esc((L.name+' '+L.sub).toLowerCase())+'"><summary>'+esc(L.sub)+'<span>'+L.tools+' tools</span></summary><div class="fc-body"><p class="fc-blurb">This lab is one path from start to finish, not split by class.</p><div class="fc-tools"><a class="all" href="'+L.url+'" target="_blank" rel="noopener">Open '+L.name+'</a></div></div></details>';
 L.courses.forEach(function(c){{
  var n=c.units.reduce(function(s,u){{return s+u.tools.length;}},0),txt=[L.name,c.name,c.blurb];
  var b='<div class="fc-body">'+(c.blurb?'<p class="fc-blurb">'+esc(c.blurb)+'</p>':'');
  c.units.forEach(function(u,k){{txt.push(u.n,u.t);u.tools.forEach(function(t){{txt.push(t[1]);}});
   b+='<div class="fc-u"><div class="fc-dot" aria-hidden="true">'+(k+1)+'</div><div><h3>'+(u.n?'<em>'+esc(u.n)+'</em>':'')+esc(u.t)+'</h3>'+(u.note?'<p class="fc-note">'+esc(u.note)+'</p>':'')+'<div class="fc-tools"><a class="all" href="'+L.url+'#u-'+c.id+'-'+u.i+'" target="_blank" rel="noopener">Open this unit</a>'+u.tools.map(function(t){{return '<a href="'+L.url+'#'+t[0]+'" target="_blank" rel="noopener">'+esc(t[1])+'</a>';}}).join('')+'</div></div></div>';}});
  if(L.board&&L.board.indexOf(c.id)>=0)b+='<div class="fc-fin"><b>Play it as a game</b><div class="fc-tools"><a class="all" href="board.html#c='+L.name+'.'+c.id+'" target="_blank" rel="noopener">Review board: play for points</a></div></div>';
  if(c.finals.length)b+='<div class="fc-fin"><b>Review for a final or the AP exam</b><div class="fc-tools">'+c.finals.map(function(f){{return '<a href="'+L.url+'#f-'+c.id+'-'+f[0]+'" target="_blank" rel="noopener">'+esc(f[1])+'</a>';}}).join('')+'</div></div>';
  h+='<details class="fc-c" id="'+L.name+'-'+c.id+'" data-s="'+esc(txt.join(' ').toLowerCase())+'"><summary>'+esc(c.name)+'<span>'+c.units.length+' units · '+n+' tools</span></summary>'+b+'</div></details>';
 }});
 h+='</section>';
}});
list.innerHTML=h;
var q=document.getElementById('q'),none=document.getElementById('none');
function filter(){{var v=q.value.trim().toLowerCase(),words=v.split(/\\s+/).filter(Boolean),any=false;
 list.querySelectorAll('.fc-lab').forEach(function(sec){{var show=0;sec.querySelectorAll('details.fc-c').forEach(function(d){{var name=d.querySelector('summary').firstChild.textContent.toLowerCase(),s=d.getAttribute('data-s');
   var ok=!words.length||words.every(function(w){{return s.indexOf(w)>=0;}});d.hidden=!ok;if(ok)show++;
   if(words.length&&ok&&name.indexOf(v)>=0&&list.querySelectorAll('details.fc-c:not([hidden])').length<4)d.open=true;}});
  sec.hidden=!show;if(show)any=true;}});
 var vis=list.querySelectorAll('details.fc-c:not([hidden])');if(words.length&&vis.length===1)vis[0].open=true;none.hidden=any;}}
q.addEventListener('input',filter);
function fromHash(){{var id=decodeURIComponent((location.hash||'').slice(1));if(!id)return;var el=document.getElementById(id);if(el){{if(el.tagName==='DETAILS')el.open=true;el.scrollIntoView();}}}}
window.addEventListener('hashchange',fromHash);if(Q.get('q')){{q.value=Q.get('q');filter();}}fromHash();
}})();
</script>
{gc}
</body>
</html>
'''
open(OUT + '/classes.html', 'w').write(page)
json.dump(data, open('classes-all.json', 'w'), ensure_ascii=False)
print('public labs', len(pub), 'courses', sum(len(d['courses']) for d in pub), 'units', sum(len(c['units']) for d in pub for c in d['courses']), 'bytes', len(page))
