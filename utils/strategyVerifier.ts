import { Connection, Edge, Node } from '@xyflow/react';
import { NodeCategory, StrategyNodeData } from '../types/canvas';

export interface VerificationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  nextStepHint: string;
}

const ALLOWED_CONNECTIONS: Record<NodeCategory, NodeCategory[]> = {
  TRIGGER: ['INDICATOR', 'LOGIC'],
  INDICATOR: ['LOGIC', 'RISK_EXIT'],
  LOGIC: ['LOGIC', 'EXECUTION', 'RISK_EXIT'],
  EXECUTION: ['RISK_EXIT'],
  RISK_EXIT: [],
};

export function validateConnection(
  connection: Connection | Edge,
  nodes: Node<StrategyNodeData>[]
): { allowed: boolean; reason?: string } {
  if (connection.source === connection.target) {
    return { allowed: false, reason: 'Cannot connect a node to itself.' };
  }

  const sourceNode = nodes.find((n) => n.id === connection.source);
  const targetNode = nodes.find((n) => n.id === connection.target);

  if (!sourceNode || !targetNode) {
    return { allowed: false, reason: 'Missing source or target node.' };
  }

  const sourceCat = sourceNode.data.category;
  const targetCat = targetNode.data.category;
  const allowedTargets = ALLOWED_CONNECTIONS[sourceCat] || [];

  if (!allowedTargets.includes(targetCat)) {
    return {
      allowed: false,
      reason: `Illogical flow: ${sourceCat} cannot connect directly to ${targetCat}.`,
    };
  }

  return { allowed: true };
}

export function verifyStrategyGraph(
  nodes: Node<StrategyNodeData>[],
  edges: Edge[]
): VerificationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const triggers = nodes.filter((n) => n.data.category === 'TRIGGER');
  const indicators = nodes.filter((n) => n.data.category === 'INDICATOR');
  const executions = nodes.filter((n) => n.data.category === 'EXECUTION');
  const riskExits = nodes.filter((n) => n.data.category === 'RISK_EXIT');

  let nextStepHint = 'Strategy verified! Ready to compile to MQL5 & Pine Script v6.';

  if (triggers.length === 0) {
    errors.push('Missing Market Trigger (Symbol & Timeframe).');
    nextStepHint = 'Step 1: Drag a "Symbol & Timeframe" block onto the canvas.';
  } else if (indicators.length === 0) {
    errors.push('At least one technical indicator is required.');
    nextStepHint = 'Step 2: Add an indicator (e.g., EMA or RSI) and connect your Symbol node to it.';
  } else if (executions.length === 0) {
    errors.push('Missing Execution block (Buy/Sell Signal).');
    nextStepHint = 'Step 3: Connect your indicator or Logic Gate to an "Execute Order" node.';
  } else if (riskExits.length === 0) {
    warnings.push('No Stop Loss, Take Profit, or Drawdown Guard attached.');
    nextStepHint = 'Step 4: Attach a Drawdown Alert Guard (1-15%) or Indicator Exit to Execute Order.';
  }

  nodes.forEach((node) => {
    const hasIncoming = edges.some((e) => e.target === node.id);
    const hasOutgoing = edges.some((e) => e.source === node.id);

    if (node.data.category !== 'TRIGGER' && !hasIncoming) {
      errors.push(`"${node.data.label}" has no incoming connection.`);
    }
    if (node.data.category !== 'RISK_EXIT' && !hasOutgoing) {
      warnings.push(`"${node.data.label}" output is not connected to the next stage.`);
    }
  });

  if (hasCycle(nodes, edges)) {
    errors.push('Circular loop detected. Strategy flow must move forward from Trigger to Exit.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    nextStepHint,
  };
}

function hasCycle(nodes: Node[], edges: Edge[]): boolean {
  const visited = new Set<string>();
  const recStack = new Set<string>();

  const dfs = (nodeId: string): boolean => {
    visited.add(nodeId);
    recStack.add(nodeId);

    const outgoing = edges.filter((e) => e.source === nodeId);
    for (const edge of outgoing) {
      if (!visited.has(edge.target) && dfs(edge.target)) return true;
      if (recStack.has(edge.target)) return true;
    }

    recStack.delete(nodeId);
    return false;
  };

  for (const node of nodes) {
    if (!visited.has(node.id) && dfs(node.id)) return true;
  }
  return false;
}
