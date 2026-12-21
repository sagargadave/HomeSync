import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { Card } from '../ui/primitives';
import { CHART_COLORS, formatCurrency, formatMonthLabel } from '../../utils/format';

/**
 * Displays the spending-by-category donut chart and 6-month trend bar chart.
 */
export function ExpenseCharts({ analytics, month, currencySymbol }) {
  const breakdown = analytics?.categoryBreakdown || [];
  const trend = analytics?.monthlyTrend || [];

  const formatAxisAmount = (value) => {
    if (value >= 1000) return `${currencySymbol}${(value / 1000).toFixed(0)}k`;
    return `${currencySymbol}${value}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Category Breakdown Donut */}
      <Card className="p-5">
        <h3 className="text-base font-bold text-slate-900 mb-4">Spending by Category</h3>

        {breakdown.length === 0 ? (
          <p className="text-sm text-slate-500 py-10 text-center">
            No expenses logged for {formatMonthLabel(month)} yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdown}
                    dataKey="amount"
                    nameKey="category"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {breakdown.map((entry, idx) => (
                      <Cell key={entry.category} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => formatCurrency(val, currencySymbol)} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <ul className="space-y-2.5 text-xs">
              {breakdown.map((item, idx) => {
                const color = CHART_COLORS[idx % CHART_COLORS.length];
                const barColor = item.utilization > 100 ? 'bg-red-500' : 'bg-emerald-500';
                const barWidth = `${Math.min(100, item.utilization || 0)}%`;

                return (
                  <li key={item.category} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 font-medium text-slate-700 truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: color }}
                        />
                        {item.category}
                      </span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(item.amount, currencySymbol)}
                      </span>
                    </div>

                    {item.limit > 0 && (
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className={`h-full rounded-full ${barColor}`} style={{ width: barWidth }} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </Card>

      {/* 6-Month Spending Trend */}
      <Card className="p-5">
        <h3 className="text-base font-bold text-slate-900 mb-4">6-Month Trend</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend}>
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
              <Tooltip formatter={(val) => [formatCurrency(val, currencySymbol), 'Spent']} />
              <Bar dataKey="amount" fill="#0ea5e9" radius={[8, 8, 0, 0]} maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
