import Seo from '@/components/Seo';
import React, { useState } from 'react';
import { ArrowRight, ChevronDown, Shield, Twitter, Linkedin } from 'lucide-react';
import { useDemoWalletAnalysis } from '@/hooks/useDemoWalletAnalysis';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import EarlyAccessModal from '@/components/auth/EarlyAccessModal';
import { QuickStartDemo } from '@/components/QuickStartDemo';
import HeroScanner from '@/components/landing/HeroScanner';
import SampleReportCard from '@/components/landing/SampleReportCard';
import LandingStory, { StoryNav, scrollToSection, storySections } from '@/components/landing/LandingStory';
import './landing.css';
import { useNavigate, Link } from 'react-router-dom';

const Landing = () => {
  const [showEarlyAccess, setShowEarlyAccess] = useState(false);
  const navigate = useNavigate();
  const { analyzeDemoWallet } = useDemoWalletAnalysis();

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

  return (
    <div className="rian-landing min-h-screen bg-background text-foreground">
      <Seo title="Rìan — Blockchain Intelligence & Compliance" description="Screen any crypto wallet in seconds: risk scoring, OFAC sanctions screening and transaction tracing for compliance teams and everyday users." path="/" />
      {/* Header */}
      <header className="border-b border-border/50 bg-background/70 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 animate-fade-in">
              <div className="relative">
                <Shield className="w-9 h-9 text-primary" />

              </div>
              <div className="text-2xl font-semibold">Rìan</div>
            </div>
            <nav aria-label="On this page" className="hidden lg:flex items-center gap-6 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              {storySections.slice(1, 6).map(({ id, label }) => (
                <button key={id} type="button" onClick={() => scrollToSection(id)} className="uppercase tracking-[0.18em] hover:text-primary transition-colors">
                  {label.replace('The ', '')}
                </button>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => navigate('/safe')}
                className="hidden sm:inline-flex hover:text-primary"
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

      {/* Hero: search first. The report beside it is a labelled example, not a wallet finding. */}
      <section id="top" className="landing-hero bg-mesh relative flex flex-col justify-center px-4 pt-10 pb-12 md:pt-16 md:pb-16 lg:min-h-[calc(100vh-73px)] overflow-hidden border-b border-border/60">
        <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-neon-cyan/20 blur-3xl animate-float" aria-hidden="true" />
        <div className="pointer-events-none absolute top-40 right-1/4 w-[28rem] h-[28rem] rounded-full bg-neon-violet/20 blur-3xl animate-float" style={{ animationDelay: '1.5s' }} aria-hidden="true" />
        <div className="relative w-full max-w-6xl mx-auto grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card/70 backdrop-blur px-3 py-1 text-xs font-medium text-primary mb-5">
              <span className="landing-beacon h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
              OFAC list synced daily · Bitcoin · Ethereum · Solana
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] mb-5">
              Screen any{' '}<br />
              crypto wallet{' '}<br />
              <span className="text-aurora">in seconds.</span>
            </h1>
            <p className="text-base md:text-lg text-foreground/65 max-w-xl mb-7 leading-relaxed">
              Sanctions, scams and risky counterparties, checked against real lists with the evidence shown.
            </p>
            <HeroScanner />
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <button type="button" onClick={() => setShowEarlyAccess(true)} className="inline-flex items-center gap-1.5 text-foreground/80 underline underline-offset-4 hover:text-primary">
                Book a compliance demo
              </button>
              <Link to="/methodology" className="text-foreground/55 underline underline-offset-4 hover:text-primary">How we score it</Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <svg viewBox="0 0 400 400" className="hero-orbit pointer-events-none absolute left-1/2 top-1/2 -z-10 w-[135%] max-w-none -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
              <g className="hero-orbit-a">
                <circle cx="200" cy="200" r="170" fill="none" stroke="hsl(var(--primary) / 0.28)" strokeDasharray="2 7" />
                <circle cx="200" cy="30" r="5" fill="hsl(var(--primary))" />
                <circle cx="347" cy="285" r="3.5" fill="hsl(var(--neon-violet))" />
              </g>
              <g className="hero-orbit-b">
                <circle cx="200" cy="200" r="195" fill="none" stroke="hsl(var(--neon-violet) / 0.22)" />
                <circle cx="5" cy="200" r="4" fill="hsl(var(--neon-violet))" />
                <circle cx="338" cy="62" r="3" fill="hsl(var(--primary))" />
              </g>
            </svg>
            <SampleReportCard />
          </div>
        </div>
        <button type="button" onClick={() => scrollToSection('lists')} className="relative mx-auto mt-10 hidden lg:inline-flex flex-col items-center gap-1 text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground hover:text-primary">
          See how it works
          <ChevronDown className="story-cue h-4 w-4" aria-hidden="true" />
        </button>
      </section>

      <LandingStory />

      {/* Quick Start Demo Section */}
      <section id="try" className="bg-mesh scroll-mt-16 px-4 py-16 md:py-20">
        <div className="max-w-4xl mx-auto">
          <p className="mb-6 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-primary">
            <span className="h-px w-8 bg-primary/60" aria-hidden="true" />
            06 · Try it
          </p>
          <QuickStartDemo onTryDemo={handleTryDemo} />
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm">
            <Button onClick={() => setShowEarlyAccess(true)} size="lg" className="bg-aurora border-0 font-semibold text-primary-foreground hover:opacity-90">
              Book a demo for your team
            </Button>
            <Link to="/health" className="inline-flex items-center gap-1.5 text-primary hover:underline">
              Check a wallet's token approvals <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-background text-foreground border-t border-border/60 py-10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-6 md:mb-0">
              <Shield className="w-6 h-6 text-primary animate-pulse-slow" />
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
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors hover-scale">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors hover-scale">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div className="border-t border-border/60 mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2025 Rìan. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <StoryNav />

      {/* Modals */}
      <EarlyAccessModal
        isOpen={showEarlyAccess}
        onClose={() => setShowEarlyAccess(false)}
      />
    </div>
  );
};

export default Landing;
