import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { CalendarIcon, Loader2, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import type { DailyFactsRequest } from '@/types/api';

interface TodaysDataModalProps {
  onSuccess?: (date: string) => void;
}

export function TodaysDataModal({ onSuccess }: TodaysDataModalProps) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date>(new Date());
  const [productId, setProductId] = useState('');
  const [storeId, setStoreId] = useState('0');
  const [saleAmount, setSaleAmount] = useState('');
  const [discount, setDiscount] = useState('');
  const [totalHoursEmptyStock, setTotalHoursEmptyStock] = useState('');
  const [isHoliday, setIsHoliday] = useState(false);

  const mutation = useMutation({
    mutationFn: (request: DailyFactsRequest) => apiClient.addDailyFacts(request),
    onSuccess: () => {
      toast({
        title: "Data stored successfully",
        description: "Today's data has been added to improve tomorrow's predictions.",
      });
      setOpen(false);
      resetForm();
      
      // Set adhoc form date to tomorrow
      const tomorrow = new Date(date);
      tomorrow.setDate(tomorrow.getDate() + 1);
      onSuccess?.(format(tomorrow, 'yyyy-MM-dd'));
    },
    onError: (error: any) => {
      toast({
        title: "Failed to store data",
        description: error.message || "An error occurred while storing the data.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setDate(new Date());
    setProductId('');
    setStoreId('0');
    setSaleAmount('');
    setDiscount('');
    setTotalHoursEmptyStock('');
    setIsHoliday(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!productId || !storeId || !saleAmount) {
      toast({
        title: "Validation error",
        description: "Product ID, Store ID, and Sale Amount are required.",
        variant: "destructive",
      });
      return;
    }

    const request: DailyFactsRequest = {
      dt: format(date, 'yyyy-MM-dd'),
      product_id: productId,
      store_id: storeId,
      sale_amount: parseFloat(saleAmount),
    };

    if (discount) request.discount = parseFloat(discount);
    if (totalHoursEmptyStock) request.total_hours_empty_stock = parseInt(totalHoursEmptyStock);
    if (isHoliday) request.is_holiday = 1;

    mutation.mutate(request);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="lg" className="min-w-48">
          <Plus className="w-5 h-5 mr-2" />
          Add Today's Data
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Today's Sales Data</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label className="text-foreground">
              Date <span className="text-destructive">*</span>
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(date) => setDate(date || new Date())}
                  disabled={(date) => date > today}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground">
                Product ID <span className="text-destructive">*</span>
              </Label>
              <Input
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                placeholder="Enter product ID"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">
                Store ID <span className="text-destructive">*</span>
              </Label>
              <Input
                value={storeId}
                onChange={(e) => setStoreId(e.target.value)}
                placeholder="Enter store ID"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">
              Sale Amount <span className="text-destructive">*</span>
            </Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={saleAmount}
              onChange={(e) => setSaleAmount(e.target.value)}
              placeholder="0.00"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground">Discount</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Hours Empty Stock</Label>
              <Input
                type="number"
                min="0"
                value={totalHoursEmptyStock}
                onChange={(e) => setTotalHoursEmptyStock(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="holiday"
              checked={isHoliday}
              onCheckedChange={(checked) => setIsHoliday(checked === true)}
            />
            <Label htmlFor="holiday" className="text-foreground">Is Holiday</Label>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="flex-1"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Storing...
                </>
              ) : (
                'Store Data'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}