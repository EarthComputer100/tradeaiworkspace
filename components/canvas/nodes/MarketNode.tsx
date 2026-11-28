'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';

interface MarketNodeData {
  symbol: string;
  timeframe: string;
  magicNumber: number;
}

export function MarketNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as MarketNodeData;

  return (
    <div
      className={`w-60 rounded-lg bg-[#181B20] text-[#E2E8F0] transition-colors ${
        selected ? 'border border-[#2EBD85]' : 'border border-[#2A2F38]'
      }`}
    >
      {/* Category 01 Header */}
      <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#14171C] px-3 py-2 rounded-t-lg">
        <span className="text-[11px] font-semibold tracking-wider text-[#38BDF8] uppercase">
          01 · Market Anchor
        </span>
        <span className="rounded bg-[#22262E] px-1.5 py-0.5 font-mono text-[9px] text-[#38BDF8]">
          Primary
        </span>
      </div>

      {/* Node Body */}
      <div className="p-3 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[#94A3B8]">Trading Asset:</span>
          <span className="font-mono font-bold text-[#38BDF8] bg-[#38BDF8]/10 px-2 py-0.5 rounded">
            {nodeData.symbol || 'EURUSD'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[#94A3B8]">Base Timeframe:</span>
          <span className="font-mono text-[#E2E8F0] bg-[#22262E] px-1.5 py-0.5 rounded">
            {nodeData.timeframe || 'H1'}
          </span>
        </div>

        <div className="flex items-center justify-between border-t border-[#2A2F38]/50 pt-2 text-[10px]">
          <span className="text-[#64748B]">Magic Number:</span>
          <span className="font-mono text-[#94A3B8]">{nodeData.magicNumber || 20261128}</span>
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />
    </div>
  );
}