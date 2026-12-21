import { Flame, Plus, Trash2 } from 'lucide-react';
import { Badge, Button, Card } from '../ui/primitives';
import { formatCurrency, formatDate } from '../../utils/format';

/**
 * Displays active LPG cylinder consumption progress, predicted depletion
 * & booking dates, and refill history.
 */
export function LpgTrackerCard({
  forecast,
  history,
  currencySymbol,
  onLogRefill,
  onDeleteRecord,
}) {
  let barColor = 'bg-emerald-500';
  if (forecast?.usagePercentage >= 85) barColor = 'bg-red-500';
  else if (forecast?.usagePercentage >= 65) barColor = 'bg-amber-500';

  return (
    <Card className="p-5 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">LPG Cylinder Tracker</h3>
            <p className="text-xs text-slate-500">Predicts refill & booking dates</p>
          </div>
        </div>
        <Button size="sm" variant="soft" onClick={onLogRefill}>
          <Plus className="w-3.5 h-3.5" /> New Refill
        </Button>
      </div>

      {forecast?.activeCylinder ? (
        <div className="rounded-xl bg-slate-50 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-slate-900 truncate">
              {forecast.activeCylinder.label}
            </p>
            {forecast.shouldBookNow ? (
              <Badge tone="red">Book Soon!</Badge>
            ) : (
              <Badge tone="emerald">Active</Badge>
            )}
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-500">
                Used {forecast.daysUsed} of ~{forecast.averageLifespanDays} days
              </span>
              <span className="font-semibold text-slate-800">{forecast.usagePercentage}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full ${barColor}`}
                style={{ width: `${forecast.usagePercentage}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-1">
            <div>
              <span className="text-slate-400 block">Est. Empty</span>
              <span className="font-semibold text-slate-800">
                {formatDate(forecast.estimatedDepletionDate)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Book By</span>
              <span className="font-semibold text-amber-700">
                {formatDate(forecast.recommendedBookingDate)}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            {forecast.historyCount > 0
              ? `Forecast calculated from ${forecast.historyCount} past cylinder(s).`
              : 'Using 42-day household default until a completed cycle is logged.'}
          </p>
        </div>
      ) : (
        <p className="text-sm text-slate-500">
          No cylinder logged yet. Add your active cylinder to estimate booking reminders
          automatically.
        </p>
      )}

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Refill History
        </p>
        {history.length === 0 ? (
          <p className="text-xs text-slate-400">No history yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-xs">
            {history.map((cylinder) => {
              const daysLasted =
                cylinder.emptyDate && cylinder.installedDate
                  ? Math.round(
                      (new Date(cylinder.emptyDate) - new Date(cylinder.installedDate)) / 86400000
                    )
                  : null;

              const badgeLabel = cylinder.status === 'active' ? 'Active' : `${daysLasted ?? '—'}d`;
              const badgeTone = cylinder.status === 'active' ? 'emerald' : 'slate';

              return (
                <li key={cylinder._id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 truncate">{cylinder.label}</p>
                    <p className="text-slate-500">
                      {formatDate(cylinder.installedDate)}
                      {cylinder.cost > 0 && ` · ${formatCurrency(cylinder.cost, currencySymbol)}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge tone={badgeTone}>{badgeLabel}</Badge>
                    <button
                      onClick={() => onDeleteRecord(cylinder)}
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      title="Delete LPG record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Card>
  );
}
