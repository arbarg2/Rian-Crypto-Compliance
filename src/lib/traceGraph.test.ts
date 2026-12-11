import { describe, expect, it } from 'vitest';
import { addressKey, mergeTraceIntoGraph, TraceGraphData } from './traceGraph';
import type { AgentTraceNode } from '@/hooks/useAgentTrace';

const ROOT = '0x2910543Af39abA0Cd09dBb2D50200b3E800A63D2';
const A = '0xDA9dfA130Df4dE4673b89022EE50ff26f6EA73Cf';
const B = '0x1e22cd0000000000000000000000000000003909';

const hop = (p: Partial<AgentTraceNode> & { id: string; address: string; depth: number }): AgentTraceNode => ({
  parent_id: null, network: 'ethereum', status: 'done', verdict: 'safe', risk_score: 5,
  entity_name: null, entity_category: null, classification: null, labels: [], edge: {}, ...p,
});
const trace = [
  hop({ id: 'r', address: ROOT, depth: 0 }),
  hop({ id: 'a', address: A, depth: 1, parent_id: 'r', edge: { value: 500, asset: 'ETH', tx_hash: '0xabc', timestamp: '2020-07-09T13:50:43.000Z' } }),
  hop({ id: 'b', address: B, depth: 2, parent_id: 'a', verdict: 'caution', risk_score: 45, edge: { value: 7, asset: 'ETH', tx_hash: '0xdef' } }),
];
const base = (cp: string): TraceGraphData => ({
  nodes: [
    { id: 'target', address: ROOT, type: 'target', riskLevel: 'low', transactionCount: 3, totalValue: 9 },
    { id: 'cp1', address: cp, type: 'counterparty', riskLevel: 'low', transactionCount: 2, totalValue: 4 },
  ],
  edges: [{ from: 'target', to: 'cp1', value: 4, transactionCount: 2, direction: 'outbound', riskScore: 0.1 }],
  metadata: { totalNodes: 2, totalEdges: 1, riskNodes: 0, maxDepth: 1 },
});

describe('addressKey', () => {
  it('treats Ethereum addresses as case-insensitive', () => {
    expect(addressKey(A.toUpperCase().replace('0X', '0x'))).toBe(addressKey(A.toLowerCase()));
  });
  it('keeps base58 Bitcoin addresses case-sensitive', () => {
    expect(addressKey('1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa')).not.toBe(addressKey('1a1zp1ep5qgefi2dmptftl5slmv7divfna'));
  });
});

describe('mergeTraceIntoGraph', () => {
  it('matches a hop to an existing graph wallet regardless of letter case', () => {
    const { graph, hops, added } = mergeTraceIntoGraph(base(A.toLowerCase()), ROOT, trace);
    expect(hops.get('cp1')?.depth).toBe(1);
    expect(added).toBe(1); // only the hop-2 wallet is new
    expect(graph!.nodes.filter((n) => addressKey(n.address) === addressKey(A))).toHaveLength(1);
    expect(graph!.edges.filter((e) => e.from === 'target' && e.to === 'cp1')).toHaveLength(1);
  });

  it('adds an unmatched hop, joined to its parent by the traced transfer', () => {
    const { graph, hops } = mergeTraceIntoGraph(base(A), ROOT, trace);
    const b = graph!.nodes.find((n) => addressKey(n.address) === addressKey(B))!;
    expect(hops.get(b.id)?.depth).toBe(2);
    expect(b.riskLevel).toBe('medium');
    expect(graph!.edges).toContainEqual(expect.objectContaining({ from: 'cp1', to: b.id, txHash: '0xdef', value: 7 }));
  });

  it('builds the graph from the trace alone when the record has none', () => {
    const { graph, hops } = mergeTraceIntoGraph(null, ROOT, trace);
    expect(graph!.nodes[0]).toMatchObject({ type: 'target', address: ROOT });
    expect(graph!.nodes).toHaveLength(3);
    expect(hops.size).toBe(2);
    expect(graph!.metadata.maxDepth).toBe(2);
  });

  it('never rings the source wallet and skips hops that were not screened', () => {
    const extra = [...trace, hop({ id: 'q', address: '0x' + '9'.repeat(40), depth: 1, parent_id: 'r', status: 'pending' }), hop({ id: 'back', address: ROOT.toLowerCase(), depth: 3, parent_id: 'b' })];
    const { graph, hops } = mergeTraceIntoGraph(null, ROOT, extra);
    expect(graph!.nodes).toHaveLength(3);
    expect(hops.has(graph!.nodes[0].id)).toBe(false);
  });

  it('leaves the graph untouched when there is no trace', () => {
    const g = base(A);
    expect(mergeTraceIntoGraph(g, ROOT, []).graph).toBe(g);
  });
});
