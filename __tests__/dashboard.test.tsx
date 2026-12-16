import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Workspace from "@/app/workspace/page";

const { client } = vi.hoisted(() => ({ client: vi.fn() }));
vi.mock("@/utils/supabase/server", () => ({ createClient: client }));
vi.mock("next/navigation", () => ({ redirect: (path: string) => { throw new Error(path); } }));

function mockAccount(user: {id: string; email: string} | null, failure=false) {
  const eq = vi.fn();
  const from = vi.fn((table: string) => ({
    select: () => ({
      eq: (field: string, value: string) => {
        eq(table,field,value);
        return {
          order: () => failure ? {error:true} : {data:[{
            id:"123", robot_name:"EUR swing", version:2, updated_at:"2026-12-15",
            validation_state:{logic_passed:true,risk_policy_passed:false},
          }]},
          maybeSingle: () => failure ? {error:true} : {data:null},
        };
      },
    }),
  }));
  client.mockResolvedValue({auth:{getUser:()=>({data:{user}})},from});
  return {eq,from};
}

describe("Dashboard",()=>{
  beforeEach(()=>vi.clearAllMocks());
  const user={id:"owner",email:"example@example.com"};
  it("redirects without fetching private data when signed out",async()=>{
    const {from}=mockAccount(null);
    await expect(Workspace()).rejects.toThrow("/login");
    expect(from).not.toHaveBeenCalled();
  });
  it("scopes every query to the signed-in user and links to the matching builder",async()=>{
    const {eq}=mockAccount(user);
    const html=renderToStaticMarkup(await Workspace());
    for (const table of ["strategies","credit_wallets","workspace_guardrails"])
      expect(eq).toHaveBeenCalledWith(table,"user_id","owner");
    expect(html).toContain("/builder?strategy=123");
    expect(html).toContain("Risk review");
    expect(html).toContain("Workspace defaults");
    expect(html).toContain("/workspace/canvas/new");
  });
  it("distinguishes failed requests from safe defaults and empty records",async()=>{
    mockAccount(user,true);
    const html=renderToStaticMarkup(await Workspace());
    expect(html).toContain("Try again");
    expect(html).toContain("Risk settings unavailable");
    expect(html).not.toContain("No saved strategies");
    expect(html).not.toContain("Free plan");
  });
});
