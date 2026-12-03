import { create } from 'zustand';
import { useWorkspaceStore } from '@/store/useWorkspaceStore';
import type { Node, Edge, Connection, OnNodesChange, OnEdgesChange, OnConnect } from '@xyflow/react';
const applyNodeChanges = (changes: any, nodes: Node[]): Node[] => {
  if (!changes) return nodes;
  if (typeof changes.apply === 'function') return changes.apply(nodes);
  return nodes;
};
const applyEdgeChanges = (changes: any, edges: Edge[]): Edge[] => {
  if (!changes) return edges;
  if (typeof changes.apply === 'function') return changes.apply(edges);
  return edges;
};
const addEdge = (params: any, edges: Edge[]): Edge[] => [...edges, { id: `e_${Date.now()}`, ...params }];
import type {
  ExperienceLevel,
  ValidationStageState,
  RiskPortfolioNodeData,
} from '@/types/builder-v2';
import { compileStrategyGraph, type StrategyIntelligenceReport } from '@/lib/compiler/generate-code';
import { SUBSCRIPTION_TIERS, type SubscriptionTierId } from '@/lib/billing/tier-gating';
import { generatePassportId, type StrategyPassportRecord, type VerifiedMt5Metrics } from '@/lib/passport/mt5-report-parser';
import type { StrategyTemplate } from '@/lib/templates/starter-strategies';

interface BuilderState {
  strategyId: string | null;
  robotName: string;
  canvasActive: boolean;
  experienceLevel: ExperienceLevel;
  snapToGrid: boolean;
  creditsBalance: number;
  subscriptionTier: SubscriptionTierId;
  exportsUsedThisMonth: number;

  nodes: Node[];
  edges: Edge[];
  selectedNodeId: string | null;

  plainEnglishSummary: string;
  intelligence: StrategyIntelligenceReport;
  passport: StrategyPassportRecord;
  passportRevision: number;
  validation: ValidationStageState;
  compileErrors: string[];
  compileAdvisories: string[];
  generatedCode: string;
  exportTarget: 'mql5' | 'pine';

  // Actions
  setRobotName: (name: string) => void;
  setExperienceLevel: (level: ExperienceLevel) => void;
  toggleSnapToGrid: () => void;
  setCreditsBalance: (balance: number) => void;
  setSubscriptionTier: (tier: SubscriptionTierId) => void;
  incrementExportsUsed: () => void;
  setSelectedNodeId: (id: string | null) => void;
  setExportTarget: (target: 'mql5' | 'pine') => void;

  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  updateNodeData: (nodeId: string, partialData: Record<string, unknown>) => void;

  loadTemplate: (template: StrategyTemplate) => void;
  runLiveVerification: () => void;
  attachVerifiedMt5Report: (metrics: VerifiedMt5Metrics) => void;
  clearVerifiedMt5Report: () => void;
}

export const useBuilderStore = create<BuilderState>()((set, get) => ({
  strategyId: null,
  robotName: 'MyFirstBot_v1',
  canvasActive: true,
  experienceLevel: 'beginner',
  snapToGrid: true,
  creditsBalance: 25,
  subscriptionTier: 'free',
  exportsUsedThisMonth: 0,

  nodes: [],
  edges: [],
  selectedNodeId: null,

  plainEnglishSummary: 'Add an Indicator and Condition block to begin building your strategy.',
  intelligence: {
    logicHealth: {
      status: 'Incomplete',
      scoreLabel: 'Awaiting indicators',
      detail: 'Add an Indicator and Condition block to begin building your strategy.',
    },
    riskConfig: {
      status: 'Needs Stop-Loss',
      drawdownMode: 'Alert-Only (1%-15%)',
      drawdownAlertPct: 5,
      stopLossPips: null,
      takeProfitPips: null,
      detail: 'Default 5% alert-only drawdown protection active.',
    },
    robustness: {
      status: 'Not Tested',
      detail: 'Configuration checks are not predictions of profitability.',
    },
    propRuleAlignment: {
      baselineStatus: 'Needs Setup',
      evaluationStatus: 'Pending Simulation',
      detail: 'Requires Stop-Loss + drawdown alert <= 5%. Live evaluation compliance: Pending Simulation.',
    },
    whyThisStrategy: {
      marketLabel: 'XAUUSD · H1 Chart',
      entrySummary: 'No entry indicators connected yet',
      exitSummary: 'No fixed Stop-Loss configured yet',
      guardrailSummary: 'Alert-only notification at 5% drawdown',
    },
    recommendedNextAction: 'Use the Guided Wizard or drop an Indicator block onto the canvas.',
  },
  validation: {
    logicPassed: false,
    riskPolicyPassed: false,
    backtestCompleted: false,
    codeCompiled: false,
  },
  compileErrors: [],
  compileAdvisories: [],
  generatedCode: '',
  passportRevision: 1,
  passport: {
    passportId: 'TAW-100128',
    version: '1.01',
    createdAt: '2026-11-29',
    developmentMethod: 'Manual Canvas',
    logicStatus: 'Pending',
    compilerStatus: 'Pending',
    evidenceStatus: 'Unavailable',
    mt5Metrics: null,
  },
  exportTarget: 'mql5',

  setRobotName: (robotName) => {
    set({ robotName });
    get().runLiveVerification();
  },

  setExperienceLevel: (experienceLevel) => set({ experienceLevel }),
  toggleSnapToGrid: () => set((s) => ({ snapToGrid: !s.snapToGrid })),
  setCreditsBalance: (creditsBalance) => set({ creditsBalance }),
  setSubscriptionTier: (subscriptionTier) => set({ subscriptionTier, creditsBalance: SUBSCRIPTION_TIERS[subscriptionTier].includedCredits }),
  incrementExportsUsed: () => set((s) => ({ exportsUsedThisMonth: s.exportsUsedThisMonth + 1 })),
  setSelectedNodeId: (selectedNodeId) => set({ selectedNodeId }),

  setExportTarget: (exportTarget) => {
    set({ exportTarget });
    get().runLiveVerification();
  },

  onNodesChange: (changes) => { set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) })); const list = Array.isArray(changes) ? changes : [changes]; if (list.some((c: any) => c?.type === 'remove' || c?.type === 'add')) { get().runLiveVerification(); } },

  onEdgesChange: (changes) => {
    set((s) => ({ edges: applyEdgeChanges(changes, s.edges) }));
    get().runLiveVerification();
  },

  onConnect: (connection) => {
    set((s) => ({ edges: addEdge({ ...connection, animated: true }, s.edges) }));
    get().runLiveVerification();
  },

  updateNodeData: (nodeId, partialData) => {
    set((s) => ({
      nodes: s.nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...partialData } }
          : node
      ),
    }));
    get().runLiveVerification();
  },

  attachVerifiedMt5Report: (metrics) => {
    set((s) => ({
      passport: {
        ...s.passport,
        evidenceStatus: 'MT5-Verified',
        mt5Metrics: metrics,
      },
      validation: {
        ...s.validation,
        backtestCompleted: true,
      },
    }));
  },

  clearVerifiedMt5Report: () => {
    set((s) => ({
      passport: {
        ...s.passport,
        evidenceStatus: 'Unavailable',
        mt5Metrics: null,
      },
    }));
  },
  loadTemplate: (template) => {
    set({
      robotName: template.name.replace(/\s+/g, '_'),
      experienceLevel: template.difficulty,
      nodes: template.nodes,
      edges: template.edges,
      selectedNodeId: null,
    });
    get().runLiveVerification();
  },

  runLiveVerification: () => {
    const { robotName, nodes, edges, exportTarget } = get();
    const result = compileStrategyGraph(robotName, nodes, edges, exportTarget);

    set({
      canvasActive: result.validation.logicPassed && result.validation.riskPolicyPassed,
      plainEnglishSummary: result.plainEnglishSummary,
      intelligence: result.intelligence,
      validation: result.validation,
      compileErrors: result.errors,
      compileAdvisories: result.advisories,
      generatedCode: result.code,
    });
  },
}));

// Selector helper for the active Risk & Portfolio node
const DEFAULT_RISK_NODE = {
  id: 'default-risk',
  type: 'riskPortfolioNode',
  position: { x: 1100, y: 140 },
  data: {
    label: 'Drawdown Alert (5%)',
    drawdownAlertPct: 5,
    drawdownAction: 'alert_only' as const,
    userOptInAutoClose: false,
  },
};

export const selectRiskNode = (s: BuilderState): { id: string; data: RiskPortfolioNodeData } | null => {
  const found = s.nodes.find((n) => n.type === 'riskPortfolioNode');
  if (!found) return null;
  return { id: found.id, data: found.data as unknown as RiskPortfolioNodeData };
};
