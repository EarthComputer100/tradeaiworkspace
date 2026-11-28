'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';

interface ValidationNodeData {
  inSamplePct: number;
  monteCarloRuns: number;
}

export function ValidationNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as ValidationNodeData;

  return (
    <div
      className={`w-56 rounded-lg bg-[#181B20] text-[#E2E8F0] transition-colors ${
        selected ? 'border border-[#2EBD85]' : 'border border-[#2A2F38]'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />

      {/* Category 08 Header */}
      <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#14171C] px-3 py-2 rounded-t-lg">
        <span className="text-[11px] font-semibold tracking-wider text-[#EC4899] uppercase">
          08 · Validation & Testing
        </span>
        <span className="rounded bg-[#22262E] px-1.5 py-0.5 font-mono text-[9px] text-[#EC4899]">
          Advanced
        </span>
      </div>

      {/* Node Body */}
      <div className="p-3 text-xs space-y-2">
        <div className="font-semibold text-[#E2E8F0]">
          Robustness Analysis
        </div>

        <div className="rounded bg-[#121417] p-2 font-mono text-[10px] text-[#94A3B8] space-y-1">
          <div className="flex justify-between">
            <span>Walk-Forward:</span>
            <span className="text-[#EC4899]">{nodeData.inSamplePct}% In-Sample</span>
          </div>
          <div className="flex justify-between">
            <span>Monte Carlo:</span>
            <span className="text-[#EC4899]">{nodeData.monteCarloRuns} runs</span>
          </div>
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />
    </div>
  );
}