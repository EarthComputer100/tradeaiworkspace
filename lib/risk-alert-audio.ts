export function playRiskAlertChime(alertId: string, maxPlays = 3): boolean {
  if (typeof window === "undefined") return false;
  const storageKey = `taw_alert_count_${alertId}`;
  const played = Number(window.sessionStorage.getItem(storageKey) ?? "0");
  if (played >= maxPlays) return false;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);

    window.sessionStorage.setItem(storageKey, String(played + 1));
    return true;
  } catch {
    return false;
  }
}