import os
from pathlib import Path
Path('review/runs').mkdir(parents=True,exist_ok=True)
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json,os
base="http://127.0.0.1:"+sys.argv[1]
out=Path('review/runs')/('member' if 'auth' in sys.argv else 'site');out.mkdir(exist_ok=True)
routes=['/','/builder','/funding-lab','/pricing','/login','/tools','/tools/xauusd-calculator','/tools/drawdown-calculator','/tools/risk-reward-calculator','/tools/pip-value-calculator','/giveaways','/about','/contact','/privacy','/refund-policy','/security','/terms','/us','/global']
if 'auth' in sys.argv:routes=['/workspace','/workspace/billing','/workspace/canvas/new','/builder?strategy=demo-1']
def key(r):return r.strip('/').replace('/','_').split('?')[0] or 'home'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
 context=browser.new_context()
 context.route("**/*",lambda r:r.continue_() if r.request.url.startswith(("http://127.0.0.1:",'data:','blob:')) else r.abort())
 p=context.new_page();p.set_default_timeout(18000)
 if "auth" in sys.argv:
  p.goto(base+"/login")
  p.get_by_role("button",name="Sign In",exact=True).click()
  p.wait_for_url("**/workspace")
 errors=[];p.on('pageerror',lambda err:errors.append(str(err)[:150]))
 result=[];links=set()
 for width in ([320,390,768,1440] if 'all' in sys.argv else [360,1366]):
  p.set_viewport_size({'width':width,'height':840})
  for path in routes:
   errors.clear()
   try:
    res=p.goto(base+path,wait_until='load')
    p.wait_for_timeout(280)
    if path.startswith('/builder'):p.get_by_label('Robot Name').wait_for()
    if path.startswith('/builder?'):assert p.get_by_label('Robot Name').input_value()=='Gold momentum'
    info=p.evaluate('''()=>({title:document.title,heading:document.querySelector("h1")?.innerText,links:[...document.links].map(a=>a.getAttribute("href")).filter(a=>a?.startsWith("/")),overflow:document.documentElement.scrollWidth-innerWidth,cut:[...document.querySelectorAll("input,button,a,select,h1,h2,textarea")].filter(e=>e.getBoundingClientRect().right>innerWidth+3&&e.getBoundingClientRect().width>0).map(e=>e.innerText?.slice(0,30)||e.tagName).slice(0,8),short:document.body.innerText.length<100})''')
    links.update(info.pop('links'))
    info.update(path=path,width=width,status=res.status,final=p.url[len(base):],errors=errors.copy())
    if width in [360,390,1440]:p.screenshot(path=str(out/(key(path)+str(width)+'.png')))
    if info['overflow'] or info['cut'] or errors or info['short'] or info['status']!=200 or info['final']!=path:print(info,flush=True)
    result.append(info)
   except Exception as e: print(path,str(e)[:160],flush=True)
 (out/'result.json').write_text(json.dumps(result,indent=2))
 print(len(result),sorted(links))
 browser.close()

 assert len(result)==len(routes)*(4 if "all" in sys.argv else 2)
 assert all(not any([i["errors"],i["short"],i["overflow"],i["cut"]]) and i["status"]==200 and i["final"]==i["path"] for i in result)
