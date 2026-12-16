export type NodeCategory = 
  | 'TRIGGER'
  | 'INDICATOR'
  | 'LOGIC'
  | 'EXECUTION'
  | 'RISK_EXIT';

export interface StrategyNodeData {
  label: string;
  category: NodeCategory;
  indicatorType?: string;
  params?: Record<string, unknown>;
  isAdvanced?: boolean;
  stepOrder: number;
  [key: string]: unknown;
}
