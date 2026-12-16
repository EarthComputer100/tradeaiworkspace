import {it} from 'vitest';
it('checks source, guardrails, imported reports, funding rules and plan gates', async()=>{
  await import('../scripts/spencer-canvas-audit');
});
