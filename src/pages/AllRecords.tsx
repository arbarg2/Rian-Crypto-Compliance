
import { AppHeader } from '@/components/layout/AppHeader';
import { PageHeading } from '@/components/layout/PageHeading';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Database } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { InvestigationRecordsTable } from '@/components/InvestigationRecordsTable';
import { RecordChartsPanel } from '@/components/charts/RecordChartsPanel';

const AllRecords = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen app-backdrop">
      <AppHeader />
      <PageHeading icon={Database} eyebrow="History" title="All records" description="Complete investigation history" />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Charts Panel */}
        <h2 className="text-lg font-semibold mb-4 text-foreground">
          Investigation analytics
        </h2>
        <RecordChartsPanel />

        {/* Investigation Records Table */}
        <h2 className="text-lg font-semibold mt-10 mb-4 text-foreground">
          Investigation records
        </h2>
        <InvestigationRecordsTable />
      </div>
    </div>
  );

};

export default AllRecords;
