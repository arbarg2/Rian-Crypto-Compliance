import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, GitBranch, KeyRound, ListChecks, Radio, Workflow } from 'lucide-react';
import { fetchScreeningListStats } from '@/services/referenceLookup';

const tile = 'landing-glass landing-tile rounded-2xl border border-border/70 p-6';

const timeAgo = (iso: string) => {
  const hours = Math.round((Date.now() - new Date(iso).getTime()) / 3_600_000);
  if (hours < 1) return 'in the last hour';
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
};

/** Decorative three-hop route. Illustrates the trace, it is not data about any wallet. */
function TraceGraphic() {
  const hop1 = [26, 70, 114];
  const hop2 = [48, 92];
  return (
    <svg viewBox="0 0 520 140" className="w-full" aria-hidden="true">
      {hop1.map((y) => (
        <path key={`a${y}`} d={`M52 70 C 110 70, 110 ${y}, 168 ${y}`} className="landing-flow" stroke="hsl(var(--primary))" />
      ))}
      {hop1.map((y, i) => (
        <path key={`b${y}`} d={`M180 ${y} C 240 ${y}, 240 ${hop2[Math.min(i, 1)]}, 304 ${hop2[Math.min(i, 1)]}`} className="landing-flow" stroke="hsl(var(--primary))" />
      ))}
      {hop2.map((y) => (
        <path key={`c${y}`} d={`M316 ${y} C 380 ${y}, 380 70, 444 70`} className="landing-flow" stroke="hsl(var(--risk-critical))" />
      ))}
      <circle cx="44" cy="70" r="16" fill="hsl(var(--primary) / 0.14)" />
      <circle cx="44" cy="70" r="6" fill="hsl(var(--primary))" />
      {hop1.map((y) => <circle key={y} cx="174" cy={y} r="5" fill="hsl(var(--primary))" />)}
      {hop2.map((y, i) => <circle key={y} cx="310" cy={y} r="5" fill={i ? 'hsl(var(--risk-medium))' : 'hsl(var(--primary))'} />)}
      <circle cx="456" cy="70" r="18" fill="hsl(var(--risk-critical) / 0.14)" />
      <circle cx="456" cy="70" r="7" fill="hsl(var(--risk-critical))" />
      {[
        { x: 44, t: 'Wallet' },
        { x: 174, t: 'Hop 1' },
        { x: 310, t: 'Hop 2' },
        { x: 456, t: 'Hop 3' },
      ].map(({ x, t }) => (
        <text key={t} x={x} y="136" textAnchor="middle" className="fill-muted-foreground font-mono" fontSize="10">{t}</text>
      ))}
    </svg>
  );
}

export default function FeatureBento() {
  const { data: stats } = useQuery({
    queryKey: ['screening-list-stats'],
    queryFn: fetchScreeningListStats,
    staleTime: 10 * 60_000,
  });

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-6">
      <article className={`${tile} md:col-span-4`}>
        <div className="flex items-center justify-between gap-3">
          <GitBranch className="h-6 w-6 text-primary" aria-hidden="true" />
          <span className="font-mono text-[10px] text-muted-foreground">ILLUSTRATION</span>
        </div>
        <h3 className="mt-4 text-lg font-semibold">Follows the money three hops out</h3>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-foreground/60">
          When a wallet looks risky, Rìan traces where its funds went next and labels the mixers,
          sanctioned addresses and unknown contracts it finds along the way.
        </p>
        <div className="mt-5"><TraceGraphic /></div>
      </article>

      <article className={`${tile} md:col-span-2`}>
        <div className="flex items-center justify-between gap-3">
          <Radio className="h-6 w-6 text-risk-low" aria-hidden="true" />
          <span className="inline-flex items-center gap-2 text-[11px] text-risk-low">
            <span className="landing-beacon h-1.5 w-1.5 rounded-full bg-risk-low" aria-hidden="true" />
            {stats?.last_synced_at ? `Synced ${timeAgo(stats.last_synced_at)}` : 'Synced daily'}
          </span>
        </div>
        <h3 className="mt-4 text-lg font-semibold">Real lists, not guesses</h3>
        <dl className="mt-4 space-y-4">
          <div>
            <dd className="text-3xl font-semibold tabular-nums" data-testid="stat-sanctions">
              {stats ? stats.sanctions_count.toLocaleString() : '—'}
            </dd>
            <dt className="text-xs text-muted-foreground">OFAC-listed crypto addresses</dt>
          </div>
          <div>
            <dd className="text-3xl font-semibold tabular-nums" data-testid="stat-malicious">
              {stats ? stats.malicious_count.toLocaleString() : '—'}
            </dd>
            <dt className="text-xs text-muted-foreground">Tagged scam and drainer addresses</dt>
          </div>
        </dl>
      </article>

      <article className={`${tile} md:col-span-3`}>
        <div className="flex items-center justify-between gap-3">
          <FileText className="h-6 w-6 text-primary" aria-hidden="true" />
          <span className="font-mono text-[10px] text-muted-foreground">EXAMPLE WORDING</span>
        </div>
        <h3 className="mt-4 text-lg font-semibold">Narratives that cite their evidence</h3>
        <p className="mt-2 text-sm leading-relaxed text-foreground/60">
          Draft case narratives where every claim points to the finding behind it.
        </p>
        <div className="mt-4 rounded-lg border border-border/60 bg-background/50 p-4 font-mono text-xs leading-relaxed text-foreground/80">
          The subject wallet is a direct match on the OFAC SDN list{' '}
          <span className="rounded bg-primary/15 px-1 text-primary">[E1]</span>. Funds then reached a
          flagged address within two hops{' '}
          <span className="rounded bg-primary/15 px-1 text-primary">[N2]</span>.
        </div>
      </article>

      <article className={`${tile} md:col-span-3`}>
        <KeyRound className="h-6 w-6 text-risk-medium" aria-hidden="true" />
        <h3 className="mt-4 text-lg font-semibold">Live token approvals</h3>
        <p className="mt-2 text-sm leading-relaxed text-foreground/60">
          Scans an Ethereum wallet for unlimited and high-risk allowances that a contract could still drain.
        </p>
        <Link to="/health" className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
          Check a wallet's approvals <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </article>

      <article className={`${tile} md:col-span-4`}>
        <Workflow className="h-6 w-6 text-primary" aria-hidden="true" />
        <h3 className="mt-4 text-lg font-semibold">From a wallet check to a case file</h3>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-foreground/60">
          Flag a wallet, open a case and move it through review with notes and an audit trail.
        </p>
        <ol className="mt-5 flex flex-wrap items-center gap-2 text-xs">
          {['Open', 'In review', 'Escalated', 'SAR filed', 'Cleared'].map((step, i) => (
            <li key={step} className="flex items-center gap-2">
              {i > 0 && <ArrowRight className="h-3 w-3 text-muted-foreground" aria-hidden="true" />}
              <span className="rounded-md border border-border/70 bg-background/50 px-2.5 py-1 text-foreground/80">{step}</span>
            </li>
          ))}
        </ol>
      </article>

      <article className={`${tile} md:col-span-2`}>
        <ListChecks className="h-6 w-6 text-primary" aria-hidden="true" />
        <h3 className="mt-4 text-lg font-semibold">Three chains, no account</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {['Bitcoin', 'Ethereum', 'Solana'].map((chain) => (
            <span key={chain} className="rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-xs text-primary">{chain}</span>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-foreground/60">
          A Safe Check is free and needs no sign-up.
        </p>
      </article>
    </div>
  );
}
