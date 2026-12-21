import { z } from 'zod';

const optionalDate = z
  .union([z.string(), z.date(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === '' || val === null || val === undefined) return null;
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? 'INVALID' : d;
  })
  .refine((val) => val !== 'INVALID', { message: 'Invalid date format' });

const requiredDate = z
  .union([z.string(), z.date()])
  .transform((val) => {
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? 'INVALID' : d;
  })
  .refine((val) => val !== 'INVALID', { message: 'Valid date is required' });

export const inventoryCategories = [
  'Vegetables',
  'Fruits',
  'Dairy',
  'Grains & Staples',
  'Spices & Oils',
  'Proteins',
  'Beverages',
  'Snacks',
  'Household',
  'Other',
];

export const inventoryUnits = ['g', 'kg', 'ml', 'L', 'pcs', 'pack', 'dozen', 'bottle'];

export const expenseCategories = [
  'Groceries',
  'Dairy & Fresh',
  'Utilities & LPG',
  'Cleaning & Home',
  'Personal Care',
  'Dining Out',
  'Maintenance',
  'Other',
];

export const createInventorySchema = z.object({
  name: z.string().trim().min(1, 'Item name is required').max(100),
  category: z.enum(inventoryCategories).default('Other'),
  quantity: z.coerce.number().min(0, 'Quantity cannot be negative'),
  unit: z.enum(inventoryUnits).default('pcs'),
  minStock: z.coerce.number().min(0, 'Minimum stock cannot be negative').default(1),
  location: z
    .enum(['Pantry', 'Fridge', 'Freezer', 'Utility', 'Kitchen Counter'])
    .default('Pantry'),
  expiryDate: optionalDate.optional(),
  unitCost: z.coerce.number().min(0).default(0),
  avgDailyConsumption: z.coerce.number().min(0).default(0),
  notes: z.string().trim().max(300).optional().default(''),
});

export const updateInventorySchema = createInventorySchema.partial();

export const consumeInventorySchema = z.object({
  amount: z.coerce.number().positive('Consumption amount must be greater than 0'),
  note: z.string().trim().max(200).optional().default(''),
});

export const createExpenseSchema = z.object({
  title: z.string().trim().min(1, 'Expense title is required').max(120),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  category: z.enum(expenseCategories).default('Groceries'),
  date: requiredDate.optional().default(() => new Date()),
  paymentMethod: z.enum(['UPI', 'Card', 'Cash', 'Net Banking', 'Other']).default('UPI'),
  store: z.string().trim().max(80).optional().default(''),
  notes: z.string().trim().max(300).optional().default(''),
  relatedInventoryId: z.string().nullable().optional(),
});

export const updateExpenseSchema = createExpenseSchema.partial();

export const upsertBudgetSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format'),
  totalLimit: z.coerce.number().min(0, 'Budget limit cannot be negative'),
  categoryLimits: z.record(z.string(), z.coerce.number().min(0)).optional().default({}),
});

export const createShoppingItemSchema = z.object({
  name: z.string().trim().min(1, 'Item name is required').max(100),
  category: z.enum(inventoryCategories).default('Other'),
  quantity: z.coerce.number().positive('Quantity must be greater than 0').default(1),
  unit: z.enum(inventoryUnits).default('pcs'),
  estimatedCost: z.coerce.number().min(0).default(0),
  priority: z.enum(['high', 'medium', 'low']).default('medium'),
  reason: z.string().trim().max(160).optional().default(''),
  inventoryItemId: z.string().nullable().optional(),
});

export const updateShoppingItemSchema = createShoppingItemSchema.partial().extend({
  purchased: z.boolean().optional(),
  addToInventory: z.boolean().optional(),
  logExpense: z.boolean().optional(),
  actualCost: z.coerce.number().min(0).optional(),
});

export const recipeRequestSchema = z.object({
  dietaryPreferences: z.array(z.string().trim()).optional().default(['Vegetarian']),
  spiceLevel: z.enum(['Mild', 'Medium', 'Spicy']).optional().default('Medium'),
  maxCookingTime: z.coerce.number().min(10).max(180).optional().default(30),
  servings: z.coerce.number().min(1).max(12).optional().default(2),
  cuisinePreference: z.string().trim().max(60).optional().default('Indian / Home-style'),
  extraNotes: z.string().trim().max(240).optional().default(''),
  customIngredients: z.array(z.string().trim().min(1)).optional(),
  expiringOnlyBoost: z.boolean().optional().default(true),
  onlyAvailableItems: z.boolean().optional().default(false),
});

export const saveRecipeSchema = z.object({
  title: z.string().trim().min(1).max(140),
  description: z.string().trim().optional().default(''),
  cookingTimeMinutes: z.coerce.number().min(1).default(30),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).default('Easy'),
  servings: z.coerce.number().min(1).default(2),
  spiceLevel: z.enum(['Mild', 'Medium', 'Spicy']).default('Medium'),
  dietaryTag: z.string().trim().optional().default('Vegetarian'),
  ingredientsUsed: z
    .array(
      z.object({
        name: z.string(),
        quantity: z.string().optional().default(''),
        isExpiringSoon: z.boolean().optional().default(false),
      })
    )
    .optional()
    .default([]),
  missingIngredients: z
    .array(
      z.object({
        name: z.string(),
        quantity: z.string().optional().default(''),
        substitute: z.string().optional().default(''),
      })
    )
    .optional()
    .default([]),
  instructions: z.array(z.string()).optional().default([]),
  wasteReductionTip: z.string().optional().default(''),
  source: z.enum(['gemini']).optional().default('gemini'),
});

export const createReminderSchema = z.object({
  title: z.string().trim().min(1, 'Reminder title is required').max(140),
  description: z.string().trim().max(400).optional().default(''),
  type: z.enum(['restock', 'expiry', 'lpg', 'maintenance', 'custom']).default('custom'),
  dueDate: requiredDate,
  priority: z.enum(['high', 'medium', 'low']).default('medium'),
  recurrence: z
    .enum(['none', 'daily', 'weekly', 'monthly', 'quarterly', 'yearly'])
    .default('none'),
});

export const updateReminderSchema = createReminderSchema.partial().extend({
  completed: z.boolean().optional(),
});

export const createLpgCylinderSchema = z.object({
  label: z.string().trim().max(100).optional().default('Kitchen 14.2kg Cylinder'),
  weightKg: z.coerce.number().positive().optional().default(14.2),
  installedDate: requiredDate,
  cost: z.coerce.number().min(0).optional().default(900),
  provider: z.string().trim().max(80).optional().default('Indane / HP / Bharat Gas'),
  notes: z.string().trim().max(300).optional().default(''),
  markPreviousEmpty: z.boolean().optional().default(true),
  logExpense: z.boolean().optional().default(false),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address').max(120),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100),
  householdName: z.string().trim().max(80).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const updateSettingsSchema = z.object({
  householdName: z.string().trim().min(1).max(80).optional(),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP']).optional(),
  membersCount: z.coerce.number().int().min(1).max(20).optional(),
  defaultMonthlyBudget: z.coerce.number().min(0).optional(),
  expiryWarningDays: z.coerce.number().int().min(1).max(14).optional(),
  lpgLeadBookingDays: z.coerce.number().int().min(1).max(14).optional(),
  dietaryPreferences: z.array(z.string().trim()).optional(),
  defaultSpiceLevel: z.enum(['Mild', 'Medium', 'Spicy']).optional(),
  defaultMaxCookTime: z.coerce.number().int().min(10).max(180).optional(),
});
