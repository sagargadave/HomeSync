import { ArrowRight } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Button, Card } from '../ui/primitives';
import { formatCurrency } from '../../utils/format';

/**
 * 6-month spending bar chart widget shown on the Overview dashboard.
 */
export function SpendingTrendCard({ monthlyTrend, budgetUtilization, currencySymbol, onOpenExpenses }) {
  const formatAxisAmount = (value) => {
    if (value >= 1000) return `${currencySymbol}${(value / 1000).toFixed(0)}k`;
    return `${currencySymbol}${value}`;
  };

  return (
    <Card className="xl:col-span-2 p-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">6-Month Spending Trend</h3>
          <p className="text-xs text-slate-500">
            Current month budget utilization: {budgetUtilization}%
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onOpenExpenses}>
          Details <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyTrend || []} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatAxisAmount}
            />
            <Tooltip
              cursor={{ fill: '#f1f5f9' }}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #e2e8f0',
                boxShadow: '0 8px 20px rgba(15,23,42,0.08)',
              }}
              formatter={(value) => [formatCurrency(value, currencySymbol), 'Spent']}
            />
            <Bar dataKey="amount" fill="#059669" radius={[8, 8, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
