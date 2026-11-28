'use client';
import React from 'react';
import { Handle, Position } from '@xyflow/react';

export function PatternNode({ data }: { data: Record<string, unknown> }) {
  return (
    <div className="rounded-xl border border-purple-500/50 bg-[#181B20] px-3.5 py-2.5 text-xs text-slate-200 shadow-md">
      <Handle type="target" position={Position.Left} className="!bg-purple-400" />
      <div className="font-mono text-[10px] uppercase text-purple-300">Pattern</div>
      <div className="font-semibold">{String(data?.label || 'Candlestick / Price Pattern')}</div>
      <Handle type="source" position={Position.Right} className="!bg-purple-400" />
    </div>
  );
}
