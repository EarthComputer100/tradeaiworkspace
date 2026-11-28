'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { PositionManagementNodeData } from '@/types/builder-v2';

export function PositionManagementNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as PositionManagementNodeData;

  return (
    <div
      className={`w-64 rounded-lg bg-[#181B20] text-[#E2E8F0] transition-colors ${
        selected ? 'border border-[#2EBD85]' : 'border border-[#2A2F38]'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />

      {/* Category 07 Header */}
      <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#14171C] px-3 py-2 rounded-t-lg">
        <span className="text-[11px] font-semibold tracking-wider text-[#2EBD85] uppercase">
          07 · Position Mgmt
        </span>
        <span className="rounded bg-[#22262E] px-1.5 py-0.5 text-[10px] text-[#94A3B8]">
          Lifecycle
        </span>
      </div>

      {/* Active Rules Summary */}
      <div className="space-y-1.5 p-3 text-xs">
        <div className="flex justify-between text-[#94A3B8]">
          <span>SL / TP:</span>
          <span className="font-mono text-[#E2E8F0]">
            {nodeData.stopLossPips}p / {nodeData.takeProfitPips}p
          </span>
        </div>

        {nodeData.breakEven?.enabled && (
          <div className="flex justify-between text-[#94A3B8]">
            <span>Break Even:</span>
            <span className="font-mono text-[#2EBD85]">
              +{nodeData.breakEven.triggerPips}p → +{nodeData.breakEven.lockPips}p
            </span>
          </div>
        )}

        {nodeData.trailingStop?.enabled && (
          <div className="flex justify-between text-[#94A3B8]">
            <span>Trailing Stop:</span>
            <span className="font-mono text-[#2EBD85]">
              Start {nodeData.trailingStop.trailStartPips}p ({nodeData.trailingStop.trailStepPips}p)
            </span>
          </div>
        )}

        {nodeData.partialClose?.enabled && (
          <div className="flex justify-between text-[#94A3B8]">
            <span>Partial Close:</span>
            <span className="font-mono text-[#E2E8F0]">
              {nodeData.partialClose.closePercent}% @ +{nodeData.partialClose.triggerPips}p
            </span>
          </div>
        )}

        <div className="flex flex-wrap gap-1 pt-1">
          {nodeData.oppositeSignalExit && (
            <span className="rounded bg-[#22262E] px-1.5 py-0.5 text-[10px] text-[#CBD5E1]">
              Reverse Exit
            </span>
          )}
          {nodeData.maxHoldingMinutes && nodeData.maxHoldingMinutes > 0 && (
            <span className="rounded bg-[#22262E] px-1.5 py-0.5 text-[10px] text-[#CBD5E1]">
              Max {nodeData.maxHoldingMinutes}m
            </span>
          )}
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />
    </div>
  );
}