'use client';
import React from 'react';
import { Handle, Position } from '@xyflow/react';

export function AlertNode({ data }: { data: Record<string, unknown> }) {
  return (
    <div className="rounded-xl border border-rose-500/50 bg-[#181B20] px-3.5 py-2.5 text-xs text-slate-200 shadow-md">
      <Handle type="target" position={Position.Left} className="!bg-rose-400" />
      <div className="font-mono text-[10px] uppercase text-rose-300">Alert Guard</div>
      <div className="font-semibold">{String(data?.label || '1%–15% Drawdown Alert')}</div>
    </div>
  );
}
