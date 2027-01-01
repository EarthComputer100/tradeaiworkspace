'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
 ReactFlow,
 Background,
 useNodesState,
 useEdgesState,
 Controls,
 BackgroundVariant,
 type NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useBuilderStore } from '@/store/useBuilderStore';
import { BuilderTopBar } from '@/components/canvas/BuilderTopBar';
import { StartHereOverlay } from '@/components/canvas/StartHereOverlay';
import { StrategyIntelligenceCard } from '@/components/canvas/StrategyIntelligenceCard';
import { StrategyPassportCard } from '@/components/canvas/StrategyPassportCard';
import { UpgradeGateModal } from '@/components/billing/UpgradeGateModal';
import { SUBSCRIPTION_TIERS, type SubscriptionTierId } from '@/lib/billing/tier-gating';
import { BlockLibrarySidebar } from '@/components/canvas/BlockLibrarySidebar';

import { MarketNode } from '@/components/canvas/nodes/MarketNode';
import { IndicatorNode } from '@/components/canvas/nodes/IndicatorNode';
import { ConditionNode } from '@/components/canvas/nodes/ConditionNode';
import { PatternNode } from '@/components/canvas/nodes/PatternNode';
import { SessionFilterNode } from '@/components/canvas/nodes/SessionFilterNode';
import { TradeExecutionNode } from '@/components/canvas/nodes/TradeExecutionNode';
import { PositionManagementNode } from '@/components/canvas/nodes/PositionManagementNode';
import { RiskPortfolioNode } from '@/components/canvas/nodes/RiskPortfolioNode';
import { AlertNode } from '@/components/canvas/nodes/AlertNode';

import { NodeInspectorRouter } from '@/components/canvas/inspectors/NodeInspectorRouter';
import { AiStrategyReaderModal } from '@/components/canvas/AiStrategyReaderModal';
import { CloudLibraryDrawer } from '@/components/canvas/CloudLibraryDrawer';
import { BacktestResultsDrawer } from '@/components/canvas/BacktestResultsDrawer';

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function BuilderPage() {
 return <Suspense fallback={<p>Loading builderโ€ฆ</p>}><BuilderRoute /></Suspense>;
}

function BuilderRoute() {
 const id = useSearchParams().get("strategy");
 return id ? <SavedBuilder key={id} id={id}/> : <BuilderWorkspacePage/>;
}

function SavedBuilder({ id }: { id: string }) {
 const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
 useEffect(() => {
   let cancelled = false;
   async function load() {
     const db = createClient();
     const { data: { user } } = await db.auth.getUser();
     if (!user) throw new Error("Sign in required");
     const { data, error } = await db.from("strategies")
       .select("id,robot_name,experience_level,graph_json,validation_state")
       .eq("user_id",user.id).eq("id",id).maybeSingle();
     if (cancelled) return;
     if (error || !data || !Array.isArray(data.graph_json?.nodes) || !Array.isArray(data.graph_json?.edges)) {
       throw new Error("Cannot load strategy");
     }
     const v = data.validation_state;
     const initial = useBuilderStore.getInitialState();
     useBuilderStore.setState({
       strategyId: data.id, robotName: data.robot_name, experienceLevel: data.experience_level,
       nodes: data.graph_json.nodes, edges: data.graph_json.edges, selectedNodeId: null,
       passport: initial.passport, passportRevision: initial.passportRevision, generatedCode: "",
       validation: {
         logicPassed: !!v?.logic_passed, riskPolicyPassed: !!v?.risk_policy_passed,
         backtestCompleted: !!v?.backtest_completed, codeCompiled: !!v?.code_compiled,
       },
     });
     useBuilderStore.getState().runLiveVerification();
     setStatus("ready");
   }
   load().catch(() => { if (!cancelled) setStatus("error"); });
   return () => { cancelled = true; };
 }, [id]);
 if (status === "ready") return <BuilderWorkspacePage saved/>;
 return <main className="min-h-screen bg-slate-950 p-10 text-slate-100">
   <Link href="/workspace" className="text-teal-300">โ Dashboard</Link>
   <p role="status" className="mt-6">{status === "loading" ? "Loading strategyโ€ฆ" : "Unable to open this strategy. Check your account or return to your library."}</p>
 </main>;
}

function BuilderWorkspacePage({saved = false}: {saved?: boolean}) {
 const {
 robotName,
 setRobotName,
 canvasActive,
 experienceLevel,
 setExperienceLevel,
 snapToGrid,
 toggleSnapToGrid,
 creditsBalance,
 subscriptionTier,


 nodes,
 edges,
 onConnect,
 setSelectedNodeId,
 loadTemplate,
 intelligence,
 passport,
 attachVerifiedMt5Report,
 clearVerifiedMt5Report,
 validation,
 compileErrors,
 compileAdvisories,
 generatedCode,
 exportTarget,
 setExportTarget,
 runLiveVerification,
 } = useBuilderStore();

 useEffect(() => {
   const db = createClient();
   let stale = false;
   async function syncWallet() {
     const {data, error} = await db.rpc("billing_summary");
     if (stale) return;
     const tier = !error && data ? data.tier : "free";
     useBuilderStore.setState({
       subscriptionTier: tier === "starter_9" ? "starter_9" :
         tier === "pro_29" || tier === "advanced_99" ? tier : "free",
       creditsBalance: !error && data ? data.monthly + data.topup : 0,
     });
   }
   void syncWallet();
   return () => { stale = true; };
 }, []);

 const [flowNodes, setFlowNodes, onFlowNodesChange] = useNodesState(nodes);
 const [flowEdges, setFlowEdges, onFlowEdgesChange] = useEdgesState(edges);

 useEffect(() => {
 setFlowNodes(nodes);
 }, [nodes, setFlowNodes]);

 useEffect(() => {
 setFlowEdges(edges);
 }, [edges, setFlowEdges]);

 const handleNodesDelete = (deleted: {id:string}[]) => {
 const ids = new Set(deleted.map((n) => n.id));
 useBuilderStore.setState((s) => ({
 nodes: s.nodes.filter((n) => !ids.has(n.id)),
 selectedNodeId: s.selectedNodeId && ids.has(s.selectedNodeId) ? null : s.selectedNodeId,
 }));
 runLiveVerification();
 };

 const handleEdgesDelete = (deleted: {id:string}[]) => {
 const ids = new Set(deleted.map((e) => e.id));
 useBuilderStore.setState((s) => ({
 edges: s.edges.filter((e) => !ids.has(e.id)),
 }));
 runLiveVerification();
 };
 const handleNodesDragStop = (_: unknown, draggedNode: {id:string,position:{x:number,y:number}}) => {
 useBuilderStore.setState((s) => ({
 nodes: s.nodes.map((n) =>
 n.id === draggedNode.id ? { ...n, position: draggedNode.position } : n
 ),
 }));
 };

 const [isReaderOpen, setIsReaderOpen] = useState(false);
 const [isLibraryOpen, setIsLibraryOpen] = useState(false);
 const [isStartHereOpen, setIsStartHereOpen] = useState(!saved);
 const [panel, setPanel] = useState<"Blocks"|"Canvas"|"Review">("Canvas");
 const showCanvas = () => { setPanel("Canvas"); setIsStartHereOpen(false); };
 const [upgradeGate, setUpgradeGate] = useState<{ open: boolean; recommended: SubscriptionTierId; reason?: string }>({ open: false, recommended: 'pro_29' });

 const nodeTypes: NodeTypes = useMemo(
 () => ({
 marketNode: MarketNode,
 indicatorNode: IndicatorNode,
 conditionNode: ConditionNode,
 patternNode: PatternNode,
 sessionFilterNode: SessionFilterNode,
 tradeExecutionNode: TradeExecutionNode,
 positionManagementNode: PositionManagementNode,
 riskPortfolioNode: RiskPortfolioNode,
 alertNode: AlertNode,
 }),
 []
 );

 const handleAddBlock = (nodeType: string, data: Record<string, unknown>) => {
 const id = `node_${Date.now()}`;
 const offset = nodes.length * 32;
 useBuilderStore.setState((s) => ({
 nodes: [
 ...s.nodes,
 {
 id,
 type: nodeType,
 position: { x: 140 + offset, y: 120 + offset },
 data,
 },
 ],
 }));
 runLiveVerification();
 };

 const handleApplyWizardGraph = (payload: {
 name: string;
 nodes: typeof nodes;
 edges: typeof edges;
 experienceLevel: 'beginner' | 'intermediate' | 'advanced';
 }) => {
 setRobotName(payload.name);
 setExperienceLevel(payload.experienceLevel);
 useBuilderStore.setState({
 strategyId: null,
 nodes: payload.nodes,
 edges: payload.edges,
 selectedNodeId: null,
 });
 runLiveVerification();
 };
 const [exportNotice,setExportNotice] = useState("");
 const downloadPending = React.useRef(false);
 const retryKey = React.useRef<{source:string,id:string}|null>(null);
 const handleDownloadCode = async () => {
 if (downloadPending.current) return;
 if (!generatedCode || !validation.logicPassed || !validation.riskPolicyPassed) {
 setPanel("Review");
 setIsStartHereOpen(false);
 setExportNotice("Add an indicator and a positive stop-loss. Use alert-only drawdown settings from 1% to 15%.");
 return;
 }
 setExportNotice("");
 downloadPending.current = true;
 try {
 if (retryKey.current?.source !== generatedCode) retryKey.current={source:generatedCode,id:crypto.randomUUID()};
 const res=await fetch("/api/builder/download",{method:"POST",headers:{"Content-Type":"application/json"},
 body:JSON.stringify({requestId:retryKey.current.id})});
 const receipt=await res.json();
 if (!res.ok || !receipt.allowed) {
 setExportNotice(receipt.error || "Download unavailable. Please retry.");
 return;
 }
 const ext = exportTarget === 'mql5' ? 'mq5' : 'pine';
 const blob = new Blob([generatedCode], { type: 'text/plain;charset=utf-8' });
 const url = URL.createObjectURL(blob);
 const link = document.createElement('a');
 link.href = url;
 link.download = `${robotName.replace(/[^a-zA-Z0-9_]/g, '_')}.${ext}`;
 link.click();
 URL.revokeObjectURL(url);
 retryKey.current=null;
 } catch {setExportNotice("Download could not be confirmed. Please retry.");}
 finally {downloadPending.current=false;}
 };

 return (
 <div className="flex h-dvh flex-col bg-[#121417] text-[#E2E8F0] overflow-hidden">
 <BuilderTopBar
 robotName={robotName}
 onRobotNameChange={setRobotName}
 canvasActive={canvasActive}
 experienceLevel={experienceLevel}
 onExperienceLevelChange={setExperienceLevel}
 snapToGrid={snapToGrid}
 onToggleSnapToGrid={toggleSnapToGrid}
 creditsBalance={creditsBalance}
 validation={validation}
 onExportClick={handleDownloadCode}
 onOpenStrategyReader={() => { showCanvas(); setIsReaderOpen(true); }}
 onOpenCloudLibrary={() => { showCanvas(); setIsLibraryOpen(true); }}
 />

 {exportNotice && <p role="alert" className="bg-amber-950 px-4 py-2 text-xs text-amber-200">{exportNotice} <button type="button" className="underline" onClick={()=>setExportNotice("")}>Dismiss</button></p>}
 <nav aria-label="Builder panels" className="grid grid-cols-3 border-b border-slate-700 text-sm lg:hidden">
 {(["Blocks","Canvas","Review"] as const).map(tab => <button key={tab} type="button"
   aria-pressed={panel === tab} onClick={() => setPanel(tab)}
   className="min-h-11 aria-pressed:bg-emerald-400/15 aria-pressed:text-emerald-300">{tab}</button>)}
 </nav>
 <div className="flex flex-1 min-h-0 overflow-hidden">
 <div className={panel === "Blocks" ? "contents" : "hidden lg:contents"}>
 <BlockLibrarySidebar
 experienceLevel={experienceLevel}
 onAddBlock={(type,data) => { handleAddBlock(type,data); showCanvas(); }}
 onSelectTemplate={(template) => { loadTemplate(template); showCanvas(); }}
 />

 </div>
 <div className={`relative min-w-0 flex-1 bg-[#121417] ${panel === "Canvas" ? "" : "hidden lg:block"}`}>
 <StartHereOverlay
 isOpen={isStartHereOpen}
 onClose={() => setIsStartHereOpen(false)}
 onSelectTemplate={(template) => { loadTemplate(template); showCanvas(); }}
 onOpenStrategyReader={() => { showCanvas(); setIsReaderOpen(true); }}
 onOpenCloudLibrary={() => { showCanvas(); setIsLibraryOpen(true); }}
 onApplyWizardGraph={handleApplyWizardGraph}
 />
 <ReactFlow
 nodes={flowNodes}
 edges={flowEdges}
 nodeTypes={nodeTypes}
 nodesDraggable={true}
 nodesConnectable={true}
 onNodesChange={onFlowNodesChange}
 onNodeDragStop={handleNodesDragStop}
 onNodesDelete={handleNodesDelete}
 onEdgesDelete={handleEdgesDelete}
 onEdgesChange={onFlowEdgesChange}
 onConnect={onConnect}
 onNodeClick={(_, node) => { setSelectedNodeId(node.id); setPanel("Review"); }}
 onPaneClick={() => setSelectedNodeId(null)}
 snapToGrid={snapToGrid}
 snapGrid={[16, 16]}
 fitView
 
 >
 <Background
 variant={BackgroundVariant.Dots}
 gap={16}
 size={1}
 color="#1E2229"
 />
 <Controls className="!border-[#2A2F38] !bg-[#181B20] !text-[#E2E8F0]" />
 </ReactFlow>

 </div>

 <aside className={`${panel === "Review" ? "flex" : "hidden lg:flex"} w-full lg:w-80 xl:w-96 shrink-0 flex-col gap-3 overflow-y-auto border-l border-[#2A2F38] bg-[#14171C] p-3.5 text-xs`}>
 <div className="flex items-center justify-between rounded-lg border border-[#2A2F38] bg-[#181B20] px-3 py-2">
 <div>
 <span className="text-[10px] text-[#64748B] uppercase">Active Plan: </span>
 <span className="font-semibold text-white">
 {SUBSCRIPTION_TIERS[subscriptionTier].name} (${SUBSCRIPTION_TIERS[subscriptionTier].priceMonthlyUsd}/mo)
 </span>
 </div>
 <button
 type="button"
 onClick={() => setUpgradeGate({ open: true, recommended: 'pro_29' })}
 className="rounded bg-[#2EBD85]/15 px-2 py-0.5 text-[10px] font-semibold text-[#2EBD85] hover:bg-[#2EBD85]/25"
 >
 Plans
 </button>
 </div>
 <StrategyIntelligenceCard
 intelligence={intelligence}
 onOpenWelcomeHub={() => { setPanel("Canvas"); setIsStartHereOpen(true); }}
 />

 <StrategyPassportCard
 robotName={robotName}
 symbol={String((nodes.find((n) => n.type === 'marketNode')?.data)?.symbol || 'XAUUSD')}
 timeframe={String((nodes.find((n) => n.type === 'marketNode')?.data)?.timeframe || 'H1')}
 riskPerTradePct={Number((nodes.find((n) => n.type === 'riskPortfolioNode')?.data)?.riskPerTradePct ?? 1)}
 drawdownAlertPct={intelligence.riskConfig.drawdownAlertPct}
 passport={passport}
 onAttachMt5Report={attachVerifiedMt5Report}
 onClearMt5Report={clearVerifiedMt5Report}
 />

 {compileErrors.map((err: string, i: number) => (
 <div
 key={i}
 className="rounded border border-[#D9534F]/40 bg-[#D9534F]/10 p-2.5 text-[11px] text-[#D9534F]"
 >
 {err}
 </div>
 ))}
 {compileAdvisories.map((adv: string, i: number) => (
 <div
 key={i}
 className="rounded border border-[#D99B26]/40 bg-[#D99B26]/10 p-2.5 text-[11px] text-[#D99B26]"
 >
 {adv}
 </div>
 ))}

 <NodeInspectorRouter />

 <div className="flex flex-1 flex-col rounded-lg border border-[#2A2F38] bg-[#181B20] overflow-hidden min-h-[220px]">
 <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#14171C] px-3 py-2">
 <span className="font-semibold tracking-wider text-[#94A3B8] uppercase text-[10px]">
 Source preview
 </span>
 <div className="flex gap-1">
 <button
 type="button"
 onClick={() => setExportTarget('mql5')}
 className={`rounded px-2 py-0.5 text-[10px] font-mono ${
 exportTarget === 'mql5'
 ? 'bg-[#2EBD85] font-semibold text-[#121417]'
 : 'bg-[#22262E] text-[#94A3B8]'
 }`}
 >
 MQL5 (.mq5)
 </button>
 <button
 type="button"
 onClick={() => setExportTarget('pine')}
 className={`rounded px-2 py-0.5 text-[10px] font-mono ${
 exportTarget === 'pine'
 ? 'bg-[#2EBD85] font-semibold text-[#121417]'
 : 'bg-[#22262E] text-[#94A3B8]'
 }`}
 >
 Pine v6 (.pine)
 </button>
 </div>
 </div>

 <pre className="flex-1 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-[#94A3B8]">
 {generatedCode || '// Connect an Indicator + Condition block to generate code...'}
 </pre>
 </div>
 </aside>
 </div>
 <div className={`${panel === "Review" ? "block" : "hidden lg:block"} max-h-[32dvh] overflow-auto shrink-0`}>
 <BacktestResultsDrawer />
 </div>

 <AiStrategyReaderModal
 isOpen={isReaderOpen}
 onClose={() => setIsReaderOpen(false)}
 />
 {isLibraryOpen && <CloudLibraryDrawer
 isOpen={isLibraryOpen}
 onClose={() => setIsLibraryOpen(false)}
 />}
 <UpgradeGateModal
 isOpen={upgradeGate.open}
 onClose={() => setUpgradeGate((s) => ({ ...s, open: false }))}
 currentTier={subscriptionTier}
 recommendedTier={upgradeGate.recommended}
 gateReason={upgradeGate.reason}

 />
 </div>
 );
}
