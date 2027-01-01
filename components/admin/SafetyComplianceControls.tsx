"use client";

import React, { useState } from "react";

export type RobotComplianceStatus = "active" | "paused_safety" | "review_required";

export interface ManagedRobot {
  id: string;
  userEmail: string;
  robotName: string;
  symbol: string;
  strategySummary: string;
  status: RobotComplianceStatus;
  riskCapPct: number;
}

interface SafetyComplianceControlsProps {
  robots: ManagedRobot[];
  onPauseRobot: (robotId: string, reason: string) => void;
  onResumeRobot: (robotId: string) => void;
  onAdjustRiskCap: (robotId: string, newCapPct: number, note: string) => void;
}

export function SafetyComplianceControls({
  robots,
  onPauseRobot,
  onResumeRobot,
  onAdjustRiskCap,
}: SafetyComplianceControlsProps) {
  const [reasonById, setReasonById] = useState<Record<string, string>>({});

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-950 p-6 text-slate-100">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-amber-400">
            Back Office · System Safety & Compliance
          </p>
          <h2 className="mt-1 text-lg font-semibold text-white">
            Robot Oversight & Intervention Controls
          </h2>
        </div>
        <span className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300">
          {robots.length} Active / Monitored
        </span>
      </div>

      <div className="space-y-3">
        {robots.map((robot) => {
          const reason = reasonById[robot.id] ?? "";
          const isPaused = robot.status === "paused_safety";

          return (
            <div
              key={robot.id}
              className="rounded-lg border border-slate-800 bg-slate-900/60 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{robot.robotName}</span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                      {robot.symbol}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                        isPaused
                          ? "bg-rose-500/20 text-rose-300"
                          : robot.status === "review_required"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-emerald-500/20 text-emerald-300"
                      }`}
                    >
                      {isPaused
                        ? "Paused (Safety)"
                        : robot.status === "review_required"
                        ? "Review Required"
                        : "Active"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {robot.userEmail} · {robot.strategySummary} · Risk Cap: {robot.riskCapPct}%
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onAdjustRiskCap(
                        robot.id,
                        Math.min(robot.riskCapPct, 2),
                        reason || "Enforced 2% safety risk cap"
                      )
                    }
                    className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                  >
                    Cap at 2%
                  </button>

                  {isPaused ? (
                    <button
                      type="button"
                      onClick={() => onResumeRobot(robot.id)}
                      className="rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-medium text-slate-950 hover:bg-emerald-400"
                    >
                      Resume Robot
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onPauseRobot(
                          robot.id,
                          reason || "Paused for System Safety & Compliance review"
                        )
                      }
                      className="rounded-md bg-rose-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-400"
                    >
                      Pause / Override
                    </button>
                  )}
                </div>
              </div>

              <input
                type="text"
                value={reason}
                onChange={(e) =>
                  setReasonById((prev) => ({ ...prev, [robot.id]: e.target.value }))
                }
                placeholder="Audit note (e.g., unusual lot sizing, compliance request, parameter adjustment)..."
                className="mt-3 w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}