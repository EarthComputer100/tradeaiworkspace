import os
from pathlib import Path
Path('review/runs').mkdir(parents=True,exist_ok=True)
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
 p=b.new_page()
 p.set_default_timeout(4500)
 if 'prod' in sys.argv:
  root="http://127.0.0.1:4076"
  p.goto(root+"/workspace/billing")
  p.wait_for_url("**/login")
  p.goto(root+"/login?ref=11111111-1111-4111-8111-111111111111")
  p.get_by_text("Create Account",exact=True).wait_for()
  p.get_by_text("Continue without an invitation").click()
  p.get_by_role("button",name="Sign In",exact=True).wait_for()
  p.goto(root+"/pricing")
  assert p.get_by_text("Checkout unavailable",exact=True).count()==6
  assert p.request.post(root+"/api/billing/checkout",data={"priceId":"pri_example"}).status==401
  assert p.request.post(root+"/api/billing/portal").status==401
  assert p.request.post(root+"/api/webhooks/paddle",data={}).status==401
  print("Production routing and missing credential checks passed")
