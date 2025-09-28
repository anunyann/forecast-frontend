import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { TrendingUp, Database, ChevronDown, ChevronRight, Info } from 'lucide-react';
import type { PredictAdhocResponse } from '@/types/api';

interface AdhocResultsTableProps {
  results: PredictAdhocResponse | null;
}

export function AdhocResultsTable({ results }: AdhocResultsTableProps) {
  const [featuresOpen, setFeaturesOpen] = useState(false);
  
  if (!results) {
    return (
      <Card className="bg-dashboard-card border-dashboard-border">
        <CardContent className="p-8 text-center text-muted-foreground">
          No rows predicted. Add at least one row and try again.
        </CardContent>
      </Card>
    );
  }

  const formatPercent = (value: number) => (value * 100).toFixed(1);

  const getProbaColor = (proba: number) => {
    if (proba >= 0.8) return 'bg-metric-high';
    if (proba >= 0.5) return 'bg-metric-medium';
    return 'bg-metric-low';
  };

  return (
    <Card className="bg-dashboard-card border-dashboard-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <TrendingUp className="w-5 h-5" />
          Prediction Results ({results.count} items)
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Model: {results.model_version}
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-dashboard-border">
                <TableHead>Date</TableHead>
                <TableHead>Product ID</TableHead>
                <TableHead>Store ID</TableHead>
                <TableHead>Probability OOS</TableHead>
                <TableHead>Prediction</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.items.map((item, index) => (
                <TableRow key={index} className="border-dashboard-border">
                  <TableCell className="font-mono">{item.dt}</TableCell>
                  <TableCell className="font-mono">{item.product_id}</TableCell>
                  <TableCell className="font-mono">{item.store_id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 max-w-24">
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all ${getProbaColor(item.proba_oos)}`}
                            style={{ width: `${item.proba_oos * 100}%` }}
                            aria-label={`${formatPercent(item.proba_oos)}% probability`}
                          />
                        </div>
                      </div>
                      <span className="text-sm font-medium text-foreground min-w-12">
                        {formatPercent(item.proba_oos)}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={item.pred_oos === 1 ? "destructive" : "secondary"}
                    >
                      {item.pred_oos === 1 ? "OOS" : "OK"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Features Used Info */}
        {results.features_used && results.features_used.length > 0 && (
          <div className="mt-4">
            <Collapsible open={featuresOpen} onOpenChange={setFeaturesOpen}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="w-full justify-between">
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    View Weather Features Used
                  </div>
                  {featuresOpen ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-3 pt-3">
                <div className="text-sm text-muted-foreground">
                  Auto-filled weather data from the last 3 days:
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-dashboard-border">
                        <TableHead>Date</TableHead>
                        <TableHead>Product ID</TableHead>
                        <TableHead>Store ID</TableHead>
                        <TableHead>Precipitation</TableHead>
                        <TableHead>Temperature</TableHead>
                        <TableHead>Humidity</TableHead>
                        <TableHead>Wind Level</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {results.features_used.map((feature, index) => (
                        <TableRow key={`${feature.dt}-${feature.product_id}-${index}`} className="border-dashboard-border">
                          <TableCell className="font-mono text-sm">{feature.dt}</TableCell>
                          <TableCell className="font-mono">{feature.product_id}</TableCell>
                          <TableCell className="font-mono">{feature.store_id}</TableCell>
                          <TableCell>{feature.precpt?.toFixed(2) || 'N/A'}</TableCell>
                          <TableCell>{feature.avg_temperature?.toFixed(1) || 'N/A'}°</TableCell>
                          <TableCell>{feature.avg_humidity?.toFixed(1) || 'N/A'}%</TableCell>
                          <TableCell>{feature.avg_wind_level?.toFixed(1) || 'N/A'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        )}
      </CardContent>
    </Card>
  );
}