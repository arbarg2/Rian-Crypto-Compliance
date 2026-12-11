
import React from 'react';
import { Play, Copy, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface QuickStartDemoProps {
  onTryDemo: (address: string) => void;
}

export function QuickStartDemo({ onTryDemo }: QuickStartDemoProps) {
  const demoAddresses = [
    {
      address: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
      network: 'BTC',
      description: 'Genesis Block Address - Low Risk',
      expectedRisk: 'Low'
    },
    {
      address: '0x742C5F8A8FfC1b8B5Bb4b0B5e6C5D1A8F2C3D4E5',
      network: 'ETH',
      description: 'Sample DeFi Wallet - Medium Risk',
      expectedRisk: 'Medium'
    },
    {
      address: '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy',
      network: 'BTC',
      description: 'High-Activity Wallet - High Risk',
      expectedRisk: 'High'
    }
  ];

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return 'bg-risk-low/10 text-risk-low border-risk-low/25';
      case 'Medium': return 'bg-risk-medium/10 text-risk-medium border-risk-medium/25';
      case 'High': return 'bg-risk-high/10 text-risk-high border-risk-high/25';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
        <p className="text-xs font-medium text-primary mb-3">QUICK START</p>
        <h2 className="text-2xl md:text-3xl font-semibold text-foreground">
          Your first investigation starts here.
        </h2>
        <p className="text-muted-foreground text-sm mt-2">
          Choose a sample wallet. No account required.
        </p>
        </div>
        <Badge variant="outline" className="w-fit border-primary/25 bg-primary/5 text-primary gap-2 py-1.5">
          <Play className="w-3 h-3" /> No signup required
        </Badge>
      </div>
      <div className="landing-glass rounded-lg border border-border/70 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 border-b border-border/60 text-xs text-muted-foreground">
        <span className="font-mono">WALLET EXPLORER</span>
        <span>BTC · ETH</span>
      </div>
      <div className="divide-y divide-border/50">
        {demoAddresses.map((demo, index) => (
          <div key={index} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 transition-colors hover:bg-primary/5">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge variant="outline" className="text-xs font-mono rounded-md bg-secondary/60 border-border/70">
                  {demo.network}
                </Badge>
                <Badge className={`${getRiskColor(demo.expectedRisk)} text-xs border rounded-md`}>
                  {demo.expectedRisk} Risk
                </Badge>
              </div>
              <p className="font-mono text-xs text-foreground/80 break-all">
                {demo.address}
              </p>
              <p className="text-xs text-muted-foreground mt-1.5">
                {demo.description}
              </p>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              <Button
                size="icon"
                variant="ghost"
                title={`Copy ${demo.network} sample address`}
                aria-label={`Copy ${demo.network} sample address ${index + 1}`}
                onClick={() => navigator.clipboard.writeText(demo.address)}
                className="h-9 w-9 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <Copy className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                onClick={() => onTryDemo(demo.address)}
                className="bg-primary text-primary-foreground hover:bg-primary/85"
              >
                <Play className="w-3 h-3 mr-1" />
                Try
              </Button>
            </div>
          </div>
        ))}
      </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
        {['Real-time Analysis', 'No Registration', 'Instant Results'].map(label => (
          <div key={label} className="flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5 text-primary" />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
