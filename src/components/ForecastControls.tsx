import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CalendarIcon, Filter, RotateCcw, HelpCircle } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import type { PredictRequest } from '@/types/api';

interface ForecastControlsProps {
  onFilterChange: (filters: PredictRequest) => void;
  isLoading?: boolean;
}

export function ForecastControls({ onFilterChange, isLoading }: ForecastControlsProps) {
  const [storeId, setStoreId] = useState('0');
  const [dateFrom, setDateFrom] = useState<Date>();
  const [dateTo, setDateTo] = useState<Date>();
  const [threshold, setThreshold] = useState([0.5]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const filters: PredictRequest = {
      store_id: storeId,
      threshold: threshold[0],
      page: 1,
      page_size: 20,
      sort_by: 'proba_oos',
      sort_dir: 'desc',
    };

    if (dateFrom) {
      filters.date_from = format(dateFrom, 'yyyy-MM-dd');
    }
    if (dateTo) {
      filters.date_to = format(dateTo, 'yyyy-MM-dd');
    }

    onFilterChange(filters);
  };

  const handleReset = () => {
    setStoreId('0');
    setDateFrom(undefined);
    setDateTo(undefined);
    setThreshold([0.5]);
    
    onFilterChange({
      store_id: '0',
      threshold: 0.5,
      page: 1,
      page_size: 20,
      sort_by: 'proba_oos',
      sort_dir: 'desc',
    });
  };

  return (
    <Card className="bg-dashboard-card border-dashboard-border">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Filter className="w-5 h-5" />
          Prediction Filters
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="store-id">Store ID</Label>
              <Input
                id="store-id"
                type="text"
                value={storeId}
                onChange={(e) => setStoreId(e.target.value)}
                placeholder="Enter store ID"
                className="bg-background border-dashboard-border"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Date From</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal bg-background border-dashboard-border",
                      !dateFrom && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFrom ? format(dateFrom, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dateFrom}
                    onSelect={setDateFrom}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Date To</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal bg-background border-dashboard-border",
                      !dateTo && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateTo ? format(dateTo, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dateTo}
                    onSelect={setDateTo}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Label>Threshold</Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Adjust the probability cutoff for Out of Stock classification.</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <span className="text-sm font-medium text-foreground">
                {threshold[0].toFixed(2)}
              </span>
            </div>
            <Slider
              value={threshold}
              onValueChange={setThreshold}
              max={1}
              min={0}
              step={0.01}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0.0</span>
              <span>1.0</span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button 
              type="submit" 
              className="flex-1 bg-gradient-to-r from-primary to-info hover:from-primary/90 hover:to-info/90"
              disabled={isLoading}
            >
              <Filter className="w-4 h-4 mr-2" />
              Apply Filters
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleReset}
              className="border-dashboard-border"
              disabled={isLoading}
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}