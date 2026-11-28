'use client';

import React from 'react';
import { useBuilderStore } from '@/store/useBuilderStore';
import { RiskPortfolioInspector } from './RiskPortfolioInspector';
import type {
  IndicatorNodeData,
  RiskPortfolioNodeData,
  ExecutionSettingsNodeData,
  PositionManagementNodeData,
  Timeframe,
} from '@/types/builder-v2';

const TIMEFRAMES: Timeframe[] = [
  'CHART', 'M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1', 'W1', 'MN1',
];

export function NodeInspectorRouter() {
  const { nodes, selectedNodeId, updateNodeData, setSelectedNodeId } = useBuilderStore();

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  if (!selectedNode) {
    return (
      <div className="rounded-lg border border-dashed border-[#2A2F38] bg-[#181B20]/60 p-4 text-center text-[11px] text-[#64748B]">
        Click any block on the canvas to edit its parameters, timeframe override, or risk rules.
      </div>
    );
  }

  // Category 05: Risk & Portfolio (Delegates to dedicated RiskPortfolioInspector)
  if (selectedNode.type === 'riskPortfolioNode') {
    return (
      <RiskPortfolioInspector
        data={selectedNode.data as unknown as RiskPortfolioNodeData}
        onChange={(updated) => updateNodeData(selectedNode.id, { ...updated })}
      />
    );
  }

  return (
    <div className="space-y-3.5 rounded-lg border border-[#2A2F38] bg-[#181B20] p-4 text-xs text-[#E2E8F0]">
      <div className="flex items-center justify-between border-b border-[#2A2F38] pb-2">
        <span className="font-semibold tracking-wider text-[#2EBD85] uppercase text-[11px]">
          Node Inspector · {selectedNode.type?.replace('Node', '')}
        </span>
        <button
          type="button"
          onClick={() => setSelectedNodeId(null)}
          className="text-[#94A3B8] hover:text-white"
        >
          ✕
        </button>
      </div>

      {/* Category 01: Market Anchor */}
      {selectedNode.type === 'marketNode' && (
        <MarketInspectorForm
          data={selectedNode.data as { symbol: string; timeframe: string; magicNumber: number }}
          onChange={(d) => updateNodeData(selectedNode.id, d)}
        />
      )}

      {/* Category 02: Technical Indicators (Core & Advanced + Per-Node Timeframe) */}
      {selectedNode.type === 'indicatorNode' && (
        <IndicatorInspectorForm
          data={selectedNode.data as unknown as IndicatorNodeData}
          onChange={(d) => updateNodeData(selectedNode.id, d)}
        />
      )}

      {/* Category 03: Conditions & Signals */}
      {selectedNode.type === 'conditionNode' && (
        <ConditionInspectorForm
          data={selectedNode.data as { operator: string; signalDirection: string }}
          onChange={(d) => updateNodeData(selectedNode.id, d)}
        />
      )}

      {/* Category 04: Filters & Utilities */}
      {selectedNode.type === 'filterNode' && (
        <FilterInspectorForm
          data={selectedNode.data as Record<string, unknown>}
          onChange={(d) => updateNodeData(selectedNode.id, d)}
        />
      )}

      {/* Category 06: Trade Execution */}
      {selectedNode.type === 'tradeExecutionNode' && (
        <ExecutionInspectorForm
          data={selectedNode.data as unknown as ExecutionSettingsNodeData}
          onChange={(d) => updateNodeData(selectedNode.id, d)}
        />
      )}

      {/* Category 07: Position Management */}
      {selectedNode.type === 'positionManagementNode' && (
        <PositionManagementInspectorForm
          data={selectedNode.data as unknown as PositionManagementNodeData}
          onChange={(d) => updateNodeData(selectedNode.id, d)}
        />
      )}

      {/* Category 08 & 09: Validation & Deployment */}
      {(selectedNode.type === 'validationNode' || selectedNode.type === 'deploymentNode') && (
        <ValidationDeploymentForm
          nodeType={selectedNode.type}
          data={selectedNode.data as Record<string, unknown>}
          onChange={(d) => updateNodeData(selectedNode.id, d)}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Category 01: Market Inspector                                              */
/* -------------------------------------------------------------------------- */
function MarketInspectorForm({
  data,
  onChange,
}: {
  data: { symbol: string; timeframe: string; magicNumber: number };
  onChange: (d: Record<string, unknown>) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-[#94A3B8]">Primary Symbol</label>
        <input
          type="text"
          value={data.symbol || 'EURUSD'}
          onChange={(e) => onChange({ symbol: e.target.value.toUpperCase() })}
          className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2.5 py-1.5 font-mono text-[#E2E8F0]"
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-[#94A3B8]">Base Timeframe</label>
          <select
            value={data.timeframe || 'H1'}
            onChange={(e) => onChange({ timeframe: e.target.value })}
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1.5 font-mono text-[#E2E8F0]"
          >
            {TIMEFRAMES.filter((t) => t !== 'CHART').map((tf) => (
              <option key={tf} value={tf}>{tf}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[#94A3B8]">Magic Number</label>
          <input
            type="number"
            value={data.magicNumber || 20261128}
            onChange={(e) => onChange({ magicNumber: parseInt(e.target.value, 10) || 1001 })}
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1.5 font-mono text-[#E2E8F0]"
          />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Category 02: Technical Indicator Inspector (Per-Node Multi-Timeframe)      */
/* -------------------------------------------------------------------------- */
function IndicatorInspectorForm({
  data,
  onChange,
}: {
  data: IndicatorNodeData;
  onChange: (d: Record<string, unknown>) => void;
}) {
  const updateParam = (key: string, val: string) => {
    const numeric = Number(val);
    onChange({
      params: {
        ...data.params,
        [key]: Number.isNaN(numeric) ? val : numeric,
      },
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded bg-[#14171C] px-2.5 py-1.5">
        <span className="font-mono font-semibold text-[#E2E8F0]">{data.indicatorCode}</span>
        <span
          className={`rounded px-1.5 py-0.5 text-[10px] uppercase ${
            data.group === 'advanced'
              ? 'bg-[#D99B26]/15 text-[#D99B26]'
              : 'bg-[#2EBD85]/15 text-[#2EBD85]'
          }`}
        >
          {data.group}
        </span>
      </div>

      {/* Independent Per-Node Timeframe Override */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-[#94A3B8]">Node Timeframe</label>
          <select
            value={data.timeframeOverride || 'CHART'}
            onChange={(e) => onChange({ timeframeOverride: e.target.value as Timeframe })}
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1.5 font-mono text-[#2EBD85]"
          >
            {TIMEFRAMES.map((tf) => (
              <option key={tf} value={tf}>
                {tf === 'CHART' ? 'Chart Default' : tf}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[#94A3B8]">Bar Shift</label>
          <input
            type="number"
            min="0"
            max="50"
            value={data.shift ?? 1}
            onChange={(e) => onChange({ shift: parseInt(e.target.value, 10) || 0 })}
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1.5 font-mono text-[#E2E8F0]"
          />
        </div>
      </div>

            {/* Dynamic Indicator Parameters */}
      <div className="space-y-2 border-t border-[#2A2F38] pt-2">
        {Object.keys(data.params || {}).length === 0 ? (
          <div className="text-[11px] text-[#94A3B8]">
            Uses standard institutional formula (no extra period inputs required).
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(data.params || {}).map(([k, v]) => (
              <div key={k}>
                <label className="mb-1 block text-[10px] uppercase text-[#94A3B8]">{k}</label>
                <input
                  type="number"
                  step="any"
                  value={v}
                  onChange={(e) => updateParam(k, e.target.value)}
                  className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono text-[#E2E8F0]"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Category 03: Conditions & Signals Inspector                                */
/* -------------------------------------------------------------------------- */
function ConditionInspectorForm({
  data,
  onChange,
}: {
  data: { operator: string; signalDirection: string };
  onChange: (d: Record<string, unknown>) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-[#94A3B8]">Signal Logic Operator</label>
        <select
          value={data.operator}
          onChange={(e) => onChange({ operator: e.target.value })}
          className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2.5 py-1.5 font-mono text-[#E2E8F0]"
        >
          <option value="CROSSOVER_ABOVE">Crosses Above (↑)</option>
          <option value="CROSSUNDER_BELOW">Crosses Below (↓)</option>
          <option value="AND_GATE">Logical AND Gate</option>
          <option value="OR_GATE">Logical OR Gate</option>
          <option value="GREATER_THAN">Greater Than (&gt;)</option>
          <option value="LESS_THAN">Less Than (&lt;)</option>
        </select>
      </div>
      <div>
        <label className="mb-1 block text-[#94A3B8]">Trade Direction Branch</label>
        <select
          value={data.signalDirection}
          onChange={(e) => onChange({ signalDirection: e.target.value })}
          className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2.5 py-1.5 font-mono text-[#E2E8F0]"
        >
          <option value="LONG">LONG (Buy Signal)</option>
          <option value="SHORT">SHORT (Sell Signal)</option>
          <option value="BOTH">BOTH (Bi-Directional)</option>
        </select>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Category 04: Filter & Utilities Inspector                                  */
/* -------------------------------------------------------------------------- */
function FilterInspectorForm({
  data,
  onChange,
}: {
  data: Record<string, unknown>;
  onChange: (d: Record<string, unknown>) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-[#94A3B8]">Filter Mode</label>
        <select
          value={String(data.filterType ?? 'SESSION_GUARD')}
          onChange={(e) => onChange({ filterType: e.target.value })}
          className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2.5 py-1.5 font-mono text-[#E2E8F0]"
        >
          <option value="SESSION_GUARD">Trading Session Guard (UTC)</option>
          <option value="COOLDOWN">Post-Trade Cooldown (Minutes)</option>
          <option value="SPREAD_LIMIT">Max Spread Filter (Points)</option>
        </select>
      </div>

      {data.filterType === 'SESSION_GUARD' && (
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[#94A3B8]">Start (UTC)</label>
            <input
              type="time"
              value={String(data.sessionStartUtc ?? '07:00')}
              onChange={(e) => onChange({ sessionStartUtc: e.target.value })}
              className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono text-[#E2E8F0]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[#94A3B8]">End (UTC)</label>
            <input
              type="time"
              value={String(data.sessionEndUtc ?? '16:00')}
              onChange={(e) => onChange({ sessionEndUtc: e.target.value })}
              className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono text-[#E2E8F0]"
            />
          </div>
        </div>
      )}

      {data.filterType === 'COOLDOWN' && (
        <div>
          <label className="mb-1 block text-[#94A3B8]">Cooldown Minutes</label>
          <input
            type="number"
            min="1"
            value={Number(data.cooldownMinutes ?? 30)}
            onChange={(e) => onChange({ cooldownMinutes: parseInt(e.target.value, 10) || 15 })}
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2.5 py-1.5 font-mono text-[#E2E8F0]"
          />
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Category 06: Trade Execution Inspector                                     */
/* -------------------------------------------------------------------------- */
function ExecutionInspectorForm({
  data,
  onChange,
}: {
  data: ExecutionSettingsNodeData;
  onChange: (d: Record<string, unknown>) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-[#94A3B8]">Order Type</label>
        <select
          value={data.orderType || 'MARKET'}
          onChange={(e) => onChange({ orderType: e.target.value })}
          className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2.5 py-1.5 font-mono text-[#E2E8F0]"
        >
          <option value="MARKET">Market Execution</option>
          <option value="LIMIT">Pending Limit Order</option>
          <option value="STOP">Pending Stop Order</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-[#94A3B8]">
          Broker Symbol Mapping (e.g., XAUUSD.a)
        </label>
        <input
          type="text"
          value={data.brokerSymbolMapping || ''}
          placeholder="Leave blank for chart symbol"
          onChange={(e) => onChange({ brokerSymbolMapping: e.target.value })}
          className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2.5 py-1.5 font-mono text-[#E2E8F0] placeholder-[#64748B]"
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="mb-1 block text-[11px] text-[#94A3B8]">Max Spread</label>
          <input
            type="number"
            min="1"
            value={data.maxSpreadPoints ?? 35}
            onChange={(e) => onChange({ maxSpreadPoints: parseInt(e.target.value, 10) || 20 })}
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono text-[#E2E8F0]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] text-[#94A3B8]">Slippage</label>
          <input
            type="number"
            min="0"
            value={data.slippageTolerancePoints ?? 10}
            onChange={(e) =>
              onChange({ slippageTolerancePoints: parseInt(e.target.value, 10) || 5 })
            }
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono text-[#E2E8F0]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] text-[#94A3B8]">Retries</label>
          <input
            type="number"
            min="0"
            max="10"
            value={data.orderRetryAttempts ?? 3}
            onChange={(e) => onChange({ orderRetryAttempts: parseInt(e.target.value, 10) || 1 })}
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono text-[#E2E8F0]"
          />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Category 07: Position Management Inspector                                 */
/* -------------------------------------------------------------------------- */
function PositionManagementInspectorForm({
  data,
  onChange,
}: {
  data: PositionManagementNodeData;
  onChange: (d: Record<string, unknown>) => void;
}) {
  return (
    <div className="space-y-3">
      {/* Core SL & TP */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-[#94A3B8]">Stop Loss (Pips)</label>
          <input
            type="number"
            min="1"
            value={data.stopLossPips ?? 40}
            onChange={(e) => onChange({ stopLossPips: parseFloat(e.target.value) || 20 })}
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono text-[#E2E8F0]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[#94A3B8]">Take Profit (Pips)</label>
          <input
            type="number"
            min="1"
            value={data.takeProfitPips ?? 80}
            onChange={(e) => onChange({ takeProfitPips: parseFloat(e.target.value) || 40 })}
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono text-[#E2E8F0]"
          />
        </div>
      </div>

      {/* Break Even */}
      <div className="rounded border border-[#2A2F38] bg-[#14171C] p-2.5 space-y-2">
        <label className="flex items-center justify-between cursor-pointer font-medium">
          <span>Break Even Protection</span>
          <input
            type="checkbox"
            checked={Boolean(data.breakEven?.enabled)}
            onChange={(e) =>
              onChange({
                breakEven: {
                  enabled: e.target.checked,
                  triggerPips: data.breakEven?.triggerPips ?? 20,
                  lockPips: data.breakEven?.lockPips ?? 2,
                },
              })
            }
            className="accent-[#2EBD85]"
          />
        </label>
        {data.breakEven?.enabled && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="block text-[10px] text-[#94A3B8]">Trigger (Pips)</label>
              <input
                type="number"
                min="1"
                value={data.breakEven.triggerPips}
                onChange={(e) =>
                  onChange({
                    breakEven: {
                      ...data.breakEven!,
                      triggerPips: parseFloat(e.target.value) || 10,
                    },
                  })
                }
                className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#94A3B8]">Lock Profit (Pips)</label>
              <input
                type="number"
                min="0"
                value={data.breakEven.lockPips}
                onChange={(e) =>
                  onChange({
                    breakEven: {
                      ...data.breakEven!,
                      lockPips: parseFloat(e.target.value) || 0,
                    },
                  })
                }
                className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono"
              />
            </div>
          </div>
        )}
      </div>

      {/* Partial Close */}
      <div className="rounded border border-[#2A2F38] bg-[#14171C] p-2.5 space-y-2">
        <label className="flex items-center justify-between cursor-pointer font-medium">
          <span>Partial Profit Close</span>
          <input
            type="checkbox"
            checked={Boolean(data.partialClose?.enabled)}
            onChange={(e) =>
              onChange({
                partialClose: {
                  enabled: e.target.checked,
                  triggerPips: data.partialClose?.triggerPips ?? 30,
                  closePercent: data.partialClose?.closePercent ?? 50,
                },
              })
            }
            className="accent-[#2EBD85]"
          />
        </label>
        {data.partialClose?.enabled && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="block text-[10px] text-[#94A3B8]">At Profit (Pips)</label>
              <input
                type="number"
                min="1"
                value={data.partialClose.triggerPips}
                onChange={(e) =>
                  onChange({
                    partialClose: {
                      ...data.partialClose!,
                      triggerPips: parseFloat(e.target.value) || 20,
                    },
                  })
                }
                className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#94A3B8]">Close Volume (%)</label>
              <input
                type="number"
                min="10"
                max="90"
                value={data.partialClose.closePercent}
                onChange={(e) =>
                  onChange({
                    partialClose: {
                      ...data.partialClose!,
                      closePercent: parseFloat(e.target.value) || 50,
                    },
                  })
                }
                className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono"
              />
            </div>
          </div>
        )}
      </div>

      {/* Opposite Signal Exit & Max Holding Time */}
      <div className="space-y-2 pt-1">
        <label className="flex items-center justify-between cursor-pointer text-[#CBD5E1]">
          <span>Opposite Signal Exit</span>
          <input
            type="checkbox"
            checked={Boolean(data.oppositeSignalExit)}
            onChange={(e) => onChange({ oppositeSignalExit: e.target.checked })}
            className="accent-[#2EBD85]"
          />
        </label>

        <div>
          <label className="mb-1 block text-[#94A3B8]">Max Holding Time (Minutes, 0 = Off)</label>
          <input
            type="number"
            min="0"
            value={data.maxHoldingMinutes ?? 0}
            onChange={(e) => onChange({ maxHoldingMinutes: parseInt(e.target.value, 10) || 0 })}
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2.5 py-1 font-mono text-[#E2E8F0]"
          />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Category 08 & 09: Validation & Deployment Inspector                        */
/* -------------------------------------------------------------------------- */
function ValidationDeploymentForm({
  nodeType,
  data,
  onChange,
}: {
  nodeType: string;
  data: Record<string, unknown>;
  onChange: (d: Record<string, unknown>) => void;
}) {
  if (nodeType === 'validationNode') {
    return (
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-[#94A3B8]">In-Sample (%)</label>
          <input
            type="number"
            min="50"
            max="90"
            value={Number(data.inSamplePct ?? 70)}
            onChange={(e) => onChange({ inSamplePct: parseInt(e.target.value, 10) || 70 })}
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono"
          />
        </div>
        <div>
          <label className="mb-1 block text-[#94A3B8]">Monte Carlo Runs</label>
          <input
            type="number"
            min="100"
            max="5000"
            step="100"
            value={Number(data.monteCarloRuns ?? 500)}
            onChange={(e) => onChange({ monteCarloRuns: parseInt(e.target.value, 10) || 500 })}
            className="w-full rounded border border-[#2A2F38] bg-[#121417] px-2 py-1 font-mono"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <label className="flex items-center justify-between cursor-pointer text-[#CBD5E1]">
        <span>Enable Live EA Heartbeat</span>
        <input
          type="checkbox"
          checked={Boolean(data.enableHeartbeat)}
          onChange={(e) => onChange({ enableHeartbeat: e.target.checked })}
          className="accent-[#2EBD85]"
        />
      </label>
      <label className="flex items-center justify-between cursor-pointer text-[#CBD5E1]">
        <span>Push & Email Alert Routing</span>
        <input
          type="checkbox"
          checked={Boolean(data.pushNotifications)}
          onChange={(e) => onChange({ pushNotifications: e.target.checked })}
          className="accent-[#2EBD85]"
        />
      </label>
    </div>
  );
}