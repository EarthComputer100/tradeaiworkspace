'use client';

import React, { useMemo } from 'react';
import { useBuilderStore } from '@/store/useBuilderStore';
import { RiskPortfolioInspector } from './RiskPortfolioInspector';

export function NodeInspectorRouter() {
  const { nodes, selectedNodeId, updateNodeData, runLiveVerification } = useBuilderStore();

  const selectedNode = useMemo(
    () => nodes.find((n: any) => n.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId]
  );

  const riskNode = useMemo(
    () => nodes.find((n: any) => n.type === 'riskPortfolioNode') ?? null,
    [nodes]
  );

  const handleFieldChange = (nodeId: string, patch: Record<string, unknown>) => {
    updateNodeData(nodeId, patch);
    runLiveVerification();
  };

  // Fallback when no node is clicked: show global 1%-15% Drawdown Guardrail Inspector
  if (!selectedNode) {
    if (!riskNode) return null;
    return (
      <RiskPortfolioInspector
        data={riskNode.data as any}
        onChange={(updated) => handleFieldChange(riskNode.id, updated as unknown as Record<string, unknown>)}
      />
    );
  }

  const data = (selectedNode.data || {}) as Record<string, any>;

  // Risk & Portfolio Node (1% - 15% Drawdown Guardrail)
  if (selectedNode.type === 'riskPortfolioNode') {
    return (
      <RiskPortfolioInspector
        data={data as any}
        onChange={(updated) => handleFieldChange(selectedNode.id, updated as unknown as Record<string, unknown>)}
      />
    );
  }

  return (
    <div className="rounded-lg border border-[#2A2F38] bg-[#181B20] p-3 space-y-3 text-xs text-[#E2E8F0]">
      <div className="flex items-center justify-between border-b border-[#2A2F38] pb-2">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#2EBD85] block">
            Node Properties
          </span>
          <h3 className="font-semibold text-sm text-white">
            {String(data.label || selectedNode.type)}
          </h3>
        </div>
        <span className="px-2 py-0.5 rounded bg-[#22262E] font-mono text-[10px] text-[#94A3B8]">
          {selectedNode.type}
        </span>
      </div>

      {/* 1. Indicator Inspector (indicatorNode) */}
      {selectedNode.type === 'indicatorNode' && (
        <div className="space-y-2.5">
          <div>
            <label className="block text-[11px] text-[#94A3B8] mb-1">Timeframe Override</label>
            <select
              value={String(data.timeframeOverride || 'CHART')}
              onChange={(e) => handleFieldChange(selectedNode.id, { timeframeOverride: e.target.value })}
              className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
            >
              <option value="CHART">CHART (Current)</option>
              <option value="M15">M15</option>
              <option value="H1">H1</option>
              <option value="H4">H4</option>
              <option value="D1">D1</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Period</label>
              <input
                type="number"
                min={1}
                max={500}
                value={Number(data.period ?? 14)}
                onChange={(e) => handleFieldChange(selectedNode.id, { period: Number(e.target.value) || 14 })}
                className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Bar Shift</label>
              <input
                type="number"
                min={0}
                max={20}
                value={Number(data.shift ?? 0)}
                onChange={(e) => handleFieldChange(selectedNode.id, { shift: Math.max(0, Number(e.target.value) || 0) })}
                className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* 2. Position Management Inspector (positionManagementNode) */}
      {selectedNode.type === 'positionManagementNode' && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Stop Loss (Pips)</label>
              <input
                type="number"
                min={1}
                value={Number(data.stopLossPips ?? 25)}
                onChange={(e) => handleFieldChange(selectedNode.id, { stopLossPips: Number(e.target.value) || 25 })}
                className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Take Profit (Pips)</label>
              <input
                type="number"
                min={1}
                value={Number(data.takeProfitPips ?? 50)}
                onChange={(e) => handleFieldChange(selectedNode.id, { takeProfitPips: Number(e.target.value) || 50 })}
                className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Break-Even Trigger (Pips)</label>
              <input
                type="number"
                min={0}
                value={Number(data.breakEvenPips ?? 15)}
                onChange={(e) => handleFieldChange(selectedNode.id, { breakEvenPips: Number(e.target.value) || 0 })}
                className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Trailing Stop (Pips)</label>
              <input
                type="number"
                min={0}
                value={Number(data.trailingStopPips ?? 0)}
                onChange={(e) => handleFieldChange(selectedNode.id, { trailingStopPips: Number(e.target.value) || 0 })}
                className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Partial Close (%)</label>
              <input
                type="number"
                min={0}
                max={95}
                value={Number(data.partialClosePct ?? 50)}
                onChange={(e) => handleFieldChange(selectedNode.id, { partialClosePct: Number(e.target.value) || 0 })}
                className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Max Holding (Mins)</label>
              <input
                type="number"
                min={0}
                value={Number(data.maxHoldingMinutes ?? 1440)}
                onChange={(e) => handleFieldChange(selectedNode.id, { maxHoldingMinutes: Number(e.target.value) || 0 })}
                className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(data.oppositeSignalExit ?? true)}
              onChange={(e) => handleFieldChange(selectedNode.id, { oppositeSignalExit: e.target.checked })}
              className="rounded border-[#2A2F38] bg-[#121417] text-[#2EBD85]"
            />
            <span className="text-[11px] text-[#CBD5E1]">Exit on Opposite Signal</span>
          </label>
        </div>
      )}

      {/* 3. Trade Execution Inspector (tradeExecutionNode) */}
      {selectedNode.type === 'tradeExecutionNode' && (
        <div className="space-y-2.5">
          <div>
            <label className="block text-[11px] text-[#94A3B8] mb-1">Order Type</label>
            <select
              value={String(data.orderType || 'MARKET')}
              onChange={(e) => handleFieldChange(selectedNode.id, { orderType: e.target.value })}
              className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
            >
              <option value="MARKET">MARKET</option>
              <option value="LIMIT">LIMIT</option>
              <option value="STOP">STOP</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[#94A3B8] mb-1">Broker Symbol Suffix / Mapping</label>
            <input
              type="text"
              placeholder="e.g., XAUUSD.a"
              value={String(data.brokerSymbol || 'XAUUSD')}
              onChange={(e) => handleFieldChange(selectedNode.id, { brokerSymbol: e.target.value })}
              className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Max Spread (Pts)</label>
              <input
                type="number"
                min={1}
                value={Number(data.maxSpreadPoints ?? 35)}
                onChange={(e) => handleFieldChange(selectedNode.id, { maxSpreadPoints: Number(e.target.value) || 35 })}
                className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">Slippage (Pts)</label>
              <input
                type="number"
                min={0}
                value={Number(data.slippagePoints ?? 10)}
                onChange={(e) => handleFieldChange(selectedNode.id, { slippagePoints: Number(e.target.value) || 10 })}
                className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* 4. Condition, Pattern, Session Filter, Market & Alert Inspectors */}
      {selectedNode.type === 'conditionNode' && (
        <div className="space-y-2">
          <label className="block text-[11px] text-[#94A3B8]">Logic Gate Operator</label>
          <select
            value={String(data.operator || 'AND')}
            onChange={(e) => handleFieldChange(selectedNode.id, { operator: e.target.value })}
            className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
          >
            <option value="AND">AND (All Conditions True)</option>
            <option value="OR">OR (Any Condition True)</option>
            <option value="CROSS_ABOVE">CROSS_ABOVE</option>
            <option value="CROSS_BELOW">CROSS_BELOW</option>
          </select>
        </div>
      )}

      {selectedNode.type === 'sessionFilterNode' && (
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-[#94A3B8] mb-1">Start UTC</label>
            <input
              type="text"
              value={String(data.startUtc || '07:00')}
              onChange={(e) => handleFieldChange(selectedNode.id, { startUtc: e.target.value })}
              className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#94A3B8] mb-1">End UTC</label>
            <input
              type="text"
              value={String(data.endUtc || '20:00')}
              onChange={(e) => handleFieldChange(selectedNode.id, { endUtc: e.target.value })}
              className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
            />
          </div>
        </div>
      )}

      {selectedNode.type === 'marketNode' && (
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-[#94A3B8] mb-1">Symbol</label>
            <input
              type="text"
              value={String(data.symbol || 'XAUUSD')}
              onChange={(e) => handleFieldChange(selectedNode.id, { symbol: e.target.value.toUpperCase() })}
              className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#94A3B8] mb-1">Base Timeframe</label>
            <select
              value={String(data.timeframe || 'H1')}
              onChange={(e) => handleFieldChange(selectedNode.id, { timeframe: e.target.value })}
              className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
            >
              <option value="M15">M15</option>
              <option value="H1">H1</option>
              <option value="H4">H4</option>
              <option value="D1">D1</option>
            </select>
          </div>
        </div>
      )}

      {(selectedNode.type === 'patternNode' || selectedNode.type === 'alertNode') && (
        <div>
          <label className="block text-[11px] text-[#94A3B8] mb-1">Block Label / Rule Note</label>
          <input
            type="text"
            value={String(data.label || '')}
            onChange={(e) => handleFieldChange(selectedNode.id, { label: e.target.value })}
            className="w-full rounded bg-[#121417] border border-[#2A2F38] px-2.5 py-1.5 text-xs font-mono text-white"
          />
        </div>
      )}
    </div>
  );
}
