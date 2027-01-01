"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "taw_gold_preview_started_at";
const TRIAL_DAYS = 7;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function useGoldPreviewTrial() {
  const [state, setState] = useState({
    ready: false,
    daysLeft: TRIAL_DAYS,
    expired: false,
  });

  useEffect(() => {
    try {
      const now = Date.now();
      let startedAt = Number(window.localStorage.getItem(STORAGE_KEY));
      if (!startedAt || Number.isNaN(startedAt)) {
        startedAt = now;
        window.localStorage.setItem(STORAGE_KEY, String(startedAt));
      }
      const elapsedDays = (now - startedAt) / MS_PER_DAY;
      const daysLeft = Math.max(0, Math.ceil(TRIAL_DAYS - elapsedDays));
      setState({
        ready: true,
        daysLeft,
        expired: elapsedDays >= TRIAL_DAYS,
      });
    } catch {
      setState({ ready: true, daysLeft: TRIAL_DAYS, expired: false });
    }
  }, []);

  return state;
}