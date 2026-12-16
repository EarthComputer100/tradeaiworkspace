import os
from pathlib import Path
Path('review/runs').mkdir(parents=True,exist_ok=True)
from playwright.sync_api import sync_playwright
import json,urllib.request
base="http://127.0.0.1:4076"
pages=["","/xauusd-calculator","/risk-reward-calculator","/drawdown-calculator","/pip-value-calculator"]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
 p=b.new_page(viewport={"width":1370,"height":930})
 p.set_default_timeout(4200)
 errors=[]
 p.on("pageerror",lambda e: errors.append(str(e)))
 titles=set()
 for width in [1370,360]:
  p.set_viewport_size({"width":width,"height":930})
  for path in pages:
   resp=p.goto(base+"/tools"+path)
   assert resp.status==200,resp.status
   p.wait_for_timeout(300)
   titles.add(p.title())
   assert p.locator('link[rel="canonical"]').get_attribute("href")in ("https://tradeaiworkspace.com/tools"+path,base+"/tools"+path)
   assert p.locator('h1').count()==1
   assert json.loads(p.locator('script[type="application/ld+json"]').text_content())["@type"]==("ItemList" if not path else "WebApplication")
   assert p.evaluate('document.documentElement.scrollWidth')<=width,(width,path)
   p.screenshot(path='review/runs/free'+str(width)+(path[1:] or 'hub')+'.png',full_page=True)
   if path==pages[1]:
    p.get_by_label("Stop distance",exact=False).fill('0')
    p.get_by_text("Check your inputs").wait_for()
    assert p.locator('a[href*="lots="]').count()==0
    p.get_by_text("Reset example").click()
    assert 'lots=0.2' in p.locator('a[href*="lots="]').get_attribute("href")
    p.locator("select").select_option("EURUSD")
    p.get_by_text("0.4 lots",exact=True).wait_for()
   if path==pages[2]:
    p.get_by_label("Target price").fill("90")
    p.get_by_text("Check your inputs").wait_for()
   if path==pages[3]:
    p.get_by_label("Current equity").fill("5000")
    p.get_by_text("100%",exact=True).wait_for()
   if path==pages[4]:
    p.get_by_label("Move in pips").fill("12")
    p.get_by_text("$120.00",exact=True).wait_for()
 assert len(titles)==5
 assert not errors,errors
 print("10 production page checks passed")
 b.close()
for path in ['/sitemap.xml','/robots.txt']:
 content=urllib.request.urlopen(base+path).read().decode()
 print(path, content[:140])
 if path.endswith('xml'): assert all('/tools'+x+'</loc>' in content for x in pages)
