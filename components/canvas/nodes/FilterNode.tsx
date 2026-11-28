'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';

interface FilterNodeData {
  filterType: 'SESSION_GUARD' | 'SPREAD_LIMIT' | 'COOLDOWN' | 'NEWS_PAUSE';
  sessionStartUtc?: string;
  sessionEndUtc?: string;
  maxSpreadPoints?: number;
  cooldownMinutes?: number;
}

export function FilterNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as FilterNodeData;

  return (
    <div
      className={`w-56 rounded-lg bg-[#181B20] text-[#E2E8F0] transition-colors ${
        selected ? 'border border-[#2EBD85]' : 'border border-[#2A2F38]'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />

      {/* Category 04 Header */}
      <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#14171C] px-3 py-2 rounded-t-lg">
        <span className="text-[11px] font-semibold tracking-wider text-[#F59E0B] uppercase">
          04 · Filter Guard
        </span>
        <span className="rounded bg-[#22262E] px-1.5 py-0.5 font-mono text-[9px] text-[#F59E0B]">
          Condition
        </span>
      </div>

      {/* Node Body */}
      <div className="p-3 text-xs space-y-2">
        <div className="font-semibold text-[#E2E8F0]">
          {nodeData.filterType === 'SESSION_GUARD' && 'Trading Session Guard'}
          {nodeData.filterType === 'COOLDOWN' && 'Post-Trade Cooldown'}
          {nodeData.filterType === 'SPREAD_LIMIT' && 'Spread Threshold'}
          {nodeData.filterType === 'NEWS_PAUSE' && 'News Impact Pause'}
        </div>

        <div className="rounded bg-[#121417] p-2 font-mono text-[10px] text-[#94A3B8]">
          {nodeData.filterType === 'SESSION_GUARD' && (
            <div className="flex justify-between">
              <span>Hours:</span>
              <span className="text-[#F59E0B]">{nodeData.sessionStartUtc} - {nodeData.sessionEndUtc} UTC</span>
            </div>
          )}
          {nodeData.filterType === 'COOLDOWN' && (
            <div className="flex justify-between">
              <span>Rest Period:</span>
              <span className="text-[#F59E0B]">{nodeData.cooldownMinutes} min</span>
            </div>
          )}
          {nodeData.filterType === 'SPREAD_LIMIT' && (
            <div className="flex justify-between">
              <span>Max Spread:</span>
              <span className="text-[#F59E0B]">{nodeData.maxSpreadPoints} pts</span>
            </div>
          )}
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />
    </div>
  );
}