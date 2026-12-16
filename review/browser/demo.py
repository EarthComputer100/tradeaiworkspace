"""Loopback fixture for a synthetic walk-through. Never use for hosted auth."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit,parse_qs
import time,json,base64,uuid,secrets,threading
uid="11111111-1111-4111-8111-111111111111"
user=dict(id=uid,email="demo@example.com",aud="authenticated",role="authenticated",email_confirmed_at="2026-10-01T00:00:00Z",created_at="2026-10-01T00:00:00Z",app_metadata=dict(provider="email",role="user"),user_metadata={})
def encode(obj):return base64.urlsafe_b64encode(json.dumps(obj).encode()).decode().rstrip("=")
sessions={}
lock=threading.RLock()
class Handler(BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def reply(self,obj,status=200):
  self.send_response(status)
  self.send_header("Content-Type","application/json")
  self.send_header("Cache-Control","no-store")
  self.end_headers()
  self.wfile.write(json.dumps(obj).encode())
 def do_GET(self):
  n=int(self.headers.get("Content-Length",0))
  if n>1000000:return self.reply({},413)
  try: body=json.loads(self.rfile.read(n)) if n else {}
  except ValueError:return self.reply({},400)
  q=urlsplit(self.path)
  path=q.path.split("/")[-1]
  filters=parse_qs(q.query)
  auth=self.headers.get("Authorization","").removeprefix("Bearer ")
  with lock:
   now=int(time.time())
   for key in list(sessions):
    if sessions[key]["expiry"]<now:del sessions[key]
   if path=="token":
    if body.get("email")!=user["email"] or body.get("password")!="example-only":return self.reply({"message":"Use the sample account."},400)
    exp=now+3600
    token=encode(dict(alg="HS256",typ="JWT"))+"."+encode(dict(sub=uid,exp=exp,role="authenticated",sid=secrets.token_hex(12)))+".dGVzdA"
    if len(sessions)>100:sessions.pop(next(iter(sessions)))
    sessions[token]=dict(expiry=exp,rows=[dict(id="demo-1",robot_name="Gold momentum",version=2,updated_at="2026-12-15T00:00:00Z",experience_level="beginner",validation_state={},graph_json=dict(nodes=[],edges=[]))])
    return self.reply(dict(access_token=token,expires_in=3600,expires_at=exp,refresh_token="test-refresh",token_type="bearer",user=user))
   if path=="spend_wallet" and auth=="sample-local-only":return self.reply(380)
   if auth not in sessions:return self.reply({"message":"Sample session required"},401)
   if path=="logout":
    sessions.pop(auth,None)
    return self.reply({})
   if path=="user":return self.reply(user)
   if path=="billing_summary":return self.reply(dict(tier="pro_29",status="active",monthly=325,topup=60,portal=False,code=uid,confirmed=4,converted=2))
   if path=="reserve_builder_download":return self.reply(True)
   data=[]
   if path=="strategies":
    rows=sessions[auth]["rows"]
    if self.command=="POST":
     if len(rows)>30:return self.reply({},409)
     record={**body,"id":str(uuid.uuid4()),"user_id":uid}
     rows.insert(0,record)
     data=[record]
    else:
     data=[row for row in rows if all(k not in filters or filters[k][0]=="eq."+str(row.get(k)) for k in ("id","version"))]
     if self.command=="PATCH":
      for row in data:row.update(body)
   elif path=="credit_wallets":data=[dict(subscription_tier="pro_29")]
   elif path=="workspace_guardrails":data=[dict(risk_percent=1,drawdown_alert_pct=5)]
   elif path=="support_tickets":data=[dict(id="demo-ticket",status=body.get("status"))]
   elif path=="legal_consents":data=[]
   else:return self.reply({},404)
   if "vnd.pgrst.object" in self.headers.get("Accept",""):return self.reply(data[0] if data else None)
   return self.reply(data)
 do_POST=do_PATCH=do_GET
ThreadingHTTPServer(("127.0.0.1",4109),Handler).serve_forever()
