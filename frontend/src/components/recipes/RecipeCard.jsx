import {
  Clock,
  Flame,
  Users,
  Bookmark,
  BookmarkCheck,
  Trash2,
  Leaf,
  Repeat2,
} from 'lucide-react';
import { Badge, Button, Card } from '../ui/primitives';

/**
 * Displays a single recommended or saved recipe with expiring ingredient
 * highlights, missing-item substitutes, instructions, and a waste-reduction tip.
 */
export function RecipeCard({ recipe, isSavedView = false, alreadySaved = false, onSave, onDelete }) {
  const ingredientsUsed = recipe.ingredientsUsed || [];
  const missingIngredients = recipe.missingIngredients || [];
  const instructions = recipe.instructions || [];

  return (
    <Card className="p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Badge tone="emerald">{recipe.dietaryTag || 'Home-Style'}</Badge>
            <Badge tone="slate">{recipe.difficulty}</Badge>
          </div>
          <h4 className="text-lg font-extrabold text-slate-900">{recipe.title}</h4>
          <p className="text-sm text-slate-600 mt-1">{recipe.description}</p>
        </div>

        {isSavedView ? (
          <button
            onClick={() => onDelete(recipe)}
            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer shrink-0"
            title="Remove saved recipe"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        ) : (
          <Button
            variant={alreadySaved ? 'soft' : 'secondary'}
            size="sm"
            disabled={alreadySaved}
            onClick={() => onSave(recipe)}
            className="shrink-0"
          >
            {alreadySaved ? (
              <>
                <BookmarkCheck className="w-4 h-4" /> Saved
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" /> Save
              </>
            )}
          </Button>
        )}
      </div>

      {/* Quick Metadata Bar */}
      <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-600 border-y border-slate-100 py-2.5">
        <span className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-emerald-600" />
          {recipe.cookingTimeMinutes} mins
        </span>
        <span className="flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-amber-600" />
          {recipe.spiceLevel} spice
        </span>
        <span className="flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-sky-600" />
          Serves {recipe.servings}
        </span>
      </div>

      {/* Ingredients & Substitutes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-slate-50 p-3.5">
          <p className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
            Ingredients From Your Inventory
          </p>
          <ul className="space-y-1.5 text-xs">
            {ingredientsUsed.map((ing, index) => (
              <li key={index} className="flex items-center justify-between gap-2">
                <span className="text-slate-800 font-medium">
                  {ing.name}
                  {ing.isExpiringSoon && (
                    <Badge tone="amber" className="ml-1.5 py-0 px-1.5 text-[10px]">
                      Expiring
                    </Badge>
                  )}
                </span>
                <span className="text-slate-500 text-right">{ing.quantity}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-amber-50/60 border border-amber-100 p-3.5">
          <p className="text-xs font-bold text-amber-900 uppercase tracking-wide mb-2 flex items-center gap-1">
            <Repeat2 className="w-3.5 h-3.5" /> Missing & Alternatives
          </p>
          {missingIngredients.length === 0 ? (
            <p className="text-xs text-emerald-700">You have everything you need!</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {missingIngredients.map((item, index) => (
                <li key={index}>
                  <p className="font-semibold text-slate-800">
                    {item.name}{' '}
                    {item.quantity && (
                      <span className="font-normal text-slate-500">({item.quantity})</span>
                    )}
                  </p>
                  <p className="text-amber-800/90">Alt: {item.substitute}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Step-by-Step Instructions */}
      <div>
        <p className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
          Cooking Steps
        </p>
        <ol className="space-y-1.5 text-sm text-slate-700 list-decimal list-inside leading-relaxed">
          {instructions.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      </div>

      {recipe.wasteReductionTip && (
        <div className="flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-100 px-3.5 py-2.5 text-xs text-emerald-900">
          <Leaf className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            <strong>Zero-waste tip:</strong> {recipe.wasteReductionTip}
          </span>
        </div>
      )}
    </Card>
  );
}
