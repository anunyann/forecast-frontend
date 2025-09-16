import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Trash2, Plus, Calendar as CalendarIcon, ChevronDown, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import type { AdhocRow } from '@/types/api';

interface AdhocRowFormProps {
  rows: AdhocRow[];
  onRowsChange: (rows: AdhocRow[]) => void;
}

export function AdhocRowForm({ rows, onRowsChange }: AdhocRowFormProps) {
  const [advancedOpen, setAdvancedOpen] = useState<Record<number, boolean>>({});

  const addRow = () => {
    onRowsChange([
      ...rows,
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
      },
    ]);
  };

  const removeRow = (index: number) => {
    onRowsChange(rows.filter((_, i) => i !== index));
  };

  const updateRow = (index: number, field: keyof AdhocRow, value: any) => {
    const newRows = [...rows];
    newRows[index] = { ...newRows[index], [field]: value };
    onRowsChange(newRows);
  };

  const clearAll = () => {
    onRowsChange([{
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
    }]);
  };

  const toggleAdvanced = (index: number) => {
    setAdvancedOpen(prev => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <Card className="bg-dashboard-card border-dashboard-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-foreground">Input Rows</CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => {
            for (let i = 0; i < 5; i++) {
              addRow();
            }
          }}>
            <Plus className="w-4 h-4 mr-1" />
            Add 5 Rows
          </Button>
          <Button variant="outline" size="sm" onClick={clearAll}>
            Clear All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {rows.map((row, index) => (
          <div key={index} className="border border-dashboard-border rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-foreground">Row {index + 1}</h4>
              {rows.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeRow(index)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>

            {/* Required Fields */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`dt-${index}`} className="text-foreground">
                  Date <span className="text-destructive">*</span>
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !row.dt && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {row.dt ? format(new Date(row.dt), "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={row.dt ? new Date(row.dt) : undefined}
                      onSelect={(date) => updateRow(index, 'dt', date ? format(date, 'yyyy-MM-dd') : '')}
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor={`product_id-${index}`} className="text-foreground">
                  Product ID <span className="text-destructive">*</span>
                </Label>
                <Input
                  id={`product_id-${index}`}
                  value={row.product_id}
                  onChange={(e) => updateRow(index, 'product_id', e.target.value)}
                  placeholder="Enter product ID"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`store_id-${index}`} className="text-foreground">
                  Store ID <span className="text-destructive">*</span>
                </Label>
                <Input
                  id={`store_id-${index}`}
                  value={row.store_id}
                  onChange={(e) => updateRow(index, 'store_id', e.target.value)}
                  placeholder="Enter store ID"
                />
              </div>
            </div>

            {/* Basic Optional Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`discount-${index}`} className="text-foreground">Discount</Label>
                <Input
                  id={`discount-${index}`}
                  type="number"
                  step="0.01"
                  min="0"
                  max="1"
                  value={row.discount || ''}
                  onChange={(e) => updateRow(index, 'discount', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`precpt-${index}`} className="text-foreground">Precipitation</Label>
                <Input
                  id={`precpt-${index}`}
                  type="number"
                  step="0.01"
                  value={row.precpt || ''}
                  onChange={(e) => updateRow(index, 'precpt', parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`avg_temperature-${index}`} className="text-foreground">Avg Temperature</Label>
                <Input
                  id={`avg_temperature-${index}`}
                  type="number"
                  step="0.1"
                  value={row.avg_temperature || ''}
                  onChange={(e) => updateRow(index, 'avg_temperature', parseFloat(e.target.value) || 0)}
                  placeholder="0.0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`avg_humidity-${index}`} className="text-foreground">Avg Humidity</Label>
                <Input
                  id={`avg_humidity-${index}`}
                  type="number"
                  step="0.1"
                  value={row.avg_humidity || ''}
                  onChange={(e) => updateRow(index, 'avg_humidity', parseFloat(e.target.value) || 0)}
                  placeholder="0.0"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`avg_wind_level-${index}`} className="text-foreground">Avg Wind Level</Label>
                <Input
                  id={`avg_wind_level-${index}`}
                  type="number"
                  step="0.1"
                  value={row.avg_wind_level || ''}
                  onChange={(e) => updateRow(index, 'avg_wind_level', parseFloat(e.target.value) || 0)}
                  placeholder="0.0"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={`is_holiday-${index}`}
                    checked={row.is_holiday === 1}
                    onCheckedChange={(checked) => updateRow(index, 'is_holiday', checked ? 1 : 0)}
                  />
                  <Label htmlFor={`is_holiday-${index}`} className="text-foreground">Is Holiday</Label>
                </div>
              </div>
            </div>

            {/* Advanced Fields */}
            <Collapsible open={advancedOpen[index]} onOpenChange={() => toggleAdvanced(index)}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="w-full justify-between">
                  Advanced Fields
                  {advancedOpen[index] ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-4 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor={`sale_amount-${index}`} className="text-foreground">Sale Amount</Label>
                    <Input
                      id={`sale_amount-${index}`}
                      type="number"
                      step="0.01"
                      value={row.sale_amount || ''}
                      onChange={(e) => updateRow(index, 'sale_amount', parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`total_hours_empty_stock-${index}`} className="text-foreground">Total Hours Empty Stock</Label>
                    <Input
                      id={`total_hours_empty_stock-${index}`}
                      type="number"
                      min="0"
                      value={row.total_hours_empty_stock || ''}
                      onChange={(e) => updateRow(index, 'total_hours_empty_stock', parseInt(e.target.value) || 0)}
                      placeholder="0"
                    />
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        ))}

        <Button onClick={addRow} variant="outline" className="w-full">
          <Plus className="w-4 h-4 mr-2" />
          Add Row
        </Button>
      </CardContent>
    </Card>
  );
}