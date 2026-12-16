import { describe, it, expect, vi, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { matchesSecret } from "@/lib/auth/telemetry";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { POST } from "@/app/api/alerts/dispatch/route";

const getUser = vi.hoisted(() => vi.fn());
vi.mock("@/utils/supabase/server", () => ({createClient: () => ({auth: {getUser}})}));
vi.mock("@/lib/supabase/server", () => ({createClient: () => ({auth: {getUser}})}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw new Error(url); },
  notFound: () => { throw new Error("hidden"); },
}));
const member = {email:"member@example.com", email_confirmed_at:"2026-01-01", user_metadata:{role:"admin"}};
function dispatch(user: unknown, destination: object) {
  getUser.mockResolvedValue({data:{user}});
  return POST(new NextRequest("http://localhost/api/alerts/dispatch", {method:"POST",body:JSON.stringify({
    workspaceId:"personal", strategyName:"test",symbol:"EURUSD", currentDrawdownPct:5,thresholdPct:5,...destination,
  })}));
}
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
describe("Account controls", () => {
  it("requires a verified session for administration", async () => {
    getUser.mockResolvedValue({data:{user:null}});
    await expect(requireAdmin()).rejects.toThrow("/login");
  });
  it("uses only the server-assigned admin role",async () => {
    getUser.mockResolvedValue({data:{user:member}});
    await expect(requireAdmin()).rejects.toThrow("hidden");
    getUser.mockResolvedValue({data:{user:{app_metadata:{role:"admin"}}}});
    await expect(requireAdmin()).resolves.toBeDefined();
  });
  it("accepts only a matching provisioned telemetry secret", () => {
    expect(matchesSecret(null,null)).toBe(false);
    expect(matchesSecret("","")).toBe(false);
    expect(matchesSecret("tws_live_secret","tws_live_secret")).toBe(false);
    expect(matchesSecret("test1","test2")).toBe(false);
    expect(matchesSecret("test1","test1")).toBe(true);
  });
  it("requires a session and verified alert destinations",async () => {
    const send=vi.fn();
    vi.stubGlobal("fetch",send);
    expect((await dispatch(null,{})).status).toBe(401);
    expect((await dispatch(member,{email:"other@example.com"})).status).toBe(403);
    expect((await dispatch(member,{telegramChatId:"demo"})).status).toBe(403);
    expect((await dispatch({...member,email_confirmed_at:null},{email:member.email})).status).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });
  it("distinguishes unavailable and accepted deliveries",async () => {
    vi.stubEnv("RESEND_API_KEY","");
    const send=vi.fn().mockResolvedValue({ok:true});
    vi.stubGlobal("fetch",send);
    expect((await (await dispatch(member,{email:member.email})).json()).dispatched).toBe(false);
    vi.stubEnv("RESEND_API_KEY","test-only");
    expect((await (await dispatch(member,{email:member.email})).json()).dispatched).toBe(true);
    expect(send).toHaveBeenCalledTimes(1);
  });
});

import { compileStrategyGraph } from "@/lib/compiler/generate-code";
import { STARTER_STRATEGY_TEMPLATES } from "@/lib/templates/starter-strategies";

describe("Builder evidence", () => {
  const template = STARTER_STRATEGY_TEMPLATES[0];
  it("does not treat source generation as a backtest or native compilation", () => {
    const result = compileStrategyGraph(template.name,template.nodes,template.edges);
    expect(result.code.length).toBeGreaterThan(0);
    expect(result.validation).toEqual({logicPassed:true,riskPolicyPassed:true,backtestCompleted:false,codeCompiled:false});
  });
  it("requires an indicator and a positive stop-loss for a ready strategy", () => {
    const empty = compileStrategyGraph("Empty",[],[]);
    expect(empty.validation.logicPassed).toBe(false);
    expect(empty.validation.riskPolicyPassed).toBe(false);
    const noStop = template.nodes.filter(n=>n.type!=="positionManagementNode");
    expect(compileStrategyGraph("Draft",noStop,template.edges).validation.riskPolicyPassed).toBe(false);
  });
});
