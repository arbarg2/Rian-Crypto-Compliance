import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { fetchRecentPublicChecks, fetchScreeningListStats } from '@/services/referenceLookup';

export const storySections = [
  { id: 'top', label: 'Search' },
  { id: 'lists', label: 'The lists' },
  { id: 'verdict', label: 'The verdict' },
  { id: 'trail', label: 'The trail' },
  { id: 'narrative', label: 'The narrative' },
  { id: 'cases', label: 'The case file' },
  { id: 'try', label: 'Try it' },
];

export const scrollToSection = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, inView };
}

/** Counts up to a real figure once it is on screen; shows a dash until the figure has loaded. */
function CountUp({ value, testId }: { value?: number; testId?: string }) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (value == null || !inView) return;
    if (reducedMotion()) {
      setShown(value);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1200);
      setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, inView]);
  return (
    <span ref={ref} data-testid={testId} data-ready={value != null && shown === value} className="tabular-nums">
      {value == null ? '—' : shown.toLocaleString()}
    </span>
  );
}

interface ChapterProps {
  id: string;
  num: string;
  name: string;
  line1: string;
  line2: string;
  children: ReactNode;
  visual: ReactNode;
  flip?: boolean;
}

function Chapter({ id, num, name, line1, line2, children, visual, flip }: ChapterProps) {
  const { ref, inView } = useInView<HTMLElement>();
  return (
    <section
      id={id}
      ref={ref}
      aria-labelledby={`${id}-title`}
      className="story-chapter relative flex scroll-mt-16 items-center overflow-hidden border-b border-border/50 px-4 py-16 lg:min-h-[calc(100vh-73px)] lg:py-20"
    >
      <div
        className={`pointer-events-none absolute h-[26rem] w-[26rem] rounded-full blur-3xl ${flip ? 'left-[-8rem] top-10 bg-neon-violet/10' : 'right-[-8rem] bottom-10 bg-primary/10'}`}
        aria-hidden="true"
      />
      <div className={`story-reveal relative mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 ${inView ? 'is-in' : ''}`}>
        <div>
          <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-primary">
            <span className="h-px w-8 bg-primary/60" aria-hidden="true" />
            {num} · {name}
          </p>
          <h2 id={`${id}-title`} className="text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl">
            {line1}
            <span className="block text-foreground/40">{line2}</span>
          </h2>
          <div className="mt-6">{children}</div>
        </div>
        <div className="min-w-0">{visual}</div>
      </div>
    </section>
  );
}

const BigFigure = ({ children }: { children: ReactNode }) => (
  <p className="story-display text-aurora pb-2 text-6xl font-extrabold leading-[1.05] tracking-tight lg:text-7xl">{children}</p>
);

const Lead = ({ children }: { children: ReactNode }) => (
  <p className="mt-3 max-w-md text-base leading-relaxed text-foreground/65">{children}</p>
);

/** Glass panel that leans gently toward the mouse pointer. */
function Panel({ left, right, children }: { left: string; right: string; children: ReactNode }) {
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || reducedMotion()) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    e.currentTarget.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const reset = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--ry', '0deg');
    e.currentTarget.style.setProperty('--rx', '0deg');
  };
  return (
    <div className="story-panel relative rounded-2xl p-5 sm:p-6" onPointerMove={tilt} onPointerLeave={reset}>
      <div className="mb-4 flex items-center justify-between gap-3 text-[10px] font-medium uppercase tracking-[0.18em]">
        <span className="inline-flex items-center gap-2 text-primary">
          <span className="landing-beacon h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          {left}
        </span>
        <span className="text-muted-foreground">{right}</span>
      </div>
      {children}
    </div>
  );
}

/** Types a sentence out once it scrolls into view; screen readers get the full text at once. */
function Typewriter({ parts }: { parts: { text: string; cite?: boolean }[] }) {
  const { ref, inView } = useInView<HTMLParagraphElement>();
  const total = parts.reduce((n, p) => n + p.text.length, 0);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reducedMotion()) {
      setCount(total);
      return;
    }
    const timer = setInterval(() => setCount((c) => (c >= total ? (clearInterval(timer), c) : c + 2)), 28);
    return () => clearInterval(timer);
  }, [inView, total]);
  let used = 0;
  return (
    <p ref={ref} aria-label={parts.map((p) => p.text).join('')} className="min-h-[7.5rem] sm:min-h-[5.5rem]">
      <span aria-hidden="true">
        {parts.map((p, i) => {
          const visible = p.text.slice(0, Math.max(0, count - used));
          used += p.text.length;
          if (!visible) return null;
          return p.cite ? (
            <span key={i} className="rounded bg-primary/15 px-1 font-mono text-xs text-primary">{visible}</span>
          ) : (
            <span key={i}>{visible}</span>
          );
        })}
        {count < total && <span className="story-caret" />}
      </span>
    </p>
  );
}

/** Highlights each possible verdict in turn while the panel is on screen. */
function VerdictCycle() {
  const { ref, inView } = useInView<HTMLUListElement>();
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (!inView || reducedMotion()) return;
    const timer = setInterval(() => setActive((a) => (a + 1) % verdicts.length), 1900);
    return () => clearInterval(timer);
  }, [inView]);
  return (
    <ul ref={ref} className="space-y-2">
      {verdicts.map((v, i) => (
        <li
          key={v.key}
          className={`flex flex-col gap-0.5 rounded-lg border px-4 py-3 transition-all duration-500 sm:flex-row sm:items-center sm:justify-between ${v.tone} ${i === active ? 'story-verdict-on' : 'opacity-55'}`}
        >
          <span className="text-sm font-bold tracking-wide">{v.label}</span>
          <span className="text-xs text-foreground/65">{v.sub}</span>
        </li>
      ))}
    </ul>
  );
}

const Strip = ({ items }: { items: { label: string; value: ReactNode; tick: string }[] }) => (
  <dl className="mt-4 grid grid-cols-3 divide-x divide-border/60 border-t border-border/60">
    {items.map(({ label, value, tick }) => (
      <div key={label} className="relative px-3 pt-4 first:pl-0">
        <span className={`absolute left-3 top-[-1px] h-0.5 w-7 first:left-0 ${tick}`} aria-hidden="true" />
        <dt className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{label}</dt>
        <dd className="mt-1 text-xl font-semibold sm:text-2xl">{value}</dd>
      </div>
    ))}
  </dl>
);

const timeAgo = (iso: string) => {
  const hours = Math.round((Date.now() - new Date(iso).getTime()) / 3_600_000);
  if (hours < 1) return 'in the last hour';
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
};

const DOT_UNIT = 10;

/** Real list sizes drawn to scale: one dot for every ten addresses. */
function ListDots({ sanctions, malicious }: { sanctions: number; malicious: number }) {
  const red = Math.round(sanctions / DOT_UNIT);
  const amber = Math.min(Math.round(malicious / DOT_UNIT), 900);
  return (
    <div className="story-scan relative overflow-hidden rounded-lg border border-border/60 bg-background/40 p-3" aria-hidden="true">
      <div className="flex flex-wrap gap-[3px]">
        {Array.from({ length: red }, (_, i) => <span key={`r${i}`} className="h-1.5 w-1.5 rounded-full bg-risk-critical/80" />)}
        {Array.from({ length: amber }, (_, i) => <span key={`a${i}`} className="h-1.5 w-1.5 rounded-full bg-risk-medium/60" />)}
      </div>
    </div>
  );
}

/** Decorative three-hop route. Illustrates the trace, it is not data about any wallet. */
function TraceGraphic() {
  const hop1 = [26, 70, 114];
  const hop2 = [48, 92];
  const routes = [
    ...hop1.map((y) => ({ d: `M52 70 C 110 70, 110 ${y}, 168 ${y}`, c: '--primary' })),
    ...hop1.map((y, i) => ({ d: `M180 ${y} C 240 ${y}, 240 ${hop2[Math.min(i, 1)]}, 304 ${hop2[Math.min(i, 1)]}`, c: '--primary' })),
    ...hop2.map((y) => ({ d: `M316 ${y} C 380 ${y}, 380 70, 444 70`, c: '--risk-critical' })),
  ];
  return (
    <svg viewBox="0 0 520 150" className="w-full" aria-hidden="true">
      {!reducedMotion() && routes.map(({ d, c }, i) => (
        <circle key={`p${i}`} r="3" fill={`hsl(var(${c}))`} opacity="0.9">
          <animateMotion dur="2.4s" begin={`${(i % 4) * 0.6}s`} repeatCount="indefinite" path={d} />
        </circle>
      ))}
      {hop1.map((y) => <path key={`a${y}`} d={`M52 70 C 110 70, 110 ${y}, 168 ${y}`} className="landing-flow" stroke="hsl(var(--primary))" />)}
      {hop1.map((y, i) => (
        <path key={`b${y}`} d={`M180 ${y} C 240 ${y}, 240 ${hop2[Math.min(i, 1)]}, 304 ${hop2[Math.min(i, 1)]}`} className="landing-flow" stroke="hsl(var(--primary))" />
      ))}
      {hop2.map((y) => <path key={`c${y}`} d={`M316 ${y} C 380 ${y}, 380 70, 444 70`} className="landing-flow" stroke="hsl(var(--risk-critical))" />)}
      <circle cx="44" cy="70" r="16" fill="hsl(var(--primary) / 0.14)" />
      <circle cx="44" cy="70" r="6" fill="hsl(var(--primary))" />
      {hop1.map((y) => <circle key={y} cx="174" cy={y} r="5" fill="hsl(var(--primary))" />)}
      {hop2.map((y, i) => <circle key={y} cx="310" cy={y} r="5" fill={i ? 'hsl(var(--risk-medium))' : 'hsl(var(--primary))'} />)}
      <circle cx="456" cy="70" r="18" fill="hsl(var(--risk-critical) / 0.14)" />
      <circle cx="456" cy="70" r="7" fill="hsl(var(--risk-critical))" />
      {[{ x: 44, t: 'Wallet' }, { x: 174, t: 'Hop 1' }, { x: 310, t: 'Hop 2' }, { x: 456, t: 'Hop 3' }].map(({ x, t }) => (
        <text key={t} x={x} y="146" textAnchor="middle" className="fill-muted-foreground" fontSize="10">{t}</text>
      ))}
    </svg>
  );
}

const verdicts = [
  { key: 'safe', label: 'LIKELY SAFE', sub: 'No major red flags found.', tone: 'border-risk-low/40 bg-risk-low/10 text-risk-low' },
  { key: 'caution', label: 'PROCEED WITH CAUTION', sub: 'Signals worth reviewing before you send.', tone: 'border-risk-medium/40 bg-risk-medium/10 text-risk-medium' },
  { key: 'danger', label: 'DO NOT SEND', sub: 'High-risk wallet. Funds could be lost or frozen.', tone: 'border-risk-critical/40 bg-risk-critical/10 text-risk-critical' },
];
const verdictTone: Record<string, string> = Object.fromEntries(verdicts.map((v) => [v.key, v.tone]));
const shorten = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

const caseStages = ['Open', 'In review', 'Escalated', 'SAR filed', 'Cleared', 'Closed'];

export default function LandingStory() {
  const { data: stats } = useQuery({ queryKey: ['screening-list-stats'], queryFn: fetchScreeningListStats, staleTime: 10 * 60_000 });
  const { data: checks = [] } = useQuery({ queryKey: ['recent-public-checks'], queryFn: fetchRecentPublicChecks, staleTime: 60_000 });

  return (
    <>
      <Chapter
        id="lists"
        num="01"
        name="The lists"
        line1="The sanctions list is public."
        line2="Checking it by hand isn't practical."
        visual={
          <>
            <Panel left="Screening lists" right="1 dot = 10 addresses">
              {stats ? (
                <ListDots sanctions={stats.sanctions_count} malicious={stats.malicious_count} />
              ) : (
                <div className="h-40 rounded-lg border border-border/60 bg-background/40" />
              )}
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-risk-critical" />OFAC-listed</span>
                <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-risk-medium" />Tagged scam or drainer</span>
              </div>
            </Panel>
            <Strip
              items={[
                { label: 'OFAC-listed', value: stats ? stats.sanctions_count.toLocaleString() : '—', tick: 'bg-risk-critical' },
                { label: 'Scam tags', value: stats ? stats.malicious_count.toLocaleString() : '—', tick: 'bg-risk-medium' },
                { label: 'Last synced', value: <span className="text-base sm:text-lg">{stats?.last_synced_at ? timeAgo(stats.last_synced_at) : 'Daily'}</span>, tick: 'bg-risk-low' },
              ]}
            />
          </>
        }
      >
        <BigFigure><CountUp value={stats?.sanctions_count} testId="stat-sanctions" /></BigFigure>
        <Lead>crypto addresses on the OFAC sanctions list, matched exactly against every wallet you check.</Lead>
        <div className="mt-5 flex max-w-md items-center gap-4 rounded-xl border border-border/70 bg-card/60 px-4 py-3">
          <span className="text-xl font-semibold"><CountUp value={stats?.malicious_count} testId="stat-malicious" /></span>
          <span className="text-sm text-foreground/65">more addresses tagged as scams, phishing or wallet drainers.</span>
        </div>
      </Chapter>

      <Chapter
        id="verdict"
        num="02"
        name="The verdict"
        line1="One address in."
        line2="One clear answer out."
        flip
        visual={
          <Panel left="Possible verdicts" right={checks.length ? 'Recent public checks below' : 'Safe Check'}>
            <VerdictCycle />
            {checks.length > 0 && (
              <ul className="mt-4 divide-y divide-border/50 border-t border-border/60" aria-label="Recent public wallet checks">
                {checks.slice(0, 4).map((c, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <span className="font-mono text-foreground/75">{shorten(String(c.address))}</span>
                    <span className="flex items-center gap-3">
                      <span className="tabular-nums text-muted-foreground">{c.risk_score ?? 0}/100</span>
                      <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase ${verdictTone[String(c.verdict)] ?? 'border-border text-muted-foreground'}`}>{String(c.verdict)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        }
      >
        <BigFigure>0–100</BigFigure>
        <Lead>
          A Rìan risk score with every signal behind it listed, so you can see why a wallet was flagged.
        </Lead>
        <Link to="/methodology#risk-score" className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
          How the score is calculated <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </Chapter>

      <Chapter
        id="trail"
        num="03"
        name="The trail"
        line1="Risk rarely stops at one wallet."
        line2="Rìan follows the money."
        visual={
          <>
            <Panel left="Downstream trace" right="Illustration">
              <TraceGraphic />
            </Panel>
            <Strip
              items={[
                { label: 'Hop 1', value: <span className="text-sm font-medium sm:text-base">Direct counterparties</span>, tick: 'bg-primary' },
                { label: 'Hop 2', value: <span className="text-sm font-medium sm:text-base">Where they sent it</span>, tick: 'bg-risk-medium' },
                { label: 'Hop 3', value: <span className="text-sm font-medium sm:text-base">Where funds pool</span>, tick: 'bg-risk-critical' },
              ]}
            />
          </>
        }
      >
        <BigFigure>3 hops</BigFigure>
        <Lead>
          traced automatically when a wallet looks risky, labelling the mixers, sanctioned addresses and unknown contracts found along the way.
        </Lead>
      </Chapter>

      <Chapter
        id="narrative"
        num="04"
        name="The narrative"
        line1="Audit-ready narratives."
        line2="Backed by verifiable records."
        flip
        visual={
          <Panel left="Case narrative" right="Example wording">
            <div className="space-y-3 rounded-lg border border-border/60 bg-background/50 p-4 text-sm leading-relaxed text-foreground/80">
              <Typewriter
                parts={[
                  { text: 'The subject wallet is a direct match on the OFAC SDN list ' },
                  { text: '[E1]', cite: true },
                  { text: '. Funds then reached a flagged address within two hops ' },
                  { text: '[N2]', cite: true },
                  { text: '.' },
                ]}
              />
            </div>
            <dl className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
              <div className="rounded-lg border border-border/60 px-3 py-2"><dt className="font-mono text-primary">[E1]</dt><dd className="text-muted-foreground">A finding from the wallet's screening</dd></div>
              <div className="rounded-lg border border-border/60 px-3 py-2"><dt className="font-mono text-primary">[N2]</dt><dd className="text-muted-foreground">An address found on the traced trail</dd></div>
            </dl>
          </Panel>
        }
      >
        <BigFigure>100%</BigFigure>
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-primary">Verifiable evidence</p>
        <Lead>
          Rìan synthesizes complex transaction trails and screening findings into a structured case narrative. Every statement directly references on-chain logs and watchlist records, ready for your compliance file or regulatory review.
        </Lead>
      </Chapter>

      <Chapter
        id="cases"
        num="05"
        name="The case file"
        line1="From a wallet check"
        line2="to a finished case."
        visual={
          <Panel left="Case workflow" right="Audit trail kept">
            <ol className="story-steps relative space-y-2">
              {caseStages.map((stage, i) => (
                <li key={stage} className="flex items-center gap-3 rounded-lg border border-border/60 bg-background/40 px-4 py-2.5 text-sm" style={{ ['--i' as string]: i }}>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">{i + 1}</span>
                  <span className="flex-1">{stage}</span>
                  <Check className="story-step-check h-4 w-4 text-risk-low" aria-hidden="true" />
                </li>
              ))}
            </ol>
          </Panel>
        }
      >
        <BigFigure>{caseStages.length} stages</BigFigure>
        <Lead>
          Flag a wallet, open a case and move it through review with notes, priorities and a record of who did what.
        </Lead>
      </Chapter>
    </>
  );
}

/** Dots at the side and a progress line at the bottom, tracking the chapter on screen. */
export function StoryNav() {
  const [active, setActive] = useState('top');
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    storySections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
  return (
    <>
      <nav aria-label="Page sections" className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 xl:flex">
        {storySections.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => scrollToSection(id)}
            aria-label={label}
            aria-current={active === id ? 'true' : undefined}
            title={label}
            className={`h-2 w-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active === id ? 'scale-150 bg-primary' : 'bg-foreground/20 hover:bg-foreground/40'}`}
          />
        ))}
      </nav>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-0.5" aria-hidden="true">
        <div className="bg-aurora h-full origin-left" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </>
  );
}
