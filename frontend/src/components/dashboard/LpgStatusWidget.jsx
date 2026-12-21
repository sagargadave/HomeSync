import { ArrowRight, Flame } from 'lucide-react';
import { Badge, Button, Card } from '../ui/primitives';
import { formatDate } from '../../utils/format';

/**
 * Compact LPG status card shown on the Overview dashboard.
 */
export function LpgStatusWidget({ lpgForecast, onManage }) {
  let barColor = 'bg-emerald-500';
  if (lpgForecast?.usagePercentage >= 85) barColor = 'bg-red-500';
  else if (lpgForecast?.usagePercentage >= 65) barColor = 'bg-amber-500';

  return (
    <Card className="p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-amber-50 p-2 text-amber-600">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">LPG Cylinder</h3>
              <p className="text-xs text-slate-500">
                {lpgForecast?.activeCylinder?.label || 'No active cylinder'}
              </p>
            </div>
          </div>
          {lpgForecast?.shouldBookNow && <Badge tone="red">Book Now</Badge>}
        </div>

        {lpgForecast?.activeCylinder ? (
          <div className="space-y-4 mt-4">
            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5">
                <span className="text-slate-500">Estimated usage</span>
                <span className="text-slate-900 tabular-nums">{lpgForecast.usagePercentage}%</span>
              </div>
              <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${barColor}`}
                  style={{ width: `${lpgForecast.usagePercentage}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Days Remaining</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5 tabular-nums">
                  ~{lpgForecast.estimatedDaysRemaining}d
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Avg Lifespan</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5 tabular-nums">
                  {lpgForecast.averageLifespanDays}d
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-600 space-y-1">
              <p>
                <span className="text-slate-400">Est. Empty:</span>{' '}
                <span className="font-medium text-slate-800">
                  {formatDate(lpgForecast.estimatedDepletionDate)}
                </span>
              </p>
              <p>
                <span className="text-slate-400">Recommended Booking:</span>{' '}
                <span className="font-semibold text-amber-700">
                  {formatDate(lpgForecast.recommendedBookingDate)}
                </span>
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500 mt-4">
            Log your current LPG cylinder in Reminders & LPG to forecast refill dates automatically.
          </p>
        )}
      </div>

      <Button variant="secondary" size="sm" className="w-full mt-5" onClick={onManage}>
        Manage LPG & Reminders <ArrowRight className="w-3.5 h-3.5" />
      </Button>
    </Card>
  );
}
