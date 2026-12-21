import { Sparkles } from 'lucide-react';
import { Badge, Button, Card, Field, inputClass } from '../ui/primitives';

const DIET_OPTIONS = [
  'Vegetarian',
  'Vegan',
  'Eggetarian',
  'Non-Vegetarian',
  'Gluten-Free',
  'Dairy-Free',
];

/**
 * Left-hand panel inside Recipe Studio showing live inventory sent to Gemini
 * along with the dietary, spice, and time preference form.
 */
export function RecipePreferencesPanel({
  context,
  preferences,
  generating,
  onToggleDiet,
  onChange,
  onSubmit,
}) {
  const available = context?.availableIngredients || [];
  const expiringSoon = context?.expiringSoon || [];
  const healthyStock = available.filter((item) => !item.isExpiringSoon);
  const hasIngredients = available.length > 0;
  const canGenerate = hasIngredients && Boolean(context?.geminiConfigured);

  return (
    <Card className="p-5 xl:sticky xl:top-6 space-y-5">
      <div>
        <h3 className="text-sm font-bold text-slate-900">Live Inventory Sent to Gemini</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          {available.length} available ·{' '}
          <span className="text-amber-700 font-medium">{expiringSoon.length} expiring soon</span>
        </p>

        {expiringSoon.length > 0 && (
          <div className="mt-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 mb-1.5">
              Priority (Expiring Soon)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {expiringSoon.map((item) => (
                <Badge key={item._id} tone="amber">
                  {item.name} ({item.daysToExpiry}d)
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="mt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Other Available Stock
          </p>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
            {healthyStock.map((item) => (
              <Badge key={item._id} tone="slate">
                {item.name} ({item.quantity} {item.unit})
              </Badge>
            ))}
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4 border-t border-slate-100 pt-4">
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-1.5">
            Dietary Preferences
          </span>
          <div className="flex flex-wrap gap-1.5">
            {DIET_OPTIONS.map((diet) => {
              const selected = preferences.dietaryPreferences.includes(diet);
              const chipStyle = selected
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300';

              return (
                <button
                  key={diet}
                  type="button"
                  onClick={() => onToggleDiet(diet)}
                  className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${chipStyle}`}
                >
                  {diet}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Spice Level">
            <select
              value={preferences.spiceLevel}
              onChange={(e) => onChange({ ...preferences, spiceLevel: e.target.value })}
              className={inputClass}
            >
              <option value="Mild">Mild</option>
              <option value="Medium">Medium</option>
              <option value="Spicy">Spicy</option>
            </select>
          </Field>

          <Field label="Max Time (mins)">
            <select
              value={preferences.maxCookingTime}
              onChange={(e) =>
                onChange({ ...preferences, maxCookingTime: Number(e.target.value) })
              }
              className={inputClass}
            >
              {[15, 20, 30, 45, 60, 90].map((minutes) => (
                <option key={minutes} value={minutes}>
                  {minutes} mins
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Servings">
            <input
              type="number"
              min="1"
              max="12"
              value={preferences.servings}
              onChange={(e) => onChange({ ...preferences, servings: e.target.value })}
              className={inputClass}
            />
          </Field>

          <Field label="Cuisine Style">
            <input
              value={preferences.cuisinePreference}
              onChange={(e) => onChange({ ...preferences, cuisinePreference: e.target.value })}
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Extra Notes (optional)">
          <input
            value={preferences.extraNotes}
            onChange={(e) => onChange({ ...preferences, extraNotes: e.target.value })}
            placeholder="e.g., kid-friendly, high protein"
            className={inputClass}
          />
        </Field>

        <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 cursor-pointer hover:border-emerald-300 transition-colors">
          <input
            type="checkbox"
            checked={Boolean(preferences.onlyAvailableItems)}
            onChange={(e) =>
              onChange({ ...preferences, onlyAvailableItems: e.target.checked })
            }
            className="mt-0.5 rounded accent-emerald-600"
          />
          <span className="text-xs leading-snug text-slate-700">
            <strong className="block text-slate-900">Only use available items</strong>
            Skip recipes that require extra shopping or missing ingredients.
          </span>
        </label>

        <Button
          type="submit"
          loading={generating}
          disabled={!canGenerate}
          className="w-full"
          size="lg"
        >
          <Sparkles className="w-4 h-4" />
          {generating ? 'Cooking up ideas...' : 'Suggest Personalized Recipes'}
        </Button>

        {!context?.geminiConfigured && (
          <p className="text-xs text-red-700 text-center">
            Configure GEMINI_API_KEY in backend/.env to generate recipes.
          </p>
        )}

        {context?.geminiConfigured && !hasIngredients && (
          <p className="text-xs text-amber-700 text-center">
            Add at least one food item in Smart Inventory to generate recipes.
          </p>
        )}
      </form>
    </Card>
  );
}
