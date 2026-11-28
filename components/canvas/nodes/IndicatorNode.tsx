'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { IndicatorNodeData } from '@/types/builder-v2';

export function IndicatorNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as IndicatorNodeData;
  const isAdvanced = nodeData.group === 'advanced';

  return (
    <div
      className={`w-60 rounded-lg bg-[#181B20] text-[#E2E8F0] transition-colors ${
        selected
          ? isAdvanced ? 'border border-[#D99B26]' : 'border border-[#2EBD85]'
          : 'border border-[#2A2F38]'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />

      {/* Category 02 Header */}
      <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#14171C] px-3 py-2 rounded-t-lg">
        <span className={`text-[11px] font-semibold tracking-wider uppercase ${
          isAdvanced ? 'text-[#D99B26]' : 'text-[#2EBD85]'
        }`}>
          02 · {isAdvanced ? 'Advanced Ind.' : 'Core Indicator'}
        </span>
        <span className={`rounded px-1.5 py-0.5 font-mono text-[9px] uppercase ${
          isAdvanced ? 'bg-[#D99B26]/15 text-[#D99B26]' : 'bg-[#2EBD85]/15 text-[#2EBD85]'
        }`}>
          {nodeData.timeframeOverride || 'CHART'}
        </span>
      </div>

      {/* Node Body */}
      <div className="p-3 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-[#E2E8F0]">
            {nodeData.indicatorCode || 'SMA'}
          </span>
          <span className="font-mono text-[10px] text-[#64748B]">
            Shift [{nodeData.shift ?? 1}]
          </span>
        </div>

        {/* Parameters Grid */}
        <div className="grid grid-cols-2 gap-1 rounded bg-[#121417] p-2 font-mono text-[10px] text-[#94A3B8]">
          {Object.entries(nodeData.params || {}).map(([key, val]) => (
            <div key={key} className="flex justify-between">
              <span className="capitalize text-[#64748B]">{key}:</span>
              <span className="text-[#CBD5E1]">{val}</span>
            </div>
          ))}
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />
    </div>
  );
}