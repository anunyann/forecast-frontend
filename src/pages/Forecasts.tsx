import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { ModelMetricsBadge } from '@/components/ModelMetricsBadge';
import { ForecastControls } from '@/components/ForecastControls';
import { PredictionsTable } from '@/components/PredictionsTable';
import { LogOut, TrendingUp } from 'lucide-react';
import type { PredictRequest } from '@/types/api';

export default function Forecasts() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [filters, setFilters] = useState<PredictRequest>({
    store_id: '0',
    threshold: 0.5,
    page: 1,
    page_size: 20,
    sort_by: 'proba_oos',
    sort_dir: 'desc',
  });

  useEffect(() => {
    apiClient.setNavigate(navigate);
  }, [navigate]);

  const handleFilterChange = (newFilters: PredictRequest) => {
    setFilters(newFilters);
  };

  return (
    <div className="min-h-screen bg-dashboard-bg">
      {/* Header */}
      <header className="border-b border-dashboard-border bg-dashboard-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-info rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-foreground">Forecasting Dashboard</h1>
            </div>
            <Button
              variant="outline"
              onClick={logout}
              className="border-dashboard-border hover:bg-destructive hover:text-destructive-foreground"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Model Info */}
        <ModelMetricsBadge />

        {/* Filters */}
        <ForecastControls onFilterChange={handleFilterChange} />

        {/* Results Table */}
        <PredictionsTable 
          filters={filters} 
          onFiltersChange={handleFilterChange}
        />
      </main>
    </div>
  );
}