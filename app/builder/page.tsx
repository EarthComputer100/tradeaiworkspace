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

import { useBuilderStore, selectRiskNode } from '@/store/useBuilderStore';
import { BuilderTopBar } from '@/components/canvas/BuilderTopBar';
import { StartHereOverlay } from '@/components/canvas/StartHereOverlay';
import { StrategyIntelligenceCard } from '@/components/canvas/StrategyIntelligenceCard';
import { StrategyPassportCard } from '@/components/canvas/StrategyPassportCard';
import { UpgradeGateModal } from '@/components/billing/UpgradeGateModal';
import { SUBSCRIPTION_TIERS, hasTierAccess, type SubscriptionTierId } from '@/lib/billing/tier-gating';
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

export default function BuilderWorkspacePage() {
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
    setSubscriptionTier,
    exportsUsedThisMonth,
    incrementExportsUsed,
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNodeId,
    updateNodeData,
    loadTemplate,
    plainEnglishSummary,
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

  const [flowNodes, setFlowNodes, onFlowNodesChange] = useNodesState(nodes);
  const [flowEdges, setFlowEdges, onFlowEdgesChange] = useEdgesState(edges);

  useEffect(() => {
    setFlowNodes(nodes);
  }, [nodes, setFlowNodes]);

  useEffect(() => {
    setFlowEdges(edges);
  }, [edges, setFlowEdges]);

  const handleNodesDelete = (deleted: any[]) => {
    const ids = new Set(deleted.map((n) => n.id));
    useBuilderStore.setState((s: any) => ({
      nodes: s.nodes.filter((n: any) => !ids.has(n.id)),
      selectedNodeId: ids.has(s.selectedNodeId) ? null : s.selectedNodeId,
    }));
    runLiveVerification();
  };

  const handleEdgesDelete = (deleted: any[]) => {
    const ids = new Set(deleted.map((e) => e.id));
    useBuilderStore.setState((s: any) => ({
      edges: s.edges.filter((e: any) => !ids.has(e.id)),
    }));
    runLiveVerification();
  };
  const handleNodesDragStop = (_: any, draggedNode: any) => {
    useBuilderStore.setState((s: any) => ({
      nodes: s.nodes.map((n: any) =>
        n.id === draggedNode.id ? { ...n, position: draggedNode.position } : n
      ),
    }));
  };
  const riskNode = useMemo(() => nodes.find((n) => n.type === 'riskPortfolioNode'), [nodes]);
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isStartHereOpen, setIsStartHereOpen] = useState(true);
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
    useBuilderStore.setState((s: any) => ({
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
    nodes: any[];
    edges: any[];
    experienceLevel: 'beginner' | 'intermediate' | 'advanced';
  }) => {
    setRobotName(payload.name);
    setExperienceLevel(payload.experienceLevel);
    useBuilderStore.setState({
      nodes: payload.nodes,
      edges: payload.edges,
      selectedNodeId: null,
    });
    runLiveVerification();
  };
  const handleDownloadCode = () => {
    if (!generatedCode) return;
    const access = hasTierAccess(subscriptionTier, 'code_export', exportsUsedThisMonth);
    if (!access.allowed) {
      setUpgradeGate({
        open: true,
        recommended: access.requiredTier,
        reason: access.reason,
      });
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
    incrementExportsUsed();
  };

  return (
    <div className="flex h-screen flex-col bg-[#121417] text-[#E2E8F0] overflow-hidden">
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
        onOpenStrategyReader={() => setIsReaderOpen(true)}
        onOpenCloudLibrary={() => setIsLibraryOpen(true)}
      />

      <div className="flex flex-1 overflow-hidden">
        <BlockLibrarySidebar
          experienceLevel={experienceLevel}
          onAddBlock={handleAddBlock}
          onSelectTemplate={loadTemplate}
        />

        <div className="relative flex-1 bg-[#121417]">
          <StartHereOverlay
            isOpen={isStartHereOpen}
            onClose={() => setIsStartHereOpen(false)}
            onSelectTemplate={loadTemplate}
            onOpenStrategyReader={() => setIsReaderOpen(true)}
            onOpenCloudLibrary={() => setIsLibraryOpen(true)}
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
            onNodeClick={(_, node) => setSelectedNodeId(node.id)}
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

        <aside className="flex w-80 xl:w-96 shrink-0 flex-col gap-3 overflow-y-auto border-l border-[#2A2F38] bg-[#14171C] p-3.5 text-xs">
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
            onOpenWelcomeHub={() => setIsStartHereOpen(true)}
          />

          <StrategyPassportCard
            robotName={robotName}
            symbol={String((nodes.find((n) => n.type === 'marketNode')?.data as any)?.symbol || 'XAUUSD')}
            timeframe={String((nodes.find((n) => n.type === 'marketNode')?.data as any)?.timeframe || 'H1')}
            riskPerTradePct={Number((nodes.find((n) => n.type === 'riskPortfolioNode')?.data as any)?.riskPerTradePct ?? 1)}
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
                Compiled Output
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
      <BacktestResultsDrawer />

      <AiStrategyReaderModal
        isOpen={isReaderOpen}
        onClose={() => setIsReaderOpen(false)}
      />
      <CloudLibraryDrawer
        isOpen={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
      />
      <UpgradeGateModal
        isOpen={upgradeGate.open}
        onClose={() => setUpgradeGate((s) => ({ ...s, open: false }))}
        currentTier={subscriptionTier}
        recommendedTier={upgradeGate.recommended}
        gateReason={upgradeGate.reason}
        onSelectPreviewTier={(tier) => setSubscriptionTier(tier)}
      />
    </div>
  );
}