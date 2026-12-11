import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { detectNetwork, validateWalletAddress } from '@/services/walletValidation';

const networkTag: Record<string, string> = { bitcoin: 'BTC', ethereum: 'ETH', solana: 'SOL' };

/** Sample addresses that are present in the lists Rìan screens against, or publicly well known. */
const samples = [
  { label: 'OFAC-listed address', address: '0x098B716B8Aaf21512996dC57EB0615e2383E2f96', dot: 'bg-risk-critical' },
  { label: 'Tagged phishing address', address: '0x379ce20c018fb6301c1872c429ec7270ffa4dc5b', dot: 'bg-risk-high' },
  { label: 'Bitcoin genesis wallet', address: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', dot: 'bg-risk-low' },
];

/** Hero wallet search: validates the address, then opens the real Safe Check for it. */
export default function HeroScanner() {
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const detected = detectNetwork(value);

  const scan = (address: string) => {
    const trimmed = address.trim();
    const result = validateWalletAddress(trimmed);
    if (!result.isValid) {
      setError(result.error ?? 'Enter a valid wallet address.');
      return;
    }
    setError('');
    navigate(`/safe/check/${trimmed}`);
  };

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          scan(value);
        }}
        className="landing-scan relative"
        noValidate
      >
        <div className="landing-glass flex items-center gap-2 rounded-xl border border-primary/30 p-1.5 pl-4 transition-colors focus-within:border-primary/70">
          <Search className="w-4 h-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError('');
            }}
            aria-label="Wallet address"
            aria-invalid={!!error}
            aria-describedby={error ? 'hero-scan-error' : undefined}
            placeholder="Paste a BTC, ETH or SOL address"
            spellCheck={false}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
          />
          {detected && (
            <span className="hidden sm:inline-flex shrink-0 rounded-md border border-primary/30 bg-primary/10 px-2 py-1 font-mono text-[11px] text-primary">
              {networkTag[detected]}
            </span>
          )}
          <Button type="submit" size="lg" className="shrink-0 bg-aurora border-0 px-4 font-semibold text-primary-foreground hover:opacity-90 sm:px-5">
            <span className="hidden sm:inline">Scan wallet</span>
            <span className="sm:hidden">Scan</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </form>
      {error && (
        <p id="hero-scan-error" role="alert" className="mt-2 text-left text-xs text-risk-critical">
          {error}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Try one:</span>
        {samples.map((sample) => (
          <button
            key={sample.address}
            type="button"
            onClick={() => scan(sample.address)}
            className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-xs text-foreground/80 transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${sample.dot}`} aria-hidden="true" />
            {sample.label}
          </button>
        ))}
      </div>
    </div>
  );
}
