import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ModelMetricsBadge } from '@/components/ModelMetricsBadge';
import { AdhocRowForm } from '@/components/AdhocRowForm';
import { AdhocResultsTable } from '@/components/AdhocResultsTable';
import { TodaysDataModal } from '@/components/TodaysDataModal';
import { Navigation } from '@/components/Navigation';
import { Loader2, Zap } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import type { AdhocRow, PredictAdhocRequest, PredictAdhocResponse } from '@/types/api';

export default function AdhocPrediction() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [threshold, setThreshold] = useState(0.5);
  const [thresholdInput, setThresholdInput] = useState('0.5');
  const [rows, setRows] = useState<AdhocRow[]>([
    {
      dt: '',
      product_id: '',
      store_id: '0',
      discount: 0,
      precpt: 0,
      avg_temperature: 0,
      avg_humidity: 0,
      avg_wind_level: 0,
      is_holiday: 0,
      sale_amount: 0,
      total_hours_empty_stock: 0,
    }
  ]);
  const [results, setResults] = useState<PredictAdhocResponse | null>(null);

  useEffect(() => {
    apiClient.setNavigate(navigate);
  }, [navigate]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleThresholdSliderChange = (value: number[]) => {
    const newValue = value[0];
    setThreshold(newValue);
    setThresholdInput(newValue.toFixed(2));
  };

  const handleThresholdInputChange = (value: string) => {
    setThresholdInput(value);
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 0 && numValue <= 1) {
      setThreshold(numValue);
    }
  };

  const updateRowDate = (date: string) => {
    if (rows.length > 0) {
      const newRows = [...rows];
      newRows[0] = { ...newRows[0], dt: date };
      setRows(newRows);
    }
  };

  const predictMutation = useMutation({
    mutationFn: (request: PredictAdhocRequest) => apiClient.predictAdhoc(request),
    onSuccess: (data) => {
      setResults(data);
      toast({
        title: "Prediction completed",
        description: `Generated ${data.count} predictions successfully.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Prediction failed",
        description: error.message || "An error occurred during prediction.",
        variant: "destructive",
      });
    },
  });

  const handlePredict = () => {
    // Validate required fields
    const validRows = rows.filter(row => row.dt && row.product_id && row.store_id);
    
    if (validRows.length === 0) {
      toast({
        title: "Validation error",
        description: "Please fill in at least one complete row (date, product ID, and store ID are required).",
        variant: "destructive",
      });
      return;
    }

    predictMutation.mutate({
      rows: validRows,
      threshold,
    });
  };

  const isValidForPrediction = rows.some(row => row.dt && row.product_id && row.store_id);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-dashboard-bg">
      <Navigation />

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Model Info */}
        <ModelMetricsBadge />

        {/* Threshold Control */}
        <Card className="bg-dashboard-card border-dashboard-border">
          <CardHeader>
            <CardTitle className="text-foreground">Assumptions & Controls</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-foreground">Prediction Threshold</Label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Slider
                      value={[threshold]}
                      onValueChange={handleThresholdSliderChange}
                      max={1}
                      min={0}
                      step={0.01}
                      className="w-full"
                    />
                  </div>
                  <div className="w-20">
                    <Input
                      type="number"
                      value={thresholdInput}
                      onChange={(e) => handleThresholdInputChange(e.target.value)}
                      min="0"
                      max="1"
                      step="0.01"
                      className="text-center"
                    />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Items with probability above {(threshold * 100).toFixed(0)}% will be predicted as "Out of Stock"
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Input Rows Form */}
        <AdhocRowForm rows={rows} onRowsChange={setRows} />

        {/* Action Buttons */}
        <div className="flex justify-center gap-4">
          <Button
            onClick={handlePredict}
            disabled={!isValidForPrediction || predictMutation.isPending}
            size="lg"
            className="min-w-48"
          >
            {predictMutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Predicting...
              </>
            ) : (
              <>
                <Zap className="w-5 h-5 mr-2" />
                Predict
              </>
            )}
          </Button>
          
          <TodaysDataModal onSuccess={updateRowDate} />
        </div>

        {/* Results */}
        <AdhocResultsTable results={results} />
      </main>
    </div>
  );
}