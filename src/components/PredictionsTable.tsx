import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Database, TrendingUp, HelpCircle } from 'lucide-react';
import type { PredictRequest, PredictResponse, PredictItem } from '@/types/api';

interface PredictionsTableProps {
  filters: PredictRequest;
  onFiltersChange: (filters: PredictRequest) => void;
}

export function PredictionsTable({ filters, onFiltersChange }: PredictionsTableProps) {
  const [queryKey, setQueryKey] = useState(['predictions', filters]);

  const { data, isLoading, error } = useQuery<PredictResponse>({
    queryKey,
    queryFn: () => apiClient.predict(filters),
    enabled: !!filters.store_id,
  });

  const handleSort = (sortBy: PredictRequest['sort_by']) => {
    const newSortDir: 'asc' | 'desc' = filters.sort_by === sortBy && filters.sort_dir === 'desc' ? 'asc' : 'desc';
    const newFilters = { ...filters, sort_by: sortBy, sort_dir: newSortDir, page: 1 };
    onFiltersChange(newFilters);
    setQueryKey(['predictions', newFilters]);
  };

  const handlePageChange = (page: number) => {
    const newFilters = { ...filters, page };
    onFiltersChange(newFilters);
    setQueryKey(['predictions', newFilters]);
  };

  const handlePageSizeChange = (pageSize: string) => {
    const newFilters = { ...filters, page_size: parseInt(pageSize), page: 1 };
    onFiltersChange(newFilters);
    setQueryKey(['predictions', newFilters]);
  };

  const formatProba = (proba: number) => (proba * 100).toFixed(1);

  const getProbaColor = (proba: number) => {
    if (proba >= 0.8) return 'bg-metric-high';
    if (proba >= 0.5) return 'bg-metric-medium';
    return 'bg-metric-low';
  };

  const SortButton = ({ column, children }: { column: PredictRequest['sort_by']; children: React.ReactNode }) => (
    <Button
      variant="ghost"
      className="h-auto p-0 font-semibold hover:bg-transparent"
      onClick={() => handleSort(column)}
    >
      <div className="flex items-center gap-1">
        {children}
        {filters.sort_by === column && (
          filters.sort_dir === 'desc' ? 
          <ChevronDown className="w-4 h-4" /> : 
          <ChevronUp className="w-4 h-4" />
        )}
      </div>
    </Button>
  );

  const LoadingSkeleton = () => (
    <TableRow>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableCell key={i}>
          <Skeleton className="h-4 w-full" />
        </TableCell>
      ))}
    </TableRow>
  );

  const EmptyState = () => (
    <TableRow>
      <TableCell colSpan={5} className="text-center py-12">
        <div className="flex flex-col items-center gap-3">
          <Database className="w-12 h-12 text-muted-foreground/50" />
          <div>
            <h3 className="font-medium text-foreground">No predictions found</h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your filters or date range.
            </p>
          </div>
        </div>
      </TableCell>
    </TableRow>
  );

  const totalPages = data ? Math.ceil(data.total / data.page_size) : 0;
  const currentPage = data?.page || 1;

  return (
    <Card className="bg-dashboard-card border-dashboard-border">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="w-5 h-5" />
            Predictions
            {data && (
              <Badge variant="secondary" className="ml-2">
                {data.total.toLocaleString()} results
              </Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page:</span>
            <Select
              value={filters.page_size?.toString() || '20'}
              onValueChange={handlePageSizeChange}
            >
              <SelectTrigger className="w-20 bg-background border-dashboard-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-dashboard-border">
                <TableHead className="w-32">
                  <SortButton column="dt">Date</SortButton>
                </TableHead>
                <TableHead>
                  <SortButton column="product_id">Product ID</SortButton>
                </TableHead>
                <TableHead>Store ID</TableHead>
                <TableHead className="w-40">
                  <SortButton column="proba_oos">Probability</SortButton>
                </TableHead>
                <TableHead className="w-32">
                  <div className="flex items-center gap-1">
                    <SortButton column="pred_oos">Prediction</SortButton>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="w-4 h-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Yes = Out of Stock predicted, No = In Stock predicted.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && Array.from({ length: 5 }).map((_, i) => <LoadingSkeleton key={i} />)}
              
              {error && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-destructive">
                    Failed to load predictions. Please try again.
                  </TableCell>
                </TableRow>
              )}

              {data && data.items.length === 0 && <EmptyState />}

              {data?.items.map((item: PredictItem, index) => (
                <TableRow key={`${item.dt}-${item.product_id}-${index}`} className="border-dashboard-border">
                  <TableCell className="font-mono text-sm">{item.dt}</TableCell>
                  <TableCell className="font-mono">{item.product_id}</TableCell>
                  <TableCell className="font-mono">{item.store_id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${getProbaColor(item.proba_oos)}`}
                          style={{ width: `${item.proba_oos * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium w-12 text-right">
                        {formatProba(item.proba_oos)}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={item.pred_oos === 1 ? "destructive" : "default"}
                      className="text-xs"
                    >
                      {item.pred_oos === 1 ? 'Yes' : 'No'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {data && totalPages > 1 && (
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-dashboard-border">
            <div className="text-sm text-muted-foreground">
              Showing {((currentPage - 1) * data.page_size) + 1} to{' '}
              {Math.min(currentPage * data.page_size, data.total)} of{' '}
              {data.total.toLocaleString()} results
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                className="border-dashboard-border"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </Button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = i + Math.max(1, currentPage - 2);
                  if (page > totalPages) return null;
                  
                  return (
                    <Button
                      key={page}
                      variant={page === currentPage ? "default" : "outline"}
                      size="sm"
                      onClick={() => handlePageChange(page)}
                      className={page === currentPage ? 
                        "bg-primary text-primary-foreground" : 
                        "border-dashboard-border"
                      }
                    >
                      {page}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="border-dashboard-border"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}