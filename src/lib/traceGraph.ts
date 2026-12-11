import type { AgentTraceNode } from '@/hooks/useAgentTrace';
import { traceTone } from '@/hooks/useAgentTrace';

export interface TraceGraphNode {
  id: string;
  address: string;
  type: 'target' | 'counterparty' | 'exchange' | 'mixer' | 'unknown';
  riskLevel: 'low' | 'medium' | 'high';
  transactionCount: number;
  totalValue: number;
  label?: string;
  asset?: string;
}

export interface TraceGraphEdge {
  from: string;
  to: string;
  value: number;
  transactionCount: number;
  direction: 'inbound' | 'outbound';
  riskScore: number;
  txHash?: string;
  timestamp?: string;
  asset?: string;
}

export interface TraceGraphData {
  nodes: TraceGraphNode[];
  edges: TraceGraphEdge[];
  metadata: { totalNodes: number; totalEdges: number; riskNodes: number; maxDepth: number };
}

/** Most traced wallets drawn on the network graph before it becomes unreadable. */
export const MAX_TRACE_NODES = 40;

/**
 * One comparable key per wallet. EVM (0x…) and bech32 (bc1…) addresses are
 * case-insensitive, so they are lower-cased; base58 Bitcoin and Solana
 * addresses are case-sensitive and are compared exactly.
 */
export const addressKey = (address: string): string => {
  const a = (address || '').trim();
  if (/^0x[0-9a-fA-F]{40}$/.test(a) || /^(bc1|tb1)/i.test(a)) return a.toLowerCase();
  return a;
};

const nodeType = (n: AgentTraceNode): TraceGraphNode['type'] => {
  const c = `${n.entity_category ?? ''} ${n.classification ?? ''}`.toLowerCase();
  if (c.includes('mixer')) return 'mixer';
  if (c.includes('exchange')) return 'exchange';
  return 'counterparty';
};

/**
 * Lays the agent's traced hops over the network graph.
 * 1. A hop whose wallet is already on the graph is matched to that node.
 * 2. A screened hop that is not on the graph is added, joined to its parent by
 *    the transfer the agent followed (amount, date and transaction ID).
 * Returns the combined graph and, per graph node id, the hop it corresponds to.
 */
export function mergeTraceIntoGraph(
  base: TraceGraphData | null,
  targetAddress: string,
  traceNodes: AgentTraceNode[] = [],
): { graph: TraceGraphData | null; hops: Map<string, AgentTraceNode>; added: number } {
  const hops = new Map<string, AgentTraceNode>();
  const followed = traceNodes.filter((n) => n.depth > 0);
  if (followed.length === 0) return { graph: base, hops, added: 0 };

  const nodes: TraceGraphNode[] = base ? [...base.nodes] : [];
  const edges: TraceGraphEdge[] = base ? [...base.edges] : [];
  const targetKey = addressKey(targetAddress);
  if (!nodes.some((n) => n.type === 'target' || addressKey(n.address) === targetKey)) {
    nodes.unshift({ id: `trace:${targetKey}`, address: targetAddress, type: 'target', riskLevel: 'low', transactionCount: 0, totalValue: 0 });
  }
  const byKey = new Map<string, TraceGraphNode>();
  nodes.forEach((n) => { if (!byKey.has(addressKey(n.address))) byKey.set(addressKey(n.address), n); });
  const target = nodes.find((n) => n.type === 'target') ?? byKey.get(targetKey)!;

  // trace node id -> graph node id, so children can find their parent on the graph
  const placed = new Map<string, string>();
  traceNodes.filter((n) => n.depth === 0).forEach((n) => placed.set(n.id, target.id));

  let added = 0;
  [...followed].sort((a, b) => a.depth - b.depth).forEach((hop) => {
    const key = addressKey(hop.address);
    let node = byKey.get(key);
    if (node && node.id === target.id) return; // funds returning to the source wallet
    if (!node) {
      // only screened hops are added, so every added wallet carries a real verdict
      if (hop.status !== 'done' || added >= MAX_TRACE_NODES) return;
      const value = Number(hop.edge?.value ?? 0) || 0;
      node = {
        id: `trace:${key}`,
        address: hop.address,
        type: nodeType(hop),
        riskLevel: traceTone(hop) ?? 'low',
        transactionCount: 1,
        totalValue: value,
        label: hop.entity_name ?? undefined,
        asset: hop.edge?.asset,
      };
      nodes.push(node);
      byKey.set(key, node);
      added += 1;
    }
    placed.set(hop.id, node.id);
    const current = hops.get(node.id);
    if (!current || hop.depth < current.depth) hops.set(node.id, hop);

    const parentId = hop.parent_id ? placed.get(hop.parent_id) : undefined;
    if (!parentId || parentId === node.id) return;
    const linked = edges.some((e) => (e.from === parentId && e.to === node!.id) || (e.from === node!.id && e.to === parentId));
    if (!linked) {
      edges.push({
        from: parentId,
        to: node.id,
        value: Number(hop.edge?.value ?? 0) || 0,
        transactionCount: 1,
        direction: 'outbound',
        riskScore: Math.min(1, Math.max(0, Number(hop.risk_score ?? 0) / 100)),
        txHash: hop.edge?.tx_hash,
        timestamp: hop.edge?.timestamp,
        asset: hop.edge?.asset,
      });
    }
  });

  return {
    graph: {
      nodes,
      edges,
      metadata: {
        totalNodes: nodes.length,
        totalEdges: edges.length,
        riskNodes: nodes.filter((n) => n.riskLevel === 'high').length,
        maxDepth: Math.max(base?.metadata?.maxDepth ?? 0, ...Array.from(hops.values()).map((h) => h.depth)),
      },
    },
    hops,
    added,
  };
}
