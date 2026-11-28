'use client';

import React from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';

interface DeploymentNodeData {
  enableHeartbeat: boolean;
  pushNotifications: boolean;
}

export function DeploymentNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as DeploymentNodeData;

  return (
    <div
      className={`w-56 rounded-lg bg-[#181B20] text-[#E2E8F0] transition-colors ${
        selected ? 'border border-[#2EBD85]' : 'border border-[#2A2F38]'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!h-2.5 !w-2.5 !bg-[#2EBD85]" />

      {/* Category 09 Header */}
      <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#14171C] px-3 py-2 rounded-t-lg">
        <span className="text-[11px] font-semibold tracking-wider text-[#10B981] uppercase">
          09 · Deployment & Monitoring
        </span>
        <span className="rounded bg-[#22262E] px-1.5 py-0.5 font-mono text-[9px] text-[#10B981]">
          Live
        </span>
      </div>

      {/* Node Body */}
      <div className="p-3 text-xs space-y-2">
        <div className="font-semibold text-[#E2E8F0]">
          Code & Monitoring
        </div>

        <div className="rounded bg-[#121417] p-2 font-mono text-[10px] text-[#94A3B8] space-y-1">
          <div className="flex justify-between">
            <span>EA Heartbeat:</span>
            <span className={nodeData.enableHeartbeat ? 'text-[#10B981]' : 'text-[#64748B]'}>
              {nodeData.enableHeartbeat ? 'Active' : 'Disabled'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Push Webhooks:</span>
            <span className={nodeData.pushNotifications ? 'text-[#10B981]' : 'text-[#64748B]'}>
              {nodeData.pushNotifications ? 'Enabled' : 'Off'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}