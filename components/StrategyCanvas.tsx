'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  useReactFlow,
  addEdge,
  Connection,
  Node,
  Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { validateConnection, verifyStrategyGraph } from '../utils/strategyVerifier';
import { NodeSidebar } from './NodeSidebar';
import { StrategyNodeData } from '../types/canvas';
import { LibraryItem } from '../data/nodeLibrary';

const STARTER_GRAPHS: Record<string, { nodes: Node<StrategyNodeData>[]; edges: Edge[] }> = {
  tpl_ema_rsi: {
    nodes: [
      {
        id: 'n1',
        position: { x: 60, y: 140 },
        data: { label: 'XAUUSD (H1)', category: 'TRIGGER', stepOrder: 1, params: { symbol: 'XAUUSD', timeframe: 'H1' } },
      },
      {
        id: 'n2',
        position: { x: 300, y: 70 },
        data: { label: 'EMA Crossover (9/21)', category: 'INDICATOR', indicatorType: 'EMA', stepOrder: 2, params: { fast: 9, slow: 21 } },
      },
      {
        id: 'n3',
        position: { x: 300, y: 210 },
        data: { label: 'RSI Filter (14)', category: 'INDICATOR', indicatorType: 'RSI', stepOrder: 2, params: { period: 14 } },
      },
      {
        id: 'n4',
        position: { x: 560, y: 140 },
        data: { label: 'Condition Gate (AND)', category: 'LOGIC', stepOrder: 3, params: { combinator: 'AND' } },
      },
      {
        id: 'n5',
        position: { x: 800, y: 140 },
        data: { label: 'Execute Order (0.01 Lot)', category: 'EXECUTION', stepOrder: 4, params: { lotSize: 0.01 } },
      },
      {
        id: 'n6',
        position: { x: 1050, y: 140 },
        data: { label: 'Drawdown Alert Guard (4%)', category: 'RISK_EXIT', stepOrder: 5, params: { riskAlertPct: 4, action: 'ALERT_ONLY' } },
      },
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2', animated: true, style: { stroke: '#22d3ee', strokeWidth: 2 } },
      { id: 'e1-3', source: 'n1', target: 'n3', animated: true, style: { stroke: '#22d3ee', strokeWidth: 2 } },
      { id: 'e2-4', source: 'n2', target: 'n4', animated: true, style: { stroke: '#22d3ee', strokeWidth: 2 } },
      { id: 'e3-4', source: 'n3', target: 'n4', animated: true, style: { stroke: '#22d3ee', strokeWidth: 2 } },
      { id: 'e4-5', source: 'n4', target: 'n5', animated: true, style: { stroke: '#34d399', strokeWidth: 2 } },
      { id: 'e5-6', source: 'n5', target: 'n6', animated: true, style: { stroke: '#fb7185', strokeWidth: 2 } },
    ],
  },
  tpl_adaptive_breakout: {
    nodes: [
      {
        id: 'b1',
        position: { x: 60, y: 140 },
        data: { label: 'XAUUSD (H1)', category: 'TRIGGER', stepOrder: 1, params: { symbol: 'XAUUSD', timeframe: 'H1' } },
      },
      {
        id: 'b2',
        position: { x: 300, y: 80 },
        data: { label: 'Price Channel (20)', category: 'INDICATOR', indicatorType: 'PRICE_CHANNEL', isAdvanced: true, stepOrder: 2 },
      },
      {
        id: 'b3',
        position: { x: 300, y: 210 },
        data: { label: 'DEMA (21)', category: 'INDICATOR', indicatorType: 'DEMA', isAdvanced: true, stepOrder: 2 },
      },
      {
        id: 'b4',
        position: { x: 560, y: 140 },
        data: { label: 'Condition Gate (AND)', category: 'LOGIC', stepOrder: 3 },
      },
      {
        id: 'b5',
        position: { x: 800, y: 140 },
        data: { label: 'Execute Order (Buy/Sell)', category: 'EXECUTION', stepOrder: 4 },
      },
      {
        id: 'b6',
        position: { x: 1050, y: 140 },
        data: { label: 'Drawdown Alert Guard (5%)', category: 'RISK_EXIT', stepOrder: 5, params: { riskAlertPct: 5 } },
      },
    ],
    edges: [
      { id: 'eb1-2', source: 'b1', target: 'b2', animated: true, style: { stroke: '#22d3ee', strokeWidth: 2 } },
      { id: 'eb1-3', source: 'b1', target: 'b3', animated: true, style: { stroke: '#22d3ee', strokeWidth: 2 } },
      { id: 'eb2-4', source: 'b2', target: 'b4', animated: true, style: { stroke: '#22d3ee', strokeWidth: 2 } },
      { id: 'eb3-4', source: 'b3', target: 'b4', animated: true, style: { stroke: '#22d3ee', strokeWidth: 2 } },
      { id: 'eb4-5', source: 'b4', target: 'b5', animated: true, style: { stroke: '#34d399', strokeWidth: 2 } },
      { id: 'eb5-6', source: 'b5', target: 'b6', animated: true, style: { stroke: '#fb7185', strokeWidth: 2 } },
    ],
  },
};

function CanvasInner() {
  const reactFlowWrapper = useRef<HTMLDivElement | null>(null);
  const { screenToFlowPosition } = useReactFlow();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<StrategyNodeData>>(STARTER_GRAPHS.tpl_ema_rsi.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(STARTER_GRAPHS.tpl_ema_rsi.edges);
  const [toastError, setToastError] = useState<string | null>(null);

  const verification = useMemo(() => verifyStrategyGraph(nodes, edges), [nodes, edges]);

  const handleConnect = useCallback(
    (params: Connection) => {
      const check = validateConnection(params, nodes);
      if (!check.allowed) {
        setToastError(check.reason || 'Invalid connection');
        setTimeout(() => setToastError(null), 3500);
        return;
      }

      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            style: { stroke: '#22d3ee', strokeWidth: 2, filter: 'drop-shadow(0 0 6px #22d3ee)' },
          },
          eds
        )
      );
    },
    [nodes, setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const raw = event.dataTransfer.getData('application/reactflow');
      if (!raw) return;

      const item: LibraryItem = JSON.parse(raw);
      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });

      const newNode: Node<StrategyNodeData> = {
        id: `node_${Date.now()}`,
        position,
        data: {
          label: item.label,
          category: item.category,
          indicatorType: item.indicatorType,
          isAdvanced: item.isAdvanced,
          stepOrder: item.stepOrder,
          params: item.params,
        },
        style: {
          background: '#0b1323',
          color: '#e2e8f0',
          border: '1px solid rgba(34, 211, 238, 0.5)',
          borderRadius: '12px',
          padding: '10px 14px',
          fontSize: '12px',
          fontWeight: 600,
          boxShadow: '0 0 18px rgba(34, 211, 238, 0.12)',
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [screenToFlowPosition, setNodes]
  );

  const handleLoadTemplate = (templateId: string) => {
    const tpl = STARTER_GRAPHS[templateId];
    if (!tpl) return;
    setNodes(tpl.nodes);
    setEdges(tpl.edges);
  };

  return (
    <div className="flex w-full h-[680px] rounded-2xl overflow-hidden border border-cyan-500/30 bg-slate-950">
      <NodeSidebar activeStepHint={verification.nextStepHint} onLoadTemplate={handleLoadTemplate} />

      <div ref={reactFlowWrapper} className="flex-1 h-full relative">
        {toastError && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-rose-950/95 border border-rose-500 text-rose-200 text-xs shadow-lg">
            ⚠ {toastError}
          </div>
        )}

        <div className="absolute top-4 right-4 z-40 flex items-center gap-2 bg-slate-900/95 border border-slate-700 px-3 py-1.5 rounded-full text-xs">
          <span
            className={`w-2 h-2 rounded-full ${
              verification.isValid ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-amber-400'
            }`}
          />
          <span className="text-slate-200 font-mono text-[11px]">
            {verification.isValid ? 'VERIFIED_COMPLETE' : `${verification.errors.length} Action(s) Needed`}
          </span>
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={handleConnect}
          onDrop={onDrop}
          onDragOver={onDragOver}
          isValidConnection={(conn) => validateConnection(conn, nodes).allowed}
          fitView
        >
          <Background color="#1e293b" gap={20} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}

export default function StrategyCanvas() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  );
}

