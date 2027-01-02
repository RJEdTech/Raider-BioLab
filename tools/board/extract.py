# Question bank for the Raider Labs review board: every lab's review questions, grouped by course and unit.
# Loads each lab clone in a browser. Writes <BioLab>/board-data/<Lab>.js and board-data/index.js.
import json, subprocess, time, os, sys, re
from playwright.sync_api import sync_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/raider-biolab'
LABS = ['BioLab', 'ChemLab', 'PhysLab', 'MathLab', 'ForensicsLab', 'AnatomyLab', 'SportsMedLab', 'HealthLab', 'FinanceLab']   # CivicsLab is not linked from other lab sites; AILab has no course paths
INIT = "(()=>{window.__REV={};const f=()=>{const B=window.BioLab;if(B&&B.addReview&&!B.__w){B.__w=1;const o=B.addReview;B.addReview=x=>{Object.assign(window.__REV,x||{});return o(x);};}else if(!B||!B.__w)setTimeout(f,0);};f();})()"
JS = r"""()=>{const B=window.BioLab,pick=t=>typeof t==='string'?t:(t&&(t.bio||t.honors||t.ap))||'';const ev=(x,s)=>{try{return typeof x==='function'?x(s):x}catch(e){return null}};
 const bank={};B.defs.forEach(d=>{const sim=B.sims&&B.sims[d.id];const R=(window.__REV[d.id]&&window.__REV[d.id].questions)||(d.review&&d.review.questions)||[];const qs=[];
  R.forEach(q=>{const text=ev(q.q,sim);if(!text||typeof text!=='string')return;const c=q.correct!=null?q.correct:q.answer;
   if(Array.isArray(q.choices)&&Number.isInteger(c)&&q.choices.length>=2&&q.choices.every(x=>typeof x==='string'))qs.push({q:text,c:q.choices,a:c,l:q.lvl||'bio',w:(q.steps||[]).filter(s=>typeof s==='string')});
   else if(q.num&&Number.isFinite(q.num.ans))qs.push({q:text,n:q.num.ans,t:q.num.tol!=null?q.num.tol:Math.abs(q.num.ans)*0.01,u:q.num.unit||'',l:q.lvl||'bio',w:(q.steps||[]).filter(s=>typeof s==='string')});});
  if(qs.length)bank[d.id]={t:pick(d.tab)||pick(d.title),h:d.hash||d.id,q:qs};});
 const courses=(B.COURSES||[]).map(c=>({id:c.id,name:c.name,units:(c.units||[]).map((u,i)=>({i,n:u.n||'',t:u.t||'',ids:(u.ids||[]).filter(x=>bank[x])})).filter(u=>u.ids.length)})).filter(c=>c.units.length);
 return {bank,courses};}"""
strip = lambda s: re.sub(r'<[^>]+>', '', s or '')
idx = []
os.makedirs(OUT + '/board-data', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for k, lab in enumerate(LABS):
        s = subprocess.Popen(['python3', '-m', 'http.server', str(8850 + k)], cwd=f'/home/claude/raider-{lab.lower()}', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8)
        pg = b.new_page(); pg.add_init_script(INIT); pg.route('**/gc.zgo.at/**', lambda r: r.abort()); pg.goto(f'http://localhost:{8850 + k}/index.html?pace=off'); pg.wait_for_timeout(2500)
        d = pg.evaluate(JS); pg.close(); s.terminate()
        used = set(x for c in d['courses'] for u in c['units'] for x in u['ids']); d['bank'] = {k2: v for k2, v in d['bank'].items() if k2 in used}
        for c in d['courses']: c['name'] = strip(c['name']).replace('&amp;', '&')
        nq = sum(len(v['q']) for v in d['bank'].values()); lv = {}
        for v in d['bank'].values():
            for q in v['q']: lv[q['l']] = lv.get(q['l'], 0) + 1
        js = f"/* Made by tools/board/extract.py from {lab}'s review questions. Do not edit by hand. */\n(window.RAIDER_BOARD=window.RAIDER_BOARD||{{}})[{json.dumps(lab)}]=" + json.dumps(dict(url=f'https://rjedtech.github.io/Raider-{lab}/', **d), ensure_ascii=False, separators=(',', ':')) + ';\n'
        open(f'{OUT}/board-data/{lab}.js', 'w').write(js)
        idx.append(dict(lab=lab, courses=[[c['id'], c['name'], len(c['units'])] for c in d['courses']]))
        print(lab, 'tools', len(d['bank']), 'questions', nq, lv, 'courses', len(d['courses']), 'KB', len(js) // 1024)
    b.close()
open(OUT + '/board-data/index.js', 'w').write('window.RAIDER_BOARD_INDEX=' + json.dumps(idx, ensure_ascii=False, separators=(',', ':')) + ';\n')
