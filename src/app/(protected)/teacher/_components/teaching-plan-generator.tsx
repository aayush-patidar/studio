'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { generateTeachingPlanAction } from '@/lib/actions';
import { Loader2, Printer } from 'lucide-react';

interface TeachingPlanGeneratorProps {
  studentName: string;
  dyslexiaRiskReport: string;
  learningProgress: string;
}

export function TeachingPlanGenerator({ studentName, dyslexiaRiskReport, learningProgress }: TeachingPlanGeneratorProps) {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<string | null>(null);

  const handleGeneratePlan = async () => {
    setLoading(true);
    setPlan(null);
    try {
      const result = await generateTeachingPlanAction(studentName, dyslexiaRiskReport, learningProgress);
      setPlan(result);
    } catch (error) {
      setPlan("Failed to generate a plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if(printWindow) {
        printWindow.document.write('<html><head><title>Teaching Plan</title>');
        printWindow.document.write('<style>body { font-family: sans-serif; } pre { white-space: pre-wrap; word-wrap: break-word; }</style>');
        printWindow.document.write('</head><body>');
        printWindow.document.write(`<h1>Teaching Plan for ${studentName}</h1>`);
        printWindow.document.write(`<pre>${plan}</pre>`);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
    }
  };

  return (
    <div className="space-y-4">
      <Button onClick={handleGeneratePlan} disabled={loading} className="w-full">
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Generate Daily Checklist
      </Button>
      {plan && (
        <div className="p-4 border rounded-lg bg-secondary/50 relative">
          <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={handlePrint}>
            <Printer className="h-4 w-4" />
          </Button>
          <pre className="whitespace-pre-wrap font-body text-sm">{plan}</pre>
        </div>
      )}
    </div>
  );
}
