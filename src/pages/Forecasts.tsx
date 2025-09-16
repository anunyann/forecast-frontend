import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { ModelMetricsBadge } from '@/components/ModelMetricsBadge';
import { ForecastControls } from '@/components/ForecastControls';
import { PredictionsTable } from '@/components/PredictionsTable';
import { Navigation } from '@/components/Navigation';
import type { PredictRequest } from '@/types/api';

export default function Forecasts() {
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
      <Navigation />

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