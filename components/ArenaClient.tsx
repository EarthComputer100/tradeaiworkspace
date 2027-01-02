  "use client";

  import { useEffect, useState } from "react";
  import Link from "next/link";
  import { supabaseBrowser } from "@/lib/supabase-browser";
  import {
    ACTIVE_CHALLENGE,
    ArenaLeaderboardEntry,
    ArenaPresetId,
  } from "@/lib/arena-config";
  import { ArenaSubmitModal } from "@/components/ArenaSubmitModal";
  import { FavoriteAssetsCard } from "@/components/FavoriteAssetsCard";
  import {
    HISTORICAL_LEADERBOARDS,
    LeaderboardPeriod,
    LUCKY_DRAW_BONUSES,
    PERIOD_META,
  } from "@/lib/arena-seed-data";

  const PRESET_LABELS: Record<ArenaPresetId, string> = {
    gold_macd_30m_10m: "Short-Term Intraday",
    gold_macd_1h_2h: "Swing Structure",
    gold_macd_1h_4h: "Macro Trend",
  };

  function badgeForRank(rank: number): string {
    if (rank === 1) return "Founding Champion";
    if (rank <= 3) return "Risk Guardian";
    if (rank <= 10) return "Founding Finalist";
    return "Participant";
  }

  interface ArenaRow {
    id: string;
    display_name: string;
    strategy_name: string;
    preset_id: ArenaPresetId;
    net_return_pct: number;
    max_drawdown_pct: number;
    consistency_score: number;
    trade_count: number;
    final_score: number;
  }

  export function ArenaClient() {
    const [modalOpen, setModalOpen] = useState(false);
    type SortKey = "finalScore" | "netReturnPct" | "maxDrawdownPct" | "tradeCount";
    type SortDir = "asc" | "desc";

    const [sortKey, setSortKey] = useState<SortKey>("finalScore");
    const [sortDir, setSortDir] = useState<SortDir>("desc");

    const SORT_OPTIONS: { key: SortKey; label: string; defaultDir: SortDir }[] = [
      { key: "finalScore", label: "Score", defaultDir: "desc" },
      { key: "netReturnPct", label: "Return", defaultDir: "desc" },
      { key: "maxDrawdownPct", label: "Max DD", defaultDir: "asc" },
      { key: "tradeCount", label: "Trades", defaultDir: "desc" },
    ];

    const handleSort = (key: SortKey) => {
      if (sortKey === key) {
        setSortDir((d) => (d === "desc" ? "asc" : "desc"));
      } else {
        const option = SORT_OPTIONS.find((o) => o.key === key);
        setSortKey(key);
        setSortDir(option?.defaultDir ?? "desc");
      }
    };

    const [selectedPeriod, setSelectedPeriod] =
      useState<LeaderboardPeriod>("quarter");

    const buildPeriodEntries = (
      period: LeaderboardPeriod
    ): ArenaLeaderboardEntry[] =>
      HISTORICAL_LEADERBOARDS[period].map((p) => ({
        id: p.id,
        rank: p.rank,
        displayName: `${p.displayName} (${p.region})`,
        strategyName: `${p.robotName} • ${p.symbol}`,
        presetLabel: `${p.strategyType} · ${p.holdingDuration}`,
        netReturnPct: p.historicalReturnPct,
        maxDrawdownPct: p.maxDrawdownPct,
        consistencyScore: p.clarityScore,
        tradeCount: p.tradeCount,
        finalScore: p.clarityScore,
        badge: badgeForRank(p.rank),
      }));

    const [entries, setEntries] = useState<ArenaLeaderboardEntry[]>(() =>
      buildPeriodEntries("quarter")
    );
    const [liveRows, setLiveRows] = useState<ArenaLeaderboardEntry[]>([]);
    const [isLiveData, setIsLiveData] = useState(false);

    const mergeWithSimulated = (
      live: ArenaLeaderboardEntry[],
      period: LeaderboardPeriod
    ): ArenaLeaderboardEntry[] => {
      const sim = buildPeriodEntries(period);
      if (live.length === 0) return sim;
      const combined = [...live, ...sim].slice(0, Math.max(10, live.length));
      return combined.map((row, idx) => ({
        ...row,
        rank: idx + 1,
        badge: badgeForRank(idx + 1),
      }));
    };
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    async function loadLeaderboard() {
      const { data, error } = await supabaseBrowser
        .from("arena_entries")
        .select(
          "id, display_name, strategy_name, preset_id, net_return_pct, max_drawdown_pct, consistency_score, trade_count, final_score"
        )
        .eq("challenge_slug", ACTIVE_CHALLENGE.slug)
        .order("final_score", { ascending: false })
        .limit(50);

      if (error || !data || data.length === 0) {
        setEntries(buildPeriodEntries(selectedPeriod));
        setIsLiveData(false);
        return;
      }

      const mapped: ArenaLeaderboardEntry[] = (data as ArenaRow[]).map(
        (row, idx) => ({
          id: row.id,
          rank: idx + 1,
          displayName: row.display_name,
          strategyName: row.strategy_name,
          presetLabel: PRESET_LABELS[row.preset_id] ?? row.preset_id,
          netReturnPct: Number(row.net_return_pct),
          maxDrawdownPct: Number(row.max_drawdown_pct),
          consistencyScore: Number(row.consistency_score),
          tradeCount: Number(row.trade_count),
          finalScore: Number(row.final_score),
          badge: badgeForRank(idx + 1),
        })
      );

      setLiveRows(mapped);
      setEntries(mergeWithSimulated(mapped, selectedPeriod));
      setIsLiveData(true);
    }

    useEffect(() => {
      void loadLeaderboard();
    }, []);

    async function handleSubmitted(entry: {
      displayName: string;
      strategyName: string;
      presetId: ArenaPresetId;
      netReturnPct: number;
      maxDrawdownPct: number;
      dailyLossMaxPct: number;
      riskPerTradePct: number;
      consistencyScore: number;
      robustnessScore: number;
      tradeCount: number;
      finalScore: number;
    }) {
      setErrorMessage(null);
      setStatusMessage(null);

      const { data: userData, error: userError } =
        await supabaseBrowser.auth.getUser();

      if (userError || !userData?.user) {
        setErrorMessage(
          "Please sign in to submit an official entry to the Founding Leaderboard."
        );
        return;
      }

      const { error: insertError } = await supabaseBrowser
        .from("arena_entries")
        .insert({
          user_id: userData.user.id,
          display_name: entry.displayName,
          strategy_name: entry.strategyName,
          preset_id: entry.presetId,
          symbol: "XAUUSD",
          net_return_pct: entry.netReturnPct,
          max_drawdown_pct: entry.maxDrawdownPct,
          daily_loss_max_pct: entry.dailyLossMaxPct,
          risk_per_trade_pct: entry.riskPerTradePct,
          consistency_score: entry.consistencyScore,
          robustness_score: entry.robustnessScore,
          trade_count: entry.tradeCount,
          final_score: entry.finalScore,
          challenge_slug: ACTIVE_CHALLENGE.slug,
        });

      if (insertError) {
        if (insertError.code === "23505") {
          setErrorMessage(
            "You already have an entry submitted for this challenge cohort."
          );
        } else {
          setErrorMessage(`Could not submit entry: ${insertError.message}`);
        }
        return;
      }

      setStatusMessage("Entry submitted to the Founding Leaderboard.");
      await loadLeaderboard();
    }

    const sortedEntries = [...entries].sort((a, b) => {
      const diff = Number(a[sortKey]) - Number(b[sortKey]);
      return sortDir === "asc" ? diff : -diff;
    });

    return (
      <main className="min-h-screen bg-[#060b14] text-slate-100">
        <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
          {/* Banner */}
          <section className="rounded-2xl border border-emerald-500/30 bg-[#0b1220] p-6 md:p-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                FREE ENTRY
              </span>
              <span className="rounded-full border border-sky-500/40 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
                {ACTIVE_CHALLENGE.windowLabel}
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300">
                Simulated Research Only
              </span>
            </div>

            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div className="max-w-2xl space-y-2">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
                  {ACTIVE_CHALLENGE.title}
                </h1>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {ACTIVE_CHALLENGE.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage(null);
                    setStatusMessage(null);
                    setModalOpen(true);
                  }}
                  className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
                >
                  Submit Entry
                </button>
                <Link
                  href="/workspace/canvas/new"
                  className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 transition"
                >
                  Open Strategy Builder
                </Link>
                <Link
                  href="/pricing"
                  className="rounded-lg border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm font-medium text-slate-300 hover:border-slate-600 transition"
                >
                  Workspace Plans
                </Link>
              </div>
            </div>

            {/* Rules Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-400">Virtual Balance</div>
                <div className="font-mono text-base font-bold text-white">
                  ${ACTIVE_CHALLENGE.virtualBalanceUsd.toLocaleString()}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-400">Max Drawdown</div>
                <div className="font-mono text-base font-bold text-emerald-400">
                  {ACTIVE_CHALLENGE.maxDrawdownPct}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-400">Max Daily Loss</div>
                <div className="font-mono text-base font-bold text-amber-300">
                  {ACTIVE_CHALLENGE.maxDailyLossPct}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-[11px] text-slate-400">Max Risk / Trade</div>
                <div className="font-mono text-base font-bold text-sky-300">
                  {ACTIVE_CHALLENGE.maxRiskPerTradePct}%
                </div>
              </div>
            </div>

            {statusMessage && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-300">
                {statusMessage}
              </div>
            )}
            {errorMessage && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-2.5 text-xs text-rose-300">
                {errorMessage}
              </div>
            )}
          </section>

          {/* Main Grid: Leaderboard + Scoring/Rewards */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-[#0b1220] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-white">
                  Founding Leaderboard{" "}
                  <span className="text-xs font-normal text-slate-400">
                    ({isLiveData ? "Live + Replay Preview" : "Simulated Replay Preview (10)"})
                  </span>
                </h2>
                <div className="flex items-center gap-2">
                  <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
                    {(["week", "month", "quarter"] as LeaderboardPeriod[]).map(
                      (period) => (
                        <button
                          key={period}
                          type="button"
                          onClick={() => {
                            setSelectedPeriod(period);
                            setEntries(mergeWithSimulated(liveRows, period));
                          }}
                          className={`rounded-md px-2.5 py-1 font-medium transition ${
                            selectedPeriod === period
                              ? "bg-emerald-500 text-slate-950"
                              : "text-slate-300 hover:text-white"
                          }`}
                        >
                          {PERIOD_META[period].label}
                        </button>
                      )
                    )}
                  </div>
                  <span className="hidden sm:inline text-xs text-slate-400">
                    {PERIOD_META[selectedPeriod].window}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="text-slate-400">Sort by:</span>
                {SORT_OPTIONS.map((opt) => {
                  const active = sortKey === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleSort(opt.key)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition ${
                        active
                          ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-200"
                          : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500 hover:text-white"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && (
                        <span className="font-mono text-[10px]">
                          {sortDir === "desc" ? "↓" : "↑"}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2.5 pr-3">Rank</th>
                      <th className="py-2.5 pr-3">Trader / Strategy</th>
                      <th className="py-2.5 pr-3">Preset</th>
                      <th
                        onClick={() => handleSort("netReturnPct")}
                        className="py-2.5 pr-3 text-right cursor-pointer select-none hover:text-white"
                      >
                        Return {sortKey === "netReturnPct" ? (sortDir === "desc" ? "↓" : "↑") : ""}
                      </th>
                      <th
                        onClick={() => handleSort("maxDrawdownPct")}
                        className="py-2.5 pr-3 text-right cursor-pointer select-none hover:text-white"
                      >
                        Max DD {sortKey === "maxDrawdownPct" ? (sortDir === "desc" ? "↓" : "↑") : ""}
                      </th>
                      <th
                        onClick={() => handleSort("tradeCount")}
                        className="py-2.5 pr-3 text-right cursor-pointer select-none hover:text-white"
                      >
                        Trades {sortKey === "tradeCount" ? (sortDir === "desc" ? "↓" : "↑") : ""}
                      </th>
                      <th
                        onClick={() => handleSort("finalScore")}
                        className="py-2.5 text-right cursor-pointer select-none hover:text-white"
                      >
                        Score {sortKey === "finalScore" ? (sortDir === "desc" ? "↓" : "↑") : ""}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {sortedEntries.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-900/50">
                        <td className="py-3 pr-3 font-mono font-bold text-emerald-400">
                          #{row.rank}
                        </td>
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-slate-100">
                            {row.displayName}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {row.strategyName} •{" "}
                            <span className="text-sky-300">{row.badge}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-3 text-slate-300">
                          {row.presetLabel}
                        </td>
                        <td className="py-3 pr-3 text-right font-mono text-emerald-300">
                          {row.netReturnPct >= 0 ? "+" : ""}
                          {row.netReturnPct.toFixed(1)}%
                        </td>
                        <td className="py-3 pr-3 text-right font-mono text-slate-300">
                          {row.maxDrawdownPct.toFixed(1)}%
                        </td>
                        <td className="py-3 pr-3 text-right font-mono text-slate-300">
                          {row.tradeCount}
                        </td>
                        <td className="py-3 text-right font-mono font-bold text-white">
                          {row.finalScore.toFixed(1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-6">
              {/* Scoring Weights */}
              <div className="rounded-2xl border border-slate-800 bg-[#0b1220] p-5 space-y-3">
                <h2 className="text-sm font-semibold text-white">
                  Risk-Adjusted Scoring (100%)
                </h2>
                <div className="space-y-2.5">
                  {ACTIVE_CHALLENGE.scoringWeights.map((w) => (
                    <div key={w.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-200">{w.label}</span>
                        <span className="font-mono font-semibold text-emerald-400">
                          {w.weightPct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-800">
                        <div
                          className="h-1.5 rounded-full bg-emerald-500"
                          style={{ width: `${w.weightPct * 2.5}%` }}
                        />
                      </div>
                      <div className="text-[11px] text-slate-500">{w.note}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Digital Rewards */}
              <div className="rounded-2xl border border-slate-800 bg-[#0b1220] p-5 space-y-3">
                <h2 className="text-sm font-semibold text-white">
                  Founding Rewards (Digital Only)
                </h2>
                <ul className="space-y-2 text-xs">
                  {ACTIVE_CHALLENGE.rewards.map((r) => (
                    <li
                      key={r.rank}
                      className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5"
                    >
                      <div className="font-semibold text-sky-300">{r.rank}</div>
                      <div className="text-slate-300 mt-0.5">{r.reward}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

                  {/* Lucky Draw Bonus (Non-Top-3 Participants) */}
        <section className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="inline-block rounded bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                Participation Bonus · No Purchase Required
              </span>
              <h3 className="mt-1.5 text-base font-semibold text-white">
                Lucky Draw Bonus (Outside Top 3)
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                Every valid strategy submission that finishes outside 1st, 2nd, and 3rd place automatically receives 1 free entry into the end-of-round Lucky Draw for non-cash platform rewards (Workspace Credits or 1 month of Managed Cloud VPS + Gold XAUUSD Risk Guard).
              </p>
            </div>
            <div className="shrink-0 rounded-lg border border-amber-500/30 bg-slate-950/80 px-3.5 py-2 text-center">
              <div className="text-[11px] text-slate-400">Eligible Ranks</div>
              <div className="text-sm font-semibold text-amber-300">#4 and below</div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {LUCKY_DRAW_BONUSES.map((bonus) => (
              <div
                key={bonus.id}
                className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold text-slate-400">
                    #{bonus.slot} · {bonus.tier}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      bonus.status === "Claimed"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {bonus.status}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">
                    {bonus.title}
                  </div>
                  <div className="text-[11px] text-cyan-300 font-medium mt-0.5">
                    {bonus.reward}
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {bonus.status === "Claimed"
                    ? `Winner: ${bonus.winnerAlias}`
                    : `Featured: ${bonus.winnerAlias}`}
                </div>
              </div>
            ))}
          </div>
        </section>

        <FavoriteAssetsCard />

          {/* Disclosure & Partner Slot */}
          <footer className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[11px] text-slate-400">
            <p>
              Hypothetical/simulated performance is for educational research only
              and does not indicate live results. Entry is free with no purchase
              required; no cash prizes are offered. Non-top-3 valid submissions receive 1 free bonus draw entry for non-cash platform rewards (void where prohibited).
            </p>
            <span className="shrink-0 rounded border border-slate-700 px-2.5 py-1 text-slate-300">
              Challenge Supported By: Open Partner Slot
            </span>
          </footer>
        </div>

        <ArenaSubmitModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSubmitted={(entry) => void handleSubmitted(entry)}
        />
      </main>
    );
  }






