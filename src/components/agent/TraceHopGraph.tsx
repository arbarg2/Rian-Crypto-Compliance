import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Bot, Copy, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { AgentTraceNode, AgentTraceSummary, traceTone } from '@/hooks/useAgentTrace';

interface Props {
  trace: AgentTraceSummary | null;
  nodes: AgentTraceNode[];
  loading?: boolean;
  /** Where the analyst can start or re-run a trace */
  recordPath?: string;
}

const W = 800;
const short = (a: string) => (a.length > 16 ? `${a.slice(0, 8)}…${a.slice(-4)}` : a);
const toneColor = (n: AgentTraceNode) => {
  const t = traceTone(n);
  return t ? `hsl(var(--risk-${t}))` : 'hsl(var(--muted-foreground))';
};
const verdictText = (n: AgentTraceNode) =>
  n.status === 'pending' ? 'Queued' : n.status === 'error' ? 'Could not be screened' : `${n.verdict ?? 'unknown'} · ${Math.round(Number(n.risk_score ?? 0))}/100`;

/** The hops the autonomous agent walked, drawn left to right from the source wallet. */
export function TraceHopGraph({ trace, nodes, loading, recordPath }: Props) {
  const [selected, setSelected] = useState<AgentTraceNode | null>(null);
  const still = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const layout = useMemo(() => {
    const cols = new Map<number, AgentTraceNode[]>();
    nodes.forEach((n) => cols.set(n.depth, [...(cols.get(n.depth) ?? []), n]));
    const maxDepth = Math.max(0, ...nodes.map((n) => n.depth));
    const tallest = Math.max(1, ...Array.from(cols.values()).map((c) => c.length));
    const H = Math.max(260, tallest * 56 + 60);
    const pos = new Map<string, { x: number; y: number }>();
    cols.forEach((col, depth) => {
      const x = maxDepth === 0 ? W / 2 : 80 + (depth * (W - 160)) / maxDepth;
      col.forEach((n, i) => pos.set(n.id, { x, y: 34 + ((i + 1) * (H - 50)) / (col.length + 1) }));
    });
    return { pos, H, maxDepth };
  }, [nodes]);

  const flagged = nodes.filter((n) => n.depth > 0 && ['high', 'medium'].includes(traceTone(n) ?? '')).length;

  return (
    <Card className="fx-panel p-6 bg-card/70 backdrop-blur-xl" data-testid="trace-hop-graph">
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <span className="fx-icon-tile !w-9 !h-9 !rounded-lg"><Bot className="w-4 h-4 text-primary" /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-foreground">Agent-traced money trail</h2>
          <p className="text-xs text-muted-foreground">
            The hops the autonomous agent followed downstream from this wallet. Click a hop for what it found.
          </p>
        </div>
        {trace && (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="text-[10px] uppercase tracking-wider">{trace.status}</Badge>
            <Badge variant="outline" className="text-[10px]">{Math.max(0, nodes.length - 1)} hops screened</Badge>
            <Badge variant="outline" className={`text-[10px] ${flagged ? 'text-[hsl(var(--risk-medium))] border-[hsl(var(--risk-medium))]/40' : ''}`}>
              {flagged} flagged
            </Badge>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
      ) : !trace ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
          <p className="text-sm text-muted-foreground">The agent has not traced this wallet yet.</p>
          {recordPath && (
            <Button asChild variant="outline" size="sm" className="mt-3">
              <Link to={recordPath}>Start a trace from the record</Link>
            </Button>
          )}
        </div>
      ) : nodes.length <= 1 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          {trace.status === 'complete'
            ? 'The agent found no downstream transfers to follow from this wallet.'
            : 'The agent is still walking the trail — hops appear here as they are screened.'}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/40 bg-background/40">
          <svg viewBox={`0 0 ${W} ${layout.H}`} className="w-full min-w-[560px]" role="img" aria-label="Hops traced by the agent">
            {Array.from({ length: layout.maxDepth + 1 }, (_, d) => (
              <text key={d} x={layout.maxDepth === 0 ? W / 2 : 80 + (d * (W - 160)) / layout.maxDepth} y={18} textAnchor="middle"
                className="fill-muted-foreground font-mono" style={{ fontSize: 10, letterSpacing: '0.16em' }}>
                {d === 0 ? 'SOURCE' : `HOP ${d}`}
              </text>
            ))}
            {nodes.map((n) => {
              const a = n.parent_id ? layout.pos.get(n.parent_id) : null;
              const b = layout.pos.get(n.id);
              if (!a || !b) return null;
              const mx = (a.x + b.x) / 2;
              const d = `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
              const hot = ['high', 'medium'].includes(traceTone(n) ?? '');
              return (
                <g key={`e-${n.id}`}>
                  <path d={d} fill="none" stroke={hot ? toneColor(n) : 'hsl(var(--primary))'} strokeOpacity={hot ? 0.7 : 0.3} strokeWidth={hot ? 2 : 1.2} />
                  {!still && n.status === 'done' && (
                    <circle r={hot ? 3 : 2.2} fill={hot ? toneColor(n) : 'hsl(var(--primary))'}>
                      <animateMotion dur={hot ? '2.2s' : '3.4s'} repeatCount="indefinite" path={d} />
                    </circle>
                  )}
                </g>
              );
            })}
            {nodes.map((n) => {
              const p = layout.pos.get(n.id)!;
              const c = n.depth === 0 ? 'hsl(var(--primary))' : toneColor(n);
              return (
                <g key={n.id} className="cursor-pointer" role="button" tabIndex={0} aria-label={`Hop ${n.depth} ${n.address}`}
                  onClick={() => setSelected(n)} onKeyDown={(e) => e.key === 'Enter' && setSelected(n)}>
                  <circle cx={p.x} cy={p.y} r={16} fill={c} fillOpacity={0.14} />
                  <circle cx={p.x} cy={p.y} r={n.depth === 0 ? 10 : 8} fill={c} stroke="hsl(var(--background))" strokeWidth={2} />
                  <text x={p.x} y={p.y + 27} textAnchor="middle" className="fill-foreground font-mono pointer-events-none" style={{ fontSize: 10 }}>
                    {n.entity_name || short(n.address)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          {selected && (
            <>
              <SheetHeader className="text-left">
                <SheetTitle>{selected.depth === 0 ? 'Source wallet' : `Hop ${selected.depth}`}</SheetTitle>
                <SheetDescription>What the agent recorded for this address.</SheetDescription>
              </SheetHeader>
              <dl className="mt-6 space-y-4 text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Address</dt>
                  <dd className="flex items-center gap-2">
                    <span className="font-mono text-xs break-all">{selected.address}</span>
                    <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" aria-label="Copy address"
                      onClick={() => { navigator.clipboard.writeText(selected.address); toast.success('Address copied'); }}>
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                  </dd>
                </div>
                <Row label="Agent verdict"><span style={{ color: toneColor(selected) }} className="font-semibold capitalize">{verdictText(selected)}</span></Row>
                {selected.entity_name && <Row label="Entity">{selected.entity_name}</Row>}
                {selected.classification && <Row label="Classification">{selected.classification.replace(/_/g, ' ')}</Row>}
                {!!selected.labels?.length && <Row label="Labels">{selected.labels.join(', ')}</Row>}
                {selected.edge?.value != null && <Row label="Transfer in">{selected.edge.value} {selected.edge.asset ?? ''}</Row>}
                {selected.edge?.timestamp && <Row label="Date">{new Date(selected.edge.timestamp).toLocaleString()}</Row>}
                {selected.edge?.tx_hash && <Row label="Transaction ID"><span className="font-mono text-xs break-all">{selected.edge.tx_hash}</span></Row>}
              </dl>
            </>
          )}
        </SheetContent>
      </Sheet>
    </Card>
  );
}

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <dt className="text-xs uppercase tracking-wide text-muted-foreground mb-1">{label}</dt>
    <dd className="text-foreground">{children}</dd>
  </div>
);

export default TraceHopGraph;
