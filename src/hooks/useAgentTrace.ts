import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface AgentTraceNode {
  id: string;
  parent_id: string | null;
  address: string;
  network: string;
  depth: number;
  status: string;
  verdict: string | null;
  risk_score: number | null;
  entity_name: string | null;
  entity_category: string | null;
  classification: string | null;
  labels: string[] | null;
  edge: Record<string, any> | null;
}

export interface AgentTraceSummary {
  id: string;
  status: string;
  root_address: string;
  network: string;
  depth_limit: number;
  completed_at: string | null;
  created_at: string;
}

export type TraceTone = 'high' | 'medium' | 'low' | null;

/** Risk tone of a traced hop, from the agent's verdict and score. */
export const traceTone = (n: Pick<AgentTraceNode, 'verdict' | 'risk_score' | 'status'>): TraceTone => {
  if (n.status !== 'done') return null;
  const s = Number(n.risk_score ?? 0);
  if (n.verdict === 'danger' || s >= 70) return 'high';
  if (n.verdict === 'caution' || s >= 35) return 'medium';
  if (n.verdict === 'safe') return 'low';
  return null;
};

/** Latest autonomous trace for a wallet, with every hop the agent screened. */
export function useAgentTrace(address?: string | null) {
  return useQuery({
    queryKey: ['agent-trace', (address || '').toLowerCase()],
    enabled: !!address,
    queryFn: async () => {
      const { data: traces, error } = await supabase
        .from('agent_traces')
        .select('id,status,root_address,network,depth_limit,completed_at,created_at')
        .ilike('root_address', address!)
        .order('created_at', { ascending: false })
        .limit(1);
      if (error) throw error;
      const trace = (traces?.[0] as unknown as AgentTraceSummary) ?? null;
      if (!trace) return { trace: null, nodes: [] as AgentTraceNode[] };
      const { data: nodes, error: nodeError } = await supabase
        .from('agent_trace_nodes')
        .select('id,parent_id,address,network,depth,status,verdict,risk_score,entity_name,entity_category,classification,labels,edge')
        .eq('trace_id', trace.id)
        .order('depth', { ascending: true })
        .order('created_at', { ascending: true });
      if (nodeError) throw nodeError;
      return { trace, nodes: (nodes ?? []) as unknown as AgentTraceNode[] };
    },
    refetchInterval: (query) => {
      const status = query.state.data?.trace?.status;
      return status && !['complete', 'failed'].includes(status) ? 6000 : false;
    },
  });
}
