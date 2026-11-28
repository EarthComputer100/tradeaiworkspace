'use client';

import React, { useEffect, useState } from 'react';
import type { Node, Edge } from '@xyflow/react';
import { createClient } from '@/lib/supabase/client';
import { useBuilderStore, selectRiskNode } from '@/store/useBuilderStore';
import type { ExperienceLevel, ValidationStageState } from '@/types/builder-v2';

interface SavedStrategyRecord {
  id: string;
  robot_name: string;
  experience_level: ExperienceLevel;
  graph_json: { nodes: Node[]; edges: Edge[] };
  plain_english_summary: string | null;
  validation_state: {
    logic_passed: boolean;
    risk_policy_passed: boolean;
    backtest_completed: boolean;
    code_compiled: boolean;
  };
  version: number;
  updated_at: string;
}

interface CloudLibraryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CloudLibraryDrawer({ isOpen, onClose }: CloudLibraryDrawerProps) {
  const [strategies, setStrategies] = useState<SavedStrategyRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const {
    strategyId,
    robotName,
    experienceLevel,
    canvasActive,
    nodes,
    edges,
    plainEnglishSummary,
    validation,
    runLiveVerification,
  } = useBuilderStore();

  const riskNode = nodes.find((n) => n.type === 'riskPortfolioNode');
  const supabase = createClient();

  const fetchStrategies = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('strategies')
      .select('*')
      .order('updated_at', { ascending: false });

    if (!error && data) {
      setStrategies(data as SavedStrategyRecord[]);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      fetchStrategies();
      setStatusMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const buildPayload = (nextVersion: number) => ({
    robot_name: robotName,
    experience_level: experienceLevel,
    canvas_active: canvasActive,
    graph_json: { nodes, edges },
    plain_english_summary: plainEnglishSummary,
    validation_state: {
      logic_passed: validation.logicPassed,
      risk_policy_passed: validation.riskPolicyPassed,
      backtest_completed: validation.backtestCompleted,
      code_compiled: validation.codeCompiled,
    },
    drawdown_guardrail: {
      alert_threshold_pct: riskNode?.data.drawdownAlertPct ?? 5.0,
      notify_email: riskNode?.data.notifyEmail ?? true,
      notify_push: riskNode?.data.notifyPush ?? true,
      user_opt_in_auto_close: riskNode?.data.userOptInAutoClose ?? false,
      user_liability_accepted_at: riskNode?.data.userLiabilityAcceptedAt ?? null,
    },
    version: nextVersion,
    updated_at: new Date().toISOString(),
  });

  // Save new strategy or bump version on existing strategy
  const handleSaveStrategy = async () => {
    setIsSaving(true);
    setStatusMessage(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setStatusMessage('Sign in required to save to Cloud Library.');
      setIsSaving(false);
      return;
    }

    const currentRecord = strategies.find((s) => s.id === strategyId);
    const nextVersion = currentRecord ? currentRecord.version + 1 : 1;

    if (strategyId && currentRecord) {
      const { error } = await supabase
        .from('strategies')
        .update(buildPayload(nextVersion))
        .eq('id', strategyId);

      if (!error) {
        setStatusMessage(`Saved ${robotName} (v${nextVersion}) to cloud.`);
        await fetchStrategies();
      }
    } else {
      const { data, error } = await supabase
        .from('strategies')
        .insert({ user_id: user.id, ...buildPayload(1) })
        .select('id')
        .single();

      if (!error && data) {
        useBuilderStore.setState({ strategyId: data.id });
        setStatusMessage(`Created ${robotName} (v1) in Cloud Library.`);
        await fetchStrategies();
      }
    }

    setIsSaving(false);
  };

  // Duplicate strategy as a new editable branch
  const handleDuplicate = async (item: SavedStrategyRecord) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from('strategies').insert({
      user_id: user.id,
      robot_name: `${item.robot_name}_Copy`,
      experience_level: item.experience_level,
      canvas_active: true,
      graph_json: item.graph_json,
      plain_english_summary: item.plain_english_summary,
      validation_state: item.validation_state,
      version: 1,
    });

    await fetchStrategies();
  };

  // Load saved strategy onto canvas
  const handleLoadIntoCanvas = (item: SavedStrategyRecord) => {
    const restoredValidation: ValidationStageState = {
      logicPassed: item.validation_state.logic_passed,
      riskPolicyPassed: item.validation_state.risk_policy_passed,
      backtestCompleted: item.validation_state.backtest_completed,
      codeCompiled: item.validation_state.code_compiled,
    };

    useBuilderStore.setState({
      strategyId: item.id,
      robotName: item.robot_name,
      experienceLevel: item.experience_level,
      nodes: item.graph_json.nodes ?? [],
      edges: item.graph_json.edges ?? [],
      validation: restoredValidation,
      selectedNodeId: null,
    });

    runLiveVerification();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 text-xs text-[#E2E8F0]">
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#2A2F38] bg-[#14171C] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#2A2F38] bg-[#181B20] px-4 py-3.5">
          <div>
            <h2 className="text-sm font-semibold">Cloud Strategy Library</h2>
            <p className="text-[11px] text-[#94A3B8]">
              Versioned strategies synced to your workspace
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded px-2 py-1 text-[#94A3B8] hover:bg-[#22262E] hover:text-white"
          >
            โ•
          </button>
        </div>

        {/* Save Current Canvas Action */}
        <div className="border-b border-[#2A2F38] p-4 space-y-2">
          <button
            type="button"
            onClick={handleSaveStrategy}
            disabled={isSaving}
            className="w-full rounded bg-[#2EBD85] py-2 font-semibold text-[#121417] hover:bg-[#34d399] disabled:opacity-50"
          >
            {isSaving ? 'Saving Revision...' : `Save Current Canvas (${robotName})`}
          </button>
          {statusMessage && (
            <div className="rounded border border-[#2EBD85]/30 bg-[#2EBD85]/10 px-2.5 py-1.5 text-[11px] text-[#2EBD85]">
              {statusMessage}
            </div>
          )}
        </div>

        {/* Saved Strategies List */}
        <div className="flex-1 overflow-y-auto space-y-3 p-4">
          {isLoading ? (
            <div className="text-center text-[#94A3B8] py-8">Loading cloud strategies...</div>
          ) : strategies.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#2A2F38] p-6 text-center text-[#94A3B8]">
              No saved strategies yet. Save your active canvas above to create v1.
            </div>
          ) : (
            strategies.map((item) => (
              <div
                key={item.id}
                className={`rounded-lg border p-3 space-y-2 ${
                  item.id === strategyId
                    ? 'border-[#2EBD85]/60 bg-[#181B20]'
                    : 'border-[#2A2F38] bg-[#181B20]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold text-[#E2E8F0]">
                    {item.robot_name}
                  </span>
                  <span className="rounded bg-[#22262E] px-2 py-0.5 font-mono text-[10px] text-[#2EBD85]">
                    v{item.version} ยท {item.experience_level}
                  </span>
                </div>

                {item.plain_english_summary && (
                  <p className="line-clamp-2 text-[11px] text-[#94A3B8]">
                    {item.plain_english_summary}
                  </p>
                )}

                <div className="flex items-center justify-between pt-1 text-[10px] text-[#64748B]">
                  <span>Updated {new Date(item.updated_at).toLocaleDateString()}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleDuplicate(item)}
                      className="rounded border border-[#2A2F38] px-2 py-1 text-[#CBD5E1] hover:border-[#94A3B8]"
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLoadIntoCanvas(item)}
                      className="rounded bg-[#2EBD85]/15 px-2.5 py-1 font-medium text-[#2EBD85] hover:bg-[#2EBD85]/25"
                    >
                      Open
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}


