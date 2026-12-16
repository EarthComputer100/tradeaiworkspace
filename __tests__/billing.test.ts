import {createHmac} from "node:crypto";
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {POST as webhook} from "@/app/api/webhooks/paddle/route";
import {POST as checkout} from "@/app/api/billing/checkout/route";
import {POST as portal} from "@/app/api/billing/portal/route";
import {product} from "@/lib/billing/paddle";
import {walletFor} from "@/lib/billing/wallet";

const mocks=vi.hoisted(()=>({
  getUser:vi.fn(),rpc:vi.fn(),read:vi.fn(),save:vi.fn(),summary:vi.fn(),
}));
vi.mock("@/lib/supabase/server",()=>({createClient:()=>({auth:{getUser:mocks.getUser},rpc:mocks.summary})}));
vi.mock("@supabase/supabase-js",()=>({createClient:()=>({
  rpc:mocks.rpc,
  from:()=>({
    select:()=>({eq:()=>({maybeSingle:mocks.read,single:mocks.read})}),
    update:mocks.save,
  }),
})}));
const priceId="pri_testpro";
const user={id:"owner",email:"owner@example.com",email_confirmed_at:"2025-01-01"};
const body={id:"txn_one",status:"completed",customer_id:"ctm_buyer",subscription_id:"sub_plan",
  items:[{price:{id:priceId},quantity:1}],details:{totals:{grand_total:"2900"}},custom_data:{userId:"ignored"}};
function signed(data:object=body,type="transaction.completed",age=0,secret="test-secret") {
  const ts=Math.floor(Date.now()/1000)-age;
  const raw=JSON.stringify({event_id:"evt_one",occurred_at:new Date().toISOString(),event_type:type,data});
  const digest=createHmac("sha256",secret).update(ts+":"+raw).digest("hex");
  return new Request("https://example.test",{method:"POST",body:raw,headers:{"paddle-signature":"ts="+ts+";h1="+digest}});
}
const buy=()=>new Request("https://example.test",{method:"POST",body:JSON.stringify({priceId,userId:"ignored"})});
beforeEach(()=>{
  vi.stubEnv("NEXT_PUBLIC_CHECKOUT_ENABLED","true");
  vi.stubEnv("NEXT_PUBLIC_STAGE","staging");
  vi.stubEnv("NEXT_PUBLIC_PADDLE_PRICE_PRO",priceId);
  vi.stubEnv("NEXT_PUBLIC_PADDLE_PRICE_TOPUP_SMALL","pri_pack");
  vi.stubEnv("PADDLE_WEBHOOK_SECRET","test-secret");
  vi.stubEnv("PADDLE_API_KEY","mock");
  vi.stubEnv("NEXT_PUBLIC_PADDLE_ENV","sandbox");
  vi.stubGlobal("fetch",vi.fn());
  mocks.getUser.mockResolvedValue({data:{user}});
  mocks.rpc.mockResolvedValue({data:{id:"lease"},error:null});
  mocks.read.mockResolvedValue({data:null,error:null});
  mocks.save.mockReturnValue({eq:()=>({is:()=>({select:()=>({single:()=>({error:null})})})})});
});
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();vi.resetAllMocks();});

describe("Paddle integration",()=>{
  it("rejects unsigned, stale and altered requests",async()=>{
    for(const req of [buy(),signed(body,undefined,301),signed(body,undefined,0,"wrong")]){
      expect((await webhook(req)).status).toBe(401);
    }
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("applies only catalog amounts and ignores client identity",async()=>{
    expect((await webhook(signed())).status).toBe(200);
    const event=mocks.rpc.mock.calls[0][1].event_data;
    expect(event).toMatchObject({transaction_id:"txn_one",credits:450,tier:"pro_29"});
    expect(JSON.stringify(event)).not.toContain("ignored");
    expect(product("pri_pack")?.credits).toBe(60);
  });
  it("fails closed on missing or duplicate prices",async()=>{
    expect(product("pri_unknown")).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_PADDLE_PRICE_STARTER",priceId);
    expect((await checkout(buy())).status).toBe(400);
    expect((await webhook(signed())).status).toBe(503);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("requests a retry on database failure",async()=>{
    mocks.rpc.mockResolvedValue({error:{message:"db offline"}});
    expect((await webhook(signed())).status).toBe(503);
  });
  it("ignores zero-value checkouts and prorated changes",async()=>{
    await webhook(signed({...body,details:{totals:{grand_total:"0"}}}));
    await webhook(signed({...body,origin:"subscription_update"}));
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("recognizes cancellation and refunds",async()=>{
    await webhook(signed({...body,id:"sub_plan",status:"canceled"},"subscription.canceled"));
    await webhook(signed({id:"adj_one",action:"refund",status:"approved",type:"full",transaction_id:"txn_one"},"adjustment.updated"));
    expect(mocks.rpc.mock.calls.map(c=>c[1].event_data.kind)).toEqual(["state","reverse"]);
  });
  it("requires a signed-in account for checkout and the portal",async()=>{
    mocks.getUser.mockResolvedValue({data:{user:null}});
    expect((await checkout(buy())).status).toBe(401);
    expect((await portal()).status).toBe(401);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("creates a sandbox transaction and saves its server-side owner",async()=>{
    vi.mocked(fetch).mockResolvedValue(Response.json({data:{id:"txn_example"}}));
    expect(await (await checkout(buy())).json()).toEqual({transactionId:"txn_example"});
    expect(mocks.rpc).toHaveBeenCalledWith("reserve_checkout",{owner_id:"owner",purchase_kind:"subscription",price:priceId});
    expect(fetch).toHaveBeenCalledWith("https://sandbox-api.paddle.com/transactions",expect.anything());
    expect(mocks.save).toHaveBeenCalledWith({transaction_id:"txn_example"});
  });
  it("does not create a second subscription",async()=>{
    mocks.read.mockResolvedValue({data:{subscription_tier:"starter_9"}});
    expect((await checkout(buy())).status).toBe(409);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("checks customer ownership before issuing a portal link",async()=>{
    mocks.read.mockResolvedValue({data:{paddle_customer_id:"ctm_one"}});
    vi.mocked(fetch).mockResolvedValue(Response.json({data:{email:"other@example.com"}}));
    expect((await portal()).status).toBe(403);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it("checks balance and defers the debit until work succeeds",async()=>{
    mocks.summary.mockResolvedValue({data:{tier:"free",monthly:0,topup:4}});
    expect(await walletFor("ai_strategy_parse")).toMatchObject({status:402});
    mocks.summary.mockResolvedValue({data:{tier:"free",monthly:0,topup:15}});
    const charge=await walletFor("ai_strategy_parse");
    expect(mocks.rpc).not.toHaveBeenCalled();
    mocks.rpc.mockResolvedValue({data:10});
    if(typeof charge!=="function") throw new Error();
    expect(await charge()).toMatchObject({creditsDeducted:5,remainingCredits:10});
  });
});
