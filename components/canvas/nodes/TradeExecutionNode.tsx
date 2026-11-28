'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { ExecutionSettingsNodeData } from '@/types/builder-v2';

export function TradeExecutionNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as ExecutionSettingsNodeData;

  return (
    <div
      className={`w-64 rounded-lg bg-[#181B20] text-[#E2E8F0] transition-colors ${
        selected ? 'border border-[#2EBD85]' : 'border border-[#2A2F38]'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />

      {/* Category 06 Header */}
      <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#14171C] px-3 py-2 rounded-t-lg">
        <span className="text-[11px] font-semibold tracking-wider text-[#60A5FA] uppercase">
          06 · Trade Execution
        </span>
        <span className="rounded bg-[#22262E] px-1.5 py-0.5 font-mono text-[10px] text-[#E2E8F0]">
          {nodeData.orderType}
        </span>
      </div>

      {/* Broker & Fill Guardrails */}
      <div className="space-y-1.5 p-3 text-xs">
        <div className="flex justify-between text-[#94A3B8]">
          <span>Broker Symbol:</span>
          <span className="font-mono text-[#E2E8F0]">
            {nodeData.brokerSymbolMapping || 'Chart Default'}
          </span>
        </div>

        <div className="flex justify-between text-[#94A3B8]">
          <span>Max Spread:</span>
          <span className="font-mono text-[#E2E8F0]">{nodeData.maxSpreadPoints} pts</span>
        </div>

        <div className="flex justify-between text-[#94A3B8]">
          <span>Slippage / Retries:</span>
          <span className="font-mono text-[#E2E8F0]">
            {nodeData.slippageTolerancePoints} pts · {nodeData.orderRetryAttempts}x
          </span>
        </div>

        <div className="mt-2 rounded border border-[#D99B26]/30 bg-[#D99B26]/10 px-2 py-1 text-[10px] text-[#D99B26]">
          Non-custodial: executes locally on user MT5 / TradingView terminal.
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />
    </div>
  );
}