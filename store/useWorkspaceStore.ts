import { create } from 'zustand';
import { createClient } from '../lib/supabase/client';

export type WorkspaceTheme = 'warm-daylight' | 'evening' | 'futuristic' | 'simple';
export type SyncStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface StrategyDraft {
  id: string;
  name: string;
  nodes: any[];
  edges: any[];
  riskAlertPct: number; // 1% to 15% warning threshold (no auto-close)
}

interface WorkspaceState {
  theme: WorkspaceTheme;
  syncStatus: SyncStatus;
  draft: StrategyDraft | null;

  setTheme: (theme: WorkspaceTheme) => void;
  hydrateDraft: (draft: StrategyDraft) => void;
  updateGraph: (nodes: any[], edges: any[]) => void;
  updateName: (name: string) => void;
  updateRiskAlertPct: (pct: number) => void;
  saveDraftNow: () => Promise<void>;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  theme: 'futuristic',
  syncStatus: 'saved',
  draft: null,

  setTheme: (theme) => {
    set({ theme });
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('tradeai_theme', theme);
    }
  },

  hydrateDraft: (draft) => set({ draft, syncStatus: 'saved' }),

  updateGraph: (nodes, edges) =>
    set((state) => ({
      draft: state.draft ? { ...state.draft, nodes, edges } : null,
      syncStatus: 'idle',
    })),

  updateName: (name) =>
    set((state) => ({
      draft: state.draft ? { ...state.draft, name } : null,
      syncStatus: 'idle',
    })),

  updateRiskAlertPct: (pct) => {
    const clamped = Math.min(15, Math.max(1, pct));
    set((state) => ({
      draft: state.draft ? { ...state.draft, riskAlertPct: clamped } : null,
      syncStatus: 'idle',
    }));
  },

  saveDraftNow: async () => {
    const { draft } = get();
    if (!draft) return;

    set({ syncStatus: 'saving' });
    const supabase = createClient();

    const { error } = await supabase
      .from('strategy_drafts')
      .update({
        name: draft.name,
        nodes: draft.nodes,
        edges: draft.edges,
        risk_alert_pct: draft.riskAlertPct,
        updated_at: new Date().toISOString(),
      })
      .eq('id', draft.id);

    set({ syncStatus: error ? 'error' : 'saved' });
  },
}));