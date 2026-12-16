import os
from pathlib import Path
Path('review/runs').mkdir(parents=True,exist_ok=True)
from playwright.sync_api import sync_playwright
from pathlib import Path
root='http://127.0.0.1:4076'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
 for w,h in [(320,568),(390,844)]:
  c=b.new_context(viewport=dict(width=w,height=h),has_touch=True,is_mobile=True)
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(('http://127.0.0.1:','blob:','data:')) else r.abort())
  p=c.new_page(); p.set_default_timeout(18000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  def tap(n):
   p.get_by_role('button',name=n,exact=True).first.tap()
  try:
   r=p.goto(root+'/')
   for key in ('permissions-policy','x-frame-options','referrer-policy','content-security-policy','x-content-type-options'):assert key in r.headers
   p.wait_for_timeout(600)
   p.locator('[aria-current=step]').wait_for()
   for n in [2,3,4,5]:
    p.locator('[aria-current=step]').locator('..').get_by_role('button').nth(n-1).tap()
    p.wait_for_timeout(200)
    assert p.evaluate('document.documentElement.scrollWidth')<=w
   print(w,'wizard',flush=True)
   p.goto(root+'/login')
   tap('Sign In')
   p.wait_for_url('**/workspace')
   tap('Open navigation')
   p.locator('dialog a[href="/workspace/billing"]').tap()
   p.wait_for_url('**/workspace/billing')
   p.get_by_text('385',exact=True).first.wait_for()
   p.goto(root+'/workspace')
   p.locator('a[href="/builder?strategy=demo-1"]').first.tap()
   p.get_by_label('Robot Name').wait_for()
   assert p.get_by_label('Robot Name').input_value()=='Gold momentum'
   print(w,'dashboard, billing, saved draft',flush=True)
   p.goto(root+'/builder')
   tap('Close')
   tap('Validate & Export')
   p.get_by_role('alert').filter(has_text='Add an indicator').wait_for()
   tap('Blocks')
   p.get_by_role('button',name='Templates (').tap()
   p.get_by_role('button',name='Load onto Canvas').first.tap()
   assert p.get_by_role('button',name='Canvas',exact=True).get_attribute('aria-pressed')=='true'
   p.wait_for_timeout(450)
   p.screenshot(path='review/runs/canvas'+str(w)+'.png')
   tap('Review')
   tap('Show example')
   p.get_by_text('Illustration only.',exact=False).wait_for()
   for n,ext in [('MQL5 (.mq5)','.mq5'),('Pine v6 (.pine)','.pine')]:
    tap(n)
    with p.expect_download() as down: tap('Validate & Export')
    assert down.value.suggested_filename.endswith(ext) and down.value.path().stat().st_size>100
   print(w,'template, review, example and both source downloads',flush=True)
   p.get_by_role('button',name='Cloud Library').tap()
   p.get_by_text('Cloud Strategy Library').wait_for()
   tap('Close')
   p.get_by_role('button',name='AI Strategy Reader').tap()
   tap('Cancel')
   assert not errors,errors
   print(w,'dialogs, no page errors',flush=True)
  except Exception as e:
   print(w,str(e)[:500],p.url,flush=True)
   p.screenshot(path='review/runs/err'+str(w)+'.png')
   raise
  c.close()
