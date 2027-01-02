# Read every lab's real course paths and tool names by loading the site itself (local clone) in a browser.
import json, subprocess, time
from playwright.sync_api import sync_playwright
LABS=[['Raider-BioLab','BioLab'],['Raider-ChemLab','ChemLab'],['Raider-PhysLab','PhysLab'],['Raider-MathLab','MathLab'],['Raider-ForensicsLab','ForensicsLab'],['Raider-AnatomyLab','AnatomyLab'],['Raider-SportsMedLab','SportsMedLab'],['Raider-HealthLab','HealthLab'],['Raider-FinanceLab','FinanceLab'],['Raider-CivicsLab','CivicsLab'],['Raider-AILab','AILab']]
JS="""()=>{const B=window.BioLab,T={};const pick=t=>typeof t==='string'?t:(t&&(t.bio||t.honors||t.ap))||'';
 B.defs.forEach(d=>T[d.id]={t:pick(d.tab)||pick(d.title)||d.id,h:d.hash||d.id,card:pick(d.card)});
 const C=(B.COURSES||[]).map(c=>({id:c.id,name:c.name,blurb:c.blurb||'',units:(c.units||[]).map((u,i)=>({i,n:u.n||'',t:u.t||'',note:u.note||'',ids:(u.ids||[]).filter(x=>T[x]),miss:(u.ids||[]).filter(x=>!T[x]),links:(u.links||[]).map(l=>({t:l.t||l.title||l.label||'',u:l.u||l.url||l.href||''}))})),finals:(c.finals||[]).map((f,k)=>({k,t:f.t}))}));
 const used=new Set(C.flatMap(c=>c.units.flatMap(u=>u.ids)));
 return {tools:B.defs.length,T,courses:C,loose:B.defs.filter(d=>!used.has(d.id)).map(d=>d.id)};}"""
out=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for i,(repo,name) in enumerate(LABS):
        port=8800+i; s=subprocess.Popen(['python3','-m','http.server',str(port)],cwd='/home/claude/'+repo.lower(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.8)
        pg=b.new_page(); pg.route('**/*goatcounter*',lambda r:r.abort()); pg.route('**/gc.zgo.at/**',lambda r:r.abort()); pg.goto(f'http://localhost:{port}/index.html'); pg.wait_for_timeout(1500)
        d=pg.evaluate(JS); d.update(repo=repo,name=name,url=f'https://rjedtech.github.io/{repo}/'); out.append(d); pg.close(); s.terminate()
        print(name,'tools',d['tools'],'courses',len(d['courses']),'units',sum(len(c['units']) for c in d['courses']),'missing',sum(len(u['miss']) for c in d['courses'] for u in c['units']),'loose',len(d['loose']),'|',', '.join(c['name'] for c in d['courses']))
    b.close()
json.dump(out,open('labs.json','w'))
