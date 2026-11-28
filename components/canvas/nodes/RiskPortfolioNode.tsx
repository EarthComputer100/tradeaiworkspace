'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { RiskPortfolioNodeData } from '@/types/builder-v2';

export function RiskPortfolioNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as RiskPortfolioNodeData;
  const isHighRisk = nodeData.riskPerTradePct > 2.0;

  return (
    <div
      className={`w-64 rounded-lg bg-[#181B20] text-[#E2E8F0] transition-colors ${
        selected ? 'border border-[#2EBD85]' : 'border border-[#2A2F38]'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />

      {/* Category 05 Header */}
      <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#14171C] px-3 py-2 rounded-t-lg">
        <span className="text-[11px] font-semibold tracking-wider text-[#2EBD85] uppercase">
          05 · Risk & Portfolio
        </span>
        <span className="rounded bg-[#2EBD85]/15 px-1.5 py-0.5 font-mono text-[9px] text-[#2EBD85]">
          Guardrail
        </span>
      </div>

      {/* Node Body */}
      <div className="p-3 space-y-2 text-xs">
        <div className="flex justify-between text-[#94A3B8]">
          <span>Risk Per Trade:</span>
          <span className={`font-mono font-bold ${isHighRisk ? 'text-[#D99B26]' : 'text-[#2EBD85]'}`}>
            {nodeData.riskPerTradePct}%
          </span>
        </div>

        {/* 1% - 15% Drawdown Guardrail Badge */}
        <div className="rounded border border-[#2EBD85]/20 bg-[#14171C] p-2 space-y-1">
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-[#94A3B8]">Drawdown Guard:</span>
            <span className="font-mono font-semibold text-[#2EBD85] bg-[#2EBD85]/10 px-1.5 py-0.2 rounded">
              {nodeData.drawdownAlertPct}%
            </span>
          </div>
          <div className="text-[9px] text-[#64748B]">
            {nodeData.userOptInAutoClose
              ? 'Auto-Close enabled (user opt-in)'
              : 'Alert notification only (non-custodial)'}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 border-t border-[#2A2F38]/50 pt-2 text-[10px] text-[#64748B]">
          <div>Max Open: <span className="font-mono text-[#E2E8F0]">{nodeData.maxOpenPositions}</span></div>
          <div>Max Lot: <span className="font-mono text-[#E2E8F0]">{nodeData.maxLotSize}</span></div>
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />
    </div>
  );
}