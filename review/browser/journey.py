from playwright.sync_api import sync_playwright
import os,sys
root='http://127.0.0.1:'+str(int(sys.argv[1]) if len(sys.argv)>1 else 4076)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
 p=browser.new_page(viewport={'width':390,'height':844})
 p.set_default_timeout(14000)
 p.route("**/*",lambda r:r.continue_() if r.request.url.startswith((root,'blob:','data:')) else r.abort())
 errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 def click(n):
  p.get_by_role("button",name=n,exact=True).first.click()
 assert p.goto(root+'/login').headers['x-robots-tag'].startswith('noindex')
 p.wait_for_timeout(400)
 click('Sign In')
 p.wait_for_url('**/workspace')
 print('Signed in with synthetic account',flush=True)
 assert p.request.post(root+'/api/billing/checkout',data={}).status==503
 assert p.request.get(root+'/api/workspace/guardrails').status==200
 assert p.request.post(root+'/api/strategy-reader/extract',data={'content':'SMA 10 crosses EMA 25 on EURUSD'}).status==200
 p.goto(root+'/builder')
 click('Close')
 click('Blocks')
 p.get_by_role('button',name='Templates (').click()
 p.get_by_role('button',name='Load onto Canvas').first.click()
 p.get_by_label("Robot Name").fill("Review draft")
 p.get_by_role("button",name="Cloud Library").click()
 p.get_by_role("button",name="Save Current Canvas").click()
 p.get_by_text("Created Review draft",exact=False).wait_for()
 p.goto(root+'/workspace')
 p.get_by_text("Review draft",exact=True).first.click()
 p.get_by_label('Robot Name').wait_for()
 assert p.get_by_label('Robot Name').input_value()=='Review draft'
 assert not errors,errors
 print('Checkout off, guardrails, reader, cloud save and reopen passed',flush=True)
 browser.close()
