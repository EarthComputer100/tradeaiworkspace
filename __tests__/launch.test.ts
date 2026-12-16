import {afterEach, describe, it, expect, vi} from 'vitest';
import {NextRequest} from 'next/server';
import {POST as download} from '@/app/api/builder/download/route';
import {POST as consent} from '@/app/api/legal-consent/route';
import {POST as support} from '@/app/api/support/triage/route';
import {POST as extract} from '@/app/api/strategy-reader/extract/route';
import {useBuilderStore} from '@/store/useBuilderStore';
import {STARTER_STRATEGY_TEMPLATES} from '@/lib/templates/starter-strategies';
const mocks=vi.hoisted(()=>({getUser:vi.fn(),rpc:vi.fn(),wallet:vi.fn(),charge:vi.fn(),from:vi.fn()}));
vi.mock('@/lib/supabase/server',()=>({createClient:()=>({auth:{getUser:mocks.getUser},rpc:mocks.rpc,from:mocks.from})}));
vi.mock('@/lib/billing/wallet',()=>({walletFor:mocks.wallet}));
const request=(body:object)=>new NextRequest("http://localhost/",{method:"POST",body:JSON.stringify(body)});
const login=(user:object|null={id:"sample"})=>mocks.getUser.mockResolvedValue({data:{user}});
afterEach(()=>{vi.unstubAllEnvs();vi.resetAllMocks();useBuilderStore.setState(useBuilderStore.getInitialState(), true);});
describe("Launch controls",()=>{
 it("retains a user report on a rename and invalidates it on a rule change",()=>{
  const store=useBuilderStore.getState;
  store().loadTemplate(STARTER_STRATEGY_TEMPLATES[0]);
  store().attachVerifiedMt5Report({fileName:"demo.htm",verifiedAt:"2026-01-01",symbol:"EURUSD",netProfit:0,profitFactor:1,maxDrawdownPct:1,totalTrades:1,winRatePct:0,sharpeRatio:0});
  store().setRobotName('Renamed');
  expect(store().validation.backtestCompleted).toBe(true);
  expect(store().passport.mt5Metrics?.fileName).toBe('demo.htm');
  store().updateNodeData(store().nodes.find(n=>n.type==='indicatorNode')!.id,{period:30});
  expect(store().passport.mt5Metrics).toBeNull();
  expect(store().validation.backtestCompleted).toBe(false);
 });
 it("requires verified session and database approval for a builder download",async()=>{
  const requestId=crypto.randomUUID();
  login(null);
  expect((await download(request({requestId}))).status).toBe(401);
  login();
  expect((await download(request({}))).status).toBe(400);
  for(const [data,status] of [[true,200],[false,429],[null,503]] as const){
   mocks.rpc.mockResolvedValueOnce({data});
   expect((await download(request({requestId}))).status).toBe(status);
  }
  expect(mocks.rpc).toHaveBeenCalledWith('reserve_builder_download',{request_key:requestId});
 });
 it("requires explicit consent booleans",async()=>{
  login();
  expect((await consent(request({acceptedTerms:"false",acceptedNoAdvice:true,acceptedHypotheticalRisk:true}))).status).toBe(400);
  expect(mocks.from).not.toHaveBeenCalled();
 });
 it("keeps guest assistance private and never invents an escalation",async()=>{
  login(null);
  const userIssue="Can't save my sample";
  expect(await (await support(request({userIssue}))).json()).not.toHaveProperty("backofficeActionPlan");
  expect((await support(request({userIssue,action:"escalate"}))).status).toBe(401);
  login();
  mocks.from.mockReturnValue({insert:()=>({select:()=>({single:()=>({error:{}})})})});
  expect((await support(request({userIssue,action:"escalate"}))).status).toBe(503);
 });
 it("charges only after creating a usable reader draft",async()=>{
  vi.stubEnv('OPENAI_API_KEY','');
  mocks.wallet.mockResolvedValue(mocks.charge);
  mocks.charge.mockResolvedValue({remainingCredits:10});
  expect((await extract(request({content:"plain notes"}))).status).toBe(422);
  expect(mocks.charge).not.toHaveBeenCalled();
  const result=await extract(request({content:"Buy EURUSD on EMA 20 and SMA 10"}));
  expect(result.status).toBe(200);
  expect((await result.json()).remainingCredits).toBe(10);
  expect(mocks.charge).toHaveBeenCalledTimes(1);
 });
});
