
import { AppHeader } from '@/components/layout/AppHeader';
import { PageHeading } from '@/components/layout/PageHeading';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowLeft, Network } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabaseLookupRecords } from '@/services/supabaseLookupRecords';
import { TransactionGraph } from '@/components/TransactionGraph';
import { TraceHopGraph } from '@/components/agent/TraceHopGraph';
import { useAgentTrace } from '@/hooks/useAgentTrace';

const WalletTransactionFlow = () => {
  const { recordId } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [walletData, setWalletData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Wait for the auth session to hydrate before deciding to redirect,
    // otherwise a direct page load bounces to /auth.
    if (authLoading) return;

    if (!user || !recordId) {
      navigate('/auth');
      return;
    }


    const loadWalletData = async () => {
      try {
        setIsLoading(true);
        const result = await supabaseLookupRecords.getLookupRecordById(recordId, user.id);
        
        if (result.success && result.record) {
          setWalletData(result.record);
        } else {
          setError('Wallet record not found');
        }
      } catch (err) {
        console.error('Failed to load wallet data:', err);
        setError('Failed to load wallet data');
      } finally {
        setIsLoading(false);
      }
    };

    loadWalletData();
  }, [recordId, user, authLoading, navigate]);

  const traceQuery = useAgentTrace(walletData?.wallet_address || walletData?.address);

  const handleBack = () => {
    navigate(`/record/${recordId}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen app-backdrop flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !walletData) {
    return (
      <div className="min-h-screen app-backdrop flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2">
            Error Loading Wallet
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mb-4">
            {error || 'Wallet data not found'}
          </p>
          <Button onClick={handleBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen app-backdrop">
      <AppHeader
        leading={
          <Button variant="ghost" size="icon" onClick={handleBack} aria-label="Back to the record">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        }
      />
      <PageHeading icon={Network} eyebrow="Forensics" title="Transaction flow analysis" description={<>Record ID: <span className="font-mono">{recordId}</span> · Interactive network visualization</>} />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <TransactionGraph 
          address={walletData.wallet_address || walletData.address} 
          wallet={walletData}
          tracedNodes={traceQuery.data?.nodes}
        />
        <TraceHopGraph
          trace={traceQuery.data?.trace ?? null}
          nodes={traceQuery.data?.nodes ?? []}
          loading={traceQuery.isLoading}
          recordPath={`/record/${recordId}`}
        />
      </div>
    </div>
  );
};

export default WalletTransactionFlow;
