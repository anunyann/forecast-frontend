import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Brain, TrendingUp, Target, Users } from 'lucide-react';
import { format } from 'date-fns';

export function ModelMetricsBadge() {
  const { data: modelInfo, isLoading, error } = useQuery({
    queryKey: ['model-info'],
    queryFn: () => apiClient.getModelInfo(),
  });

  if (isLoading) {
    return (
      <Card className="bg-dashboard-card border-dashboard-border">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <Skeleton className="w-12 h-12 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-16" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !modelInfo) {
    return (
      <Card className="bg-dashboard-card border-dashboard-border">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Brain className="w-5 h-5" />
            <span>Model info unavailable</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatMetric = (value: number) => (value * 100).toFixed(1);
  const getMetricColor = (value: number) => {
    if (value >= 0.7) return 'metric-high';
    if (value >= 0.5) return 'metric-medium';
    return 'metric-low';
  };

  return (
    <Card className="bg-dashboard-card border-dashboard-border">
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-primary to-info rounded-lg flex items-center justify-center">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-semibold text-foreground">
                {modelInfo.model_family} Model
              </h3>
              <Badge variant={modelInfo.available ? "default" : "destructive"} className="text-xs">
                {modelInfo.available ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">F1:</span>
                <span className={`font-medium text-${getMetricColor(modelInfo.f1)}`}>
                  {formatMetric(modelInfo.f1)}%
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Target className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Precision:</span>
                <span className={`font-medium text-${getMetricColor(modelInfo.precision)}`}>
                  {formatMetric(modelInfo.precision)}%
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Recall:</span>
                <span className={`font-medium text-${getMetricColor(modelInfo.recall)}`}>
                  {formatMetric(modelInfo.recall)}%
                </span>
              </div>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Trained {format(new Date(modelInfo.trained_at), 'MMM d, yyyy')} • 
              {modelInfo.n_train.toLocaleString()} train / {modelInfo.n_test.toLocaleString()} test samples
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}