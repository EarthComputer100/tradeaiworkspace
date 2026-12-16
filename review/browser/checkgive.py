import os
from pathlib import Path
Path('review/runs').mkdir(parents=True,exist_ok=True)
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
url='http://127.0.0.1:'+sys.argv[1]+'/giveaways'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
 p=b.new_page(viewport={'width':1420,'height':920})
 p.set_default_timeout(6000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 r=p.goto(url)
 assert r.status==200
 p.wait_for_timeout(800)
 assert p.locator('a[download]').count()==6
 p.screenshot(path='review/runs/library-'+sys.argv[1]+'.png',full_page=True)
 for f in Path('public/giveaways').iterdir():
  p.get_by_role('button',name='Preview '+f.name).click()
  assert p.locator("dialog code").text_content()==f.read_text()
  p.keyboard.press('Escape')
  with p.expect_download() as event:
   p.locator('a[download="'+f.name+'"]').click()
  download=event.value
  assert download.suggested_filename==f.name and download.path().read_bytes()==f.read_bytes()
 p.get_by_role('button',name="MT5 EA",exact=True).click()
 assert p.locator('a[download]').count()==3
 p.get_by_role('searchbox').fill('rsi')
 assert p.locator('a[download]').count()==1
 p.get_by_role('searchbox').fill('missing')
 p.get_by_text('Clear search').click()
 p.get_by_role('button',name='Pine Script v6',exact=True).click()
 assert p.locator('a[download$=".pine"]').count()==3
 p.get_by_role('button',name='All files').click()
 for width in (780,390,320):
  p.set_viewport_size({'width':width,'height':800})
  assert p.evaluate('document.documentElement.scrollWidth')<=width
  if width==390:p.screenshot(path='review/runs/library-mobile-'+sys.argv[1]+'.png',full_page=True)
  p.get_by_role('button',name='Preview ema-cross.pine').click()
  p.get_by_role('button',name='Close preview').click()
 assert not errors,errors
 print('All 6 source previews and downloads match. Filters, search, dialogs and widths passed.')
