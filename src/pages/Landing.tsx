import Seo from '@/components/Seo';
import React, { useEffect, useState } from 'react';
import { Shield, Eye, CheckCircle, ArrowRight, Twitter, Linkedin, Zap, Globe, Users, GitBranch, FileCheck2 } from 'lucide-react';
import { useDemoWalletAnalysis } from '@/hooks/useDemoWalletAnalysis';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import EarlyAccessModal from '@/components/auth/EarlyAccessModal';
import { QuickStartDemo } from '@/components/QuickStartDemo';
import ForensicBackdrop from '@/components/landing/ForensicBackdrop';
import './landing.css';
import { useNavigate, Link } from 'react-router-dom';
import { fetchRecentPublicChecks } from '@/services/referenceLookup';

interface TickerItem {
  addr: string;
  verdict: string;
  label: string;
}

const shorten = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

const verdictLabel: Record<string, string> = {
  safe: 'No matches found',
  caution: 'Signals worth reviewing',
  danger: 'Flagged address',
};

const Landing = () => {
  const [showEarlyAccess, setShowEarlyAccess] = useState(false);
  const navigate = useNavigate();
  const { analyzeDemoWallet } = useDemoWalletAnalysis();
  const [tickerItems, setTickerItems] = useState<TickerItem[]>([]);

  // Real recent public checks — no invented verdicts on the ticker.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const data = await fetchRecentPublicChecks();
      if (cancelled || !data?.length) return;
      setTickerItems(
        data.map((c: any) => ({
          addr: shorten(String(c.address)),
          verdict: String(c.verdict ?? 'safe'),
          label: `${verdictLabel[String(c.verdict)] ?? 'Checked'} · ${c.risk_score ?? 0}/100`,
        })),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleTryDemo = async (address: string) => {
    try {
      console.log('🎯 Demo button clicked for address:', address);
      // Perform demo analysis without authentication requirement
      const result = await analyzeDemoWallet(address);
      if (result && result.recordId) {
        console.log('🚀 Navigating to demo results with recordId:', result.recordId);
        // Navigate directly to results with demo flag
        navigate(`/record/${result.recordId}?demo=true`);
      }
    } catch (error) {
      console.error('Demo analysis failed:', error);
      // Don't redirect to auth for demo failures
    }
  };

  const verdictStyles: Record<string, string> = {
    safe: 'bg-risk-low/15 text-risk-low border-risk-low/40',
    caution: 'bg-risk-medium/15 text-risk-medium border-risk-medium/40',
    danger: 'bg-risk-critical/15 text-risk-critical border-risk-critical/40',
  };


  return (
    <div className="dark rian-landing min-h-screen bg-background text-foreground">
      <Seo title="Rìan — Blockchain Intelligence & Compliance" description="Screen any crypto wallet in seconds: risk scoring, OFAC sanctions screening and transaction tracing for compliance teams and everyday users." path="/" />
      {/* Header */}
      <header className="border-b border-border/50 bg-background/70 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 animate-fade-in">
              <div className="relative">
                <Shield className="w-9 h-9 text-accent" />

              </div>
              <div className="text-2xl font-semibold">Rìan</div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => navigate('/safe')}
                className="hidden sm:inline-flex hover:text-accent"
              >
                Safe Check
              </Button>
              <Button
                onClick={() => navigate('/auth')}
                className="bg-foreground text-background hover:bg-foreground/90 hover-scale"
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero: concise offer, with decorative forensic routes, not mock findings. */}
      <section className="landing-hero relative px-4 pt-10 pb-8 md:pt-14 md:pb-10 overflow-hidden border-b border-border/60">
        <ForensicBackdrop />
        <div className="max-w-5xl mx-auto text-center">
          <p className="inline-flex items-center gap-2 text-xs font-medium text-accent mb-4">
            <Shield className="w-3.5 h-3.5" /> CRYPTO RISK & SANCTIONS INTELLIGENCE
          </p>
          <h1 className="landing-brand-title text-6xl md:text-8xl font-semibold leading-none mb-4">Rìan</h1>
          <h2 className="text-3xl md:text-5xl font-semibold leading-tight mb-5">
            Screen the wallet.<br />
            <span className="text-accent">Follow the evidence.</span>
          </h2>
          <p className="text-base md:text-lg text-foreground/65 max-w-xl mx-auto mb-6 leading-relaxed">
            Check crypto wallets for sanctions, scams and risky counterparties.
            Turn the findings into a clear investigation.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-stretch sm:items-center mb-4">
            <Button size="lg" onClick={() => navigate('/safe')} className="bg-accent text-accent-foreground hover:bg-accent/85 px-6">
              Run a free Safe Check <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="lg" onClick={() => setShowEarlyAccess(true)} className="border-border bg-card/60 hover:bg-secondary hover:text-foreground px-6">
              Book a compliance demo
            </Button>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-1 text-xs text-foreground/55">
            <span>Bitcoin</span><span aria-hidden="true">/</span><span>Ethereum</span><span aria-hidden="true">/</span><span>Solana screening</span>
            <span className="hidden sm:inline text-border" aria-hidden="true">|</span>
            <Link to="/methodology" className="underline underline-offset-4 hover:text-accent">How we score it</Link>
          </div>
          <div className="grid grid-cols-3 max-w-xl mx-auto mt-8 md:mt-10 mb-2">
            {[
              { Icon: Shield, title: 'Screen', detail: 'Sanctions & scams', tone: 'text-accent border-accent/30 bg-accent/5' },
              { Icon: GitBranch, title: 'Trace', detail: 'Counterparty trails', tone: 'text-primary border-primary/30 bg-primary/5' },
              { Icon: FileCheck2, title: 'Review', detail: 'Evidence & case files', tone: 'text-risk-low border-risk-low/30 bg-risk-low/5' },
            ].map(({ Icon, title, detail, tone }) => (
              <div key={title} className="landing-signal flex flex-col items-center gap-2">
                <div className={`w-12 h-12 rounded-lg border flex items-center justify-center ${tone}`}><Icon className="w-5 h-5" /></div>
                <span className="text-sm font-medium">{title}</span>
                <span className="text-[11px] text-foreground/55">{detail}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-10 md:py-12">
        <div className="max-w-6xl mx-auto">
          {tickerItems.length > 0 && (
            <div className="marquee-mask relative max-w-4xl mx-auto mb-10 overflow-hidden" aria-label="Recent public wallet checks">
              <div className="marquee-track gap-3 py-2">
                {[...tickerItems, ...tickerItems].map((item, i) => (
                  <div key={i} className={`flex items-center gap-2 shrink-0 px-3.5 py-1.5 rounded-md border text-xs font-mono bg-card/40 ${verdictStyles[item.verdict]}`}>
                    <span className="font-semibold uppercase text-[10px]">{item.verdict}</span>
                    <span className="opacity-80">{item.addr}</span>
                    <span className="opacity-60">· {item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center gap-4 mb-6"><h2 className="text-xl font-semibold shrink-0">What Rìan checks</h2><div className="h-px flex-1 bg-border/60" /></div>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { Icon: Zap, color: 'text-accent', title: 'Sanctions & scam lists', body: 'The real OFAC SDN list plus thousands of Etherscan-tagged phishing and drainer addresses, re-synced daily.' },
              { Icon: Shield, color: 'text-primary', title: 'Live token approvals', body: 'Scans your Ethereum wallet for unlimited and high-risk allowances that a contract could still drain.' },
              { Icon: Eye, color: 'text-risk-low', title: 'Counterparty trail', body: 'Walks who a wallet has actually transacted with and flags mixers and sanctioned counterparties.' },
            ].map(({ Icon, color, title, body }) => (
              <div key={title} className="landing-glass rounded-lg border border-border/70 p-6 transition-colors hover:border-accent/30">
                <Icon className={`w-6 h-6 mb-5 ${color}`} />
                <h3 className="font-semibold text-base mb-2">{title}</h3>
                <p className="text-sm text-foreground/60 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Start Demo Section */}
      <section className="px-4 py-12 md:py-16 border-t border-border/50">
        <div className="max-w-4xl mx-auto">
          <QuickStartDemo onTryDemo={handleTryDemo} />
        </div>
      </section>

      {/* Benefits Section */}
      <section className="px-4 py-12 md:py-16 bg-card/30 border-t border-border/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-3">
              From a wallet check to a clearer case.
            </h2>
            <p className="text-base text-foreground/60 max-w-2xl mx-auto">
              Screening, investigation and reporting — together in one workspace.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="landing-glass rounded-lg border-border/70 transition-colors hover:border-accent/30 group">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-accent/10 to-accent/20 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
                  <Globe className="w-6 h-6 text-accent" />
                </div>
                <CardTitle className="text-foreground">Uncover Clear Risks</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground/60">
                  Rapidly identify critical risk indicators, clearly understand transaction flows, and transform complex blockchain data into actionable insights.
                </p>
              </CardContent>
            </Card>

            <Card className="landing-glass rounded-lg border-border/70 transition-colors hover:border-accent/30 group">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-primary/20 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
                  <CheckCircle className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-foreground">Streamline Compliance</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground/60">
                  Automate wallet risk assessments, streamline sanctions checking, and generate regulatory-ready reports with comprehensive audit trails.
                </p>
              </CardContent>
            </Card>

            <Card className="landing-glass rounded-lg border-border/70 transition-colors hover:border-accent/30 group">
              <CardHeader>
                <div className="w-12 h-12 bg-risk-low/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
                  <Users className="w-6 h-6 text-risk-low" />
                </div>
                <CardTitle className="text-foreground">Built for Trust</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground/60">
                  Enterprise-grade security, multi-tenant architecture, and institutional compliance
                  standards ensure your data remains secure and private.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-background text-foreground border-t border-border/60 py-10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-6 md:mb-0">
              <Shield className="w-6 h-6 text-accent animate-pulse-slow" />
              <span className="text-xl font-bold">Rìan</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 mb-6 md:mb-0">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="link" className="h-auto p-0 text-muted-foreground hover:text-foreground">
                    Privacy Policy
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[80vh]">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">Privacy Policy</DialogTitle>
                  </DialogHeader>
                  <ScrollArea className="h-[60vh] pr-4">
                    <div className="space-y-6 text-sm">
                      <p className="text-foreground/60">
                        <em>Last updated: January 11, 2025</em>
                      </p>

                      <p>
                        Welcome to <strong>Rìan</strong>. Your privacy matters to us. This Privacy Policy explains what data we collect, why we collect it, how we use it, and your rights.
                      </p>

                      <div>
                        <h3 className="text-lg font-semibold mb-3">1. Who We Are</h3>
                        <p className="mb-4">
                          Rìan is an AI-driven crypto compliance platform that helps businesses assess wallet risk, trace transactions, and generate compliance reports.
                        </p>
                        <p>Our contact: support@rian.io</p>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold mb-3">2. What Data We Collect</h3>
                        <p className="mb-4">We collect only the minimum data needed to provide the service:</p>
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse border border-border">
                            <thead>
                              <tr className="bg-secondary">
                                <th className="border border-border p-2 text-left">Data Type</th>
                                <th className="border border-border p-2 text-left">What We Collect</th>
                                <th className="border border-border p-2 text-left">Why We Collect It</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td className="border border-border p-2 font-medium">Account Information</td>
                                <td className="border border-border p-2">Email address, sign-up date, login history</td>
                                <td className="border border-border p-2">To create and manage your account</td>
                              </tr>
                              <tr>
                                <td className="border border-border p-2 font-medium">Investigation Records</td>
                                <td className="border border-border p-2">Wallet addresses, risk scores, case notes</td>
                                <td className="border border-border p-2">To provide compliance risk assessments</td>
                              </tr>
                              <tr>
                                <td className="border border-border p-2 font-medium">Usage Data</td>
                                <td className="border border-border p-2">Number of investigations, last login</td>
                                <td className="border border-border p-2">To monitor service usage and performance</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                        <p className="mt-4 text-risk-low">✅ We <strong>do not</strong> collect sensitive personal data (e.g., name, address, financial account numbers).</p>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold mb-3">3. How We Use Your Data</h3>
                        <ul className="list-disc list-inside space-y-2">
                          <li>To provide wallet risk scoring and investigation services.</li>
                          <li>To maintain the security and integrity of the platform.</li>
                          <li>To contact you for support, service updates, or account issues.</li>
                        </ul>
                        <p className="mt-4 font-medium">We <strong>never sell or share your data with third parties</strong> for marketing or unrelated purposes.</p>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold mb-3">4. How We Store and Protect Your Data</h3>
                        <ul className="list-disc list-inside space-y-2">
                          <li>All data is stored securely using modern encryption standards.</li>
                          <li>Access is limited to authorized personnel only.</li>
                          <li>We conduct regular reviews to ensure data security.</li>
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold mb-3">5. Your Rights</h3>
                        <p className="mb-4">Under GDPR (if you are in the EU or UK), you have the right to:</p>
                        <ul className="list-disc list-inside space-y-2">
                          <li>Access the data we hold about you.</li>
                          <li>Correct inaccuracies in your data.</li>
                          <li>Request deletion of your data ("Right to be Forgotten").</li>
                          <li>Withdraw consent where applicable.</li>
                        </ul>
                        <p className="mt-4">To exercise any of these rights, contact us at: support@rian.io</p>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold mb-3">6. Data Retention</h3>
                        <p>
                          We retain user accounts and investigation records <strong>only as long as necessary</strong> for compliance, legal obligations, or service delivery.
                        </p>
                        <p className="mt-2">You may request deletion of your account and all related data at any time.</p>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold mb-3">7. Cookies & Tracking</h3>
                        <p>
                          Rìan <strong>does not currently use cookies or third-party tracking</strong> beyond what is strictly necessary for platform functionality.
                        </p>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold mb-3">8. Changes to This Policy</h3>
                        <p>
                          We may update this Privacy Policy from time to time. We will notify you of any significant changes via email or through the platform.
                        </p>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold mb-3">9. Contact</h3>
                        <p>
                          If you have any questions or concerns about this Privacy Policy or your data, please contact:
                        </p>
                        <p className="mt-2">📧 <strong>support@rian.io</strong></p>
                      </div>
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
              <Link to="/terms" className="text-muted-foreground hover:text-foreground transition-colors hover-scale">Terms of Service</Link>
              <Link to="/methodology" className="text-muted-foreground hover:text-foreground transition-colors hover-scale">Methodology</Link>
              <Link to="/security-policy" className="text-muted-foreground hover:text-foreground transition-colors hover-scale">Security</Link>

            </div>

            <div className="flex items-center space-x-4">
              <a href="#" className="text-muted-foreground hover:text-accent transition-colors hover-scale">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-accent transition-colors hover-scale">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div className="border-t border-border/60 mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2025 Rìan. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <EarlyAccessModal
        isOpen={showEarlyAccess}
        onClose={() => setShowEarlyAccess(false)}
      />
    </div>
  );
};

export default Landing;
