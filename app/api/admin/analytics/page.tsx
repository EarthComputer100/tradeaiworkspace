import React, { Suspense } from 'react';
import { createClient } from '@/utils/supabase/server';

async function AnalyticsContent() {
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from('managerial_unit_economics')
    .select('*')
    .limit(30);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-[#0b1323] overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead className="border-b border-slate-800 text-slate-400 uppercase">
            <tr>
              <th className="px-4 py-3">Day</th>
              <th className="px-4 py-3">Events</th>
              <th className="px-4 py-3">Top-Ups</th>
              <th className="px-4 py-3">Consumed</th>
              <th className="px-4 py-3">Est. Compute (USD)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 text-slate-200">
            {(rows ?? []).length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  No metered usage events recorded yet.
                </td>
              </tr>
            ) : (
              (rows ?? []).map((r: any, idx: number) => (
                <tr key={idx}>
                  <td className="px-4 py-2.5">{String(r.day ?? '').slice(0, 10)}</td>
                  <td className="px-4 py-2.5">{r.total_events ?? 0}</td>
                  <td className="px-4 py-2.5 text-emerald-400">{r.credits_topped_up ?? 0}</td>
                  <td className="px-4 py-2.5 text-cyan-300">{r.credits_consumed ?? 0}</td>
                  <td className="px-4 py-2.5">${Number(r.total_estimated_compute_usd ?? 0).toFixed(4)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  return (
    <main className="min-h-screen bg-[#050912] text-slate-100 p-6 sm:p-10">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">
            TradeaiWorkSpace Backoffice
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">
            Managerial Unit Economics &amp; Compute Margin
          </h1>
        </div>
        <Suspense
          fallback={
            <div className="rounded-xl border border-slate-800 bg-[#0b1323] p-6 text-xs font-mono text-slate-400">
              Loading unit economics telemetry...
            </div>
          }
        >
          <AnalyticsContent />
        </Suspense>
      </div>
    </main>
  );
}
