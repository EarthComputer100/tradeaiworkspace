'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';

interface ConditionNodeData {
  operator: 'CROSSOVER_ABOVE' | 'CROSSUNDER_BELOW' | 'AND_GATE' | 'OR_GATE' | 'GREATER_THAN' | 'LESS_THAN';
  signalDirection: 'LONG' | 'SHORT' | 'BOTH';
}

const OPERATOR_LABELS: Record<ConditionNodeData['operator'], string> = {
  CROSSOVER_ABOVE: 'Crosses Above (↑)',
  CROSSUNDER_BELOW: 'Crosses Below (↓)',
  AND_GATE: 'Logical AND Gate',
  OR_GATE: 'Logical OR Gate',
  GREATER_THAN: 'Value > Level',
  LESS_THAN: 'Value < Level',
};

export function ConditionNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as ConditionNodeData;
  const isLong = nodeData.signalDirection === 'LONG';

  return (
    <div
      className={`w-56 rounded-lg bg-[#181B20] text-[#E2E8F0] transition-colors ${
        selected ? 'border border-[#2EBD85]' : 'border border-[#2A2F38]'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />

      {/* Category 03 Header */}
      <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#14171C] px-3 py-2 rounded-t-lg">
        <span className="text-[11px] font-semibold tracking-wider text-[#A78BFA] uppercase">
          03 · Condition
        </span>
        <span className={`rounded px-1.5 py-0.5 font-mono text-[9px] uppercase font-semibold ${
          isLong ? 'bg-[#2EBD85]/15 text-[#2EBD85]' : 'bg-[#F43F5E]/15 text-[#F43F5E]'
        }`}>
          {nodeData.signalDirection}
        </span>
      </div>

      {/* Node Body */}
      <div className="p-3 text-xs space-y-1">
        <div className="font-semibold text-[#E2E8F0]">
          {OPERATOR_LABELS[nodeData.operator] || nodeData.operator}
        </div>
        <p className="text-[10px] text-[#94A3B8] leading-normal">
          {nodeData.operator === 'AND_GATE'
            ? 'Triggers only when all incoming indicators align.'
            : 'Triggers on direct value cross / comparison.'}
        </p>
      </div>

      <Handle type="source" position={Position.Right} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />
    </div>
  );
}