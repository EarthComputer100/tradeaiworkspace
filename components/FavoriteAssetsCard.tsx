"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { TOP_10_FAVORITE_ASSETS } from "@/lib/arena-assets";

export function FavoriteAssetsCard() {
  const [counts, setCounts] = useState<Record<string, number>>(() =>
    Object.fromEntries(TOP_10_FAVORITE_ASSETS.map((a) => [a.symbol, a.sampleVotes]))
  );
  const [myFavorites, setMyFavorites] = useState<Set<string>>(new Set(["XAUUSD"]));
  const [isLive, setIsLive] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    async function loadFavorites() {
      const { data, error } = await supabaseBrowser
        .from("user_favorite_assets")
        .select("symbol, user_id");

      if (error || !data || data.length === 0) return;

      const nextCounts: Record<string, number> = {};
      for (const a of TOP_10_FAVORITE_ASSETS) nextCounts[a.symbol] = 0;
      for (const row of data) {
        nextCounts[row.symbol] = (nextCounts[row.symbol] ?? 0) + 1;
      }

      const { data: auth } = await supabaseBrowser.auth.getUser();
      const mine = new Set<string>();
      if (auth?.user) {
        for (const row of data) {
          if (row.user_id === auth.user.id) mine.add(row.symbol);
        }
      }

      setCounts(nextCounts);
      setMyFavorites(mine);
      setIsLive(true);
    }

    void loadFavorites();
  }, []);

  async function toggleFavorite(symbol: string) {
    setNotice(null);
    const already = myFavorites.has(symbol);

    // Optimistic UI update
    const nextMine = new Set(myFavorites);
    if (already) nextMine.delete(symbol);
    else nextMine.add(symbol);
    setMyFavorites(nextMine);
    setCounts((prev) => ({
      ...prev,
      [symbol]: Math.max(0, (prev[symbol] ?? 0) + (already ? -1 : 1)),
    }));

    const { data: auth } = await supabaseBrowser.auth.getUser();
    if (!auth?.user) {
      setNotice("Preview mode: sign in to save your votes to the live leaderboard.");
      return;
    }

    if (already) {
      await supabaseBrowser
        .from("user_favorite_assets")
        .delete()
        .eq("user_id", auth.user.id)
        .eq("symbol", symbol);
    } else {
      await supabaseBrowser
        .from("user_favorite_assets")
        .insert({ user_id: auth.user.id, symbol });
    }
  }

  const ranked = [...TOP_10_FAVORITE_ASSETS]
    .map((item) => ({ ...item, votes: counts[item.symbol] ?? 0 }))
    .sort((a, b) => b.votes - a.votes);

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#0b1220] p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Top 10 Community Favorite Assets{" "}
            <span className="text-xs font-normal text-slate-400">
              ({isLive ? "Live Votes" : "Sample Preview"})
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Star your favorite pairs to help vote on upcoming monthly Arena themes.
          </p>
        </div>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
          10 Assets Tracked
        </span>
      </div>

      {notice && (
        <div className="rounded-lg border border-sky-500/30 bg-sky-950/30 px-3 py-2 text-[11px] text-sky-200">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {ranked.map((asset, idx) => {
          const starred = myFavorites.has(asset.symbol);
          return (
            <div
              key={asset.symbol}
              className={`rounded-xl border p-3 transition flex flex-col justify-between gap-2 ${
                starred
                  ? "border-emerald-500/50 bg-emerald-500/10"
                  : "border-slate-800 bg-slate-950/70 hover:border-slate-700"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] text-slate-500">
                      #{idx + 1}
                    </span>
                    <span className="font-mono text-sm font-bold text-white">
                      {asset.symbol}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                    {asset.name}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void toggleFavorite(asset.symbol)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition ${
                    starred
                      ? "border-emerald-400 bg-emerald-500 text-slate-950"
                      : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                  }`}
                  aria-label={`Favorite ${asset.symbol}`}
                >
                  {starred ? "★" : "☆"} {asset.votes}
                </button>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800/80">
                <span className="rounded bg-slate-900 px-1.5 py-0.5 text-slate-300">
                  {asset.category}
                </span>
                <span className="truncate ml-2">{asset.note}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
