'use client';
import React from 'react';
import { Handle, Position } from '@xyflow/react';

export function SessionFilterNode({ data }: { data: Record<string, unknown> }) {
  return (
    <div className="rounded-xl border border-amber-500/50 bg-[#181B20] px-3.5 py-2.5 text-xs text-slate-200 shadow-md">
      <Handle type="target" position={Position.Left} className="!bg-amber-400" />
      <div className="font-mono text-[10px] uppercase text-amber-300">Session Filter</div>
      <div className="font-semibold">{String(data?.label || 'UTC Session & Rollover Filter')}</div>
      <Handle type="source" position={Position.Right} className="!bg-amber-400" />
    </div>
  );
}
