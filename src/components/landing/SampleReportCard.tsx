import { CheckCircle2, GitBranch, ShieldAlert } from 'lucide-react';
import RiskScoreDisclosure from '@/components/wallet/RiskScoreDisclosure';

const SCORE = 82;
const ARC = 157; // length of the half-circle gauge path

const findings = [
  { Icon: ShieldAlert, tone: 'text-risk-critical', title: 'OFAC SDN list', detail: 'Direct match', pill: 'border-risk-critical/40 bg-risk-critical/10 text-risk-critical' },
  { Icon: CheckCircle2, tone: 'text-risk-low', title: 'Scam & drainer tags', detail: 'No match', pill: 'border-risk-low/40 bg-risk-low/10 text-risk-low' },
  { Icon: GitBranch, tone: 'text-risk-medium', title: 'Counterparty trail', detail: '2 flagged in 3 hops', pill: 'border-risk-medium/40 bg-risk-medium/10 text-risk-medium' },
];

/** Illustrative preview of a report. Clearly labelled as an example, never a live wallet finding. */
export default function SampleReportCard() {
  return (
    <figure className="landing-report landing-glass relative rounded-2xl border border-border/70 p-5 text-left" aria-label="Example of a Rìan wallet report">
      <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-3">
        <span className="font-mono text-[11px] tracking-wide text-accent">EXAMPLE REPORT</span>
        <span className="text-[11px] text-muted-foreground">Illustration, not a live wallet</span>
      </div>

      <div className="flex items-center gap-5 py-5">
        <div className="relative w-36 shrink-0">
          <svg viewBox="0 0 120 68" className="w-full" aria-hidden="true">
            <path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke="hsl(var(--border))" strokeWidth="9" strokeLinecap="round" />
            <path
              d="M10 60 A50 50 0 0 1 110 60"
              fill="none"
              stroke="hsl(var(--risk-critical))"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={ARC}
              className="landing-gauge"
              style={{ ['--gauge-to' as string]: `${ARC - (ARC * SCORE) / 100}` }}
            />
          </svg>
          <div className="absolute inset-x-0 bottom-0 text-center leading-none">
            <span className="text-3xl font-semibold">{SCORE}</span>
            <span className="text-xs text-muted-foreground">/100</span>
          </div>
        </div>
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-md border border-risk-critical/40 bg-risk-critical/10 px-2.5 py-1 text-xs font-medium text-risk-critical">
            <span className="landing-beacon h-1.5 w-1.5 rounded-full bg-risk-critical" aria-hidden="true" />
            High risk
          </span>
          <p className="mt-2 font-mono text-xs text-muted-foreground">0x••••…••••</p>
          <div className="mt-1"><RiskScoreDisclosure /></div>
        </div>
      </div>

      <ul className="space-y-2">
        {findings.map(({ Icon, tone, title, detail, pill }) => (
          <li key={title} className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/40 px-3 py-2.5">
            <span className="flex min-w-0 items-center gap-2.5 text-sm">
              <Icon className={`h-4 w-4 shrink-0 ${tone}`} aria-hidden="true" />
              <span className="truncate">{title}</span>
            </span>
            <span className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium ${pill}`}>{detail}</span>
          </li>
        ))}
      </ul>

      <svg viewBox="0 0 320 56" className="mt-4 w-full" aria-hidden="true">
        <line x1="34" y1="28" x2="118" y2="28" className="landing-flow" stroke="hsl(var(--accent))" />
        <line x1="130" y1="28" x2="214" y2="28" className="landing-flow" stroke="hsl(var(--risk-medium))" />
        <line x1="226" y1="28" x2="286" y2="28" className="landing-flow" stroke="hsl(var(--risk-critical))" />
        {[
          { x: 28, c: '--accent' },
          { x: 124, c: '--risk-medium' },
          { x: 220, c: '--risk-medium' },
          { x: 292, c: '--risk-critical' },
        ].map(({ x, c }) => (
          <g key={x}>
            <circle cx={x} cy="28" r="12" fill={`hsl(var(${c}) / 0.12)`} />
            <circle cx={x} cy="28" r="5" fill={`hsl(var(${c}))`} />
          </g>
        ))}
      </svg>
      <figcaption className="mt-1 flex justify-between font-mono text-[10px] text-muted-foreground">
        <span>Wallet</span><span>Hop 1</span><span>Hop 2</span><span>Flagged</span>
      </figcaption>
    </figure>
  );
}
