import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { PredictAdhocResponse } from '@/types/api';

interface AdhocResultsTableProps {
  results: PredictAdhocResponse | null;
}

export function AdhocResultsTable({ results }: AdhocResultsTableProps) {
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

  return (
    <Card className="bg-dashboard-card border-dashboard-border">
      <CardHeader>
        <CardTitle className="text-foreground">
          Prediction Results ({results.count} items)
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Model: {results.model_version}
        </p>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Product ID</TableHead>
              <TableHead>Store ID</TableHead>
              <TableHead>Probability OOS</TableHead>
              <TableHead>Prediction</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.items.map((item, index) => (
              <TableRow key={index}>
                <TableCell className="font-mono">{item.dt}</TableCell>
                <TableCell className="font-mono">{item.product_id}</TableCell>
                <TableCell className="font-mono">{item.store_id}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 max-w-24">
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-success to-warning h-2 rounded-full transition-all"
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
      </CardContent>
    </Card>
  );
}