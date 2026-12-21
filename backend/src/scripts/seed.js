import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { User } from '../models/User.js';
import { InventoryItem } from '../models/InventoryItem.js';
import { Expense } from '../models/Expense.js';
import { Budget } from '../models/Budget.js';
import { ShoppingItem } from '../models/ShoppingItem.js';
import { Reminder } from '../models/Reminder.js';
import { LpgCylinder } from '../models/LpgCylinder.js';
import { HouseholdSettings } from '../models/HouseholdSettings.js';
import { currentMonthKey } from '../utils/calculations.js';
import { syncAutomatedReminders } from '../services/reminderSyncService.js';

const DEMO_EMAIL = 'demo@homesync.app';
const DEMO_PASSWORD = 'DemoUser123';

const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const makeDate = (monthsAgo, day) => {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  d.setDate(Math.min(day, 25));
  return d;
};

async function seed() {
  await connectDatabase();

  console.log('[Seed] Creating/resetting demo account...');
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const demoUser = await User.findOneAndUpdate(
    { email: DEMO_EMAIL },
    {
      name: 'Demo Household',
      email: DEMO_EMAIL,
      passwordHash,
      householdName: 'Greenview Family Home',
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const userId = demoUser._id;

  // Clear previous demo data so seeding can be re-run safely anytime.
  await Promise.all([
    InventoryItem.deleteMany({ userId }),
    Expense.deleteMany({ userId }),
    Budget.deleteMany({ userId }),
    ShoppingItem.deleteMany({ userId }),
    Reminder.deleteMany({ userId }),
    LpgCylinder.deleteMany({ userId }),
    HouseholdSettings.deleteMany({ userId }),
  ]);

  await HouseholdSettings.create({
    userId,
    householdName: 'Greenview Family Home',
    currency: 'INR',
    currencySymbol: '₹',
    membersCount: 3,
    defaultMonthlyBudget: 16000,
    expiryWarningDays: 4,
    lpgLeadBookingDays: 5,
    dietaryPreferences: ['Vegetarian'],
    defaultSpiceLevel: 'Medium',
    defaultMaxCookTime: 30,
  });

  const inventoryItems = await InventoryItem.insertMany([
    {
      userId,
      name: 'Tomatoes',
      category: 'Vegetables',
      quantity: 500,
      unit: 'g',
      minStock: 400,
      location: 'Fridge',
      expiryDate: daysFromNow(2),
      unitCost: 0.06,
      avgDailyConsumption: 150,
      consumptionHistory: [
        { amount: 200, date: daysFromNow(-4), note: 'Pasta & curry' },
        { amount: 250, date: daysFromNow(-2), note: 'Sabzi' },
      ],
      notes: 'Use soon for curry or tomato rice',
    },
    {
      userId,
      name: 'Potatoes',
      category: 'Vegetables',
      quantity: 1,
      unit: 'kg',
      minStock: 1,
      location: 'Pantry',
      expiryDate: daysFromNow(14),
      unitCost: 40,
      avgDailyConsumption: 0.25,
      consumptionHistory: [
        { amount: 0.5, date: daysFromNow(-5), note: 'Aloo paratha' },
        { amount: 0.5, date: daysFromNow(-2), note: 'Stir fry' },
      ],
    },
    {
      userId,
      name: 'Onions',
      category: 'Vegetables',
      quantity: 500,
      unit: 'g',
      minStock: 600,
      location: 'Pantry',
      expiryDate: daysFromNow(12),
      unitCost: 0.05,
      avgDailyConsumption: 120,
      consumptionHistory: [{ amount: 250, date: daysFromNow(-3), note: 'Daily cooking' }],
    },
    {
      userId,
      name: 'Basmati Rice',
      category: 'Grains & Staples',
      quantity: 2,
      unit: 'kg',
      minStock: 1.5,
      location: 'Pantry',
      expiryDate: daysFromNow(180),
      unitCost: 110,
      avgDailyConsumption: 0.2,
      consumptionHistory: [
        { amount: 0.4, date: daysFromNow(-4), note: 'Lunch' },
        { amount: 0.4, date: daysFromNow(-1), note: 'Dinner' },
      ],
    },
    {
      userId,
      name: 'Fresh Milk',
      category: 'Dairy',
      quantity: 1,
      unit: 'L',
      minStock: 2,
      location: 'Fridge',
      expiryDate: daysFromNow(1),
      unitCost: 66,
      avgDailyConsumption: 0.8,
      consumptionHistory: [
        { amount: 1, date: daysFromNow(-2), note: 'Morning tea' },
        { amount: 0.5, date: daysFromNow(-1), note: 'Oats' },
      ],
    },
    {
      userId,
      name: 'Fresh Spinach (Palak)',
      category: 'Vegetables',
      quantity: 250,
      unit: 'g',
      minStock: 200,
      location: 'Fridge',
      expiryDate: daysFromNow(2),
      unitCost: 0.12,
      avgDailyConsumption: 100,
    },
    {
      userId,
      name: 'Whole Wheat Flour (Atta)',
      category: 'Grains & Staples',
      quantity: 1.5,
      unit: 'kg',
      minStock: 2,
      location: 'Pantry',
      expiryDate: daysFromNow(90),
      unitCost: 52,
      avgDailyConsumption: 0.35,
    },
    {
      userId,
      name: 'Toor Dal',
      category: 'Proteins',
      quantity: 800,
      unit: 'g',
      minStock: 500,
      location: 'Pantry',
      expiryDate: daysFromNow(150),
      unitCost: 0.16,
      avgDailyConsumption: 90,
    },
    {
      userId,
      name: 'Sunflower Cooking Oil',
      category: 'Spices & Oils',
      quantity: 0.5,
      unit: 'L',
      minStock: 1,
      location: 'Pantry',
      expiryDate: daysFromNow(210),
      unitCost: 145,
      avgDailyConsumption: 0.1,
    },
    {
      userId,
      name: 'Greek Yogurt / Curd',
      category: 'Dairy',
      quantity: 400,
      unit: 'g',
      minStock: 300,
      location: 'Fridge',
      expiryDate: daysFromNow(3),
      unitCost: 0.15,
      avgDailyConsumption: 120,
    },
    {
      userId,
      name: 'Dishwash Liquid',
      category: 'Household',
      quantity: 1,
      unit: 'bottle',
      minStock: 1,
      location: 'Utility',
      unitCost: 125,
      avgDailyConsumption: 0.05,
    },
    {
      userId,
      name: 'Green Tea Packs',
      category: 'Beverages',
      quantity: 2,
      unit: 'pack',
      minStock: 1,
      location: 'Pantry',
      expiryDate: daysFromNow(240),
      unitCost: 180,
      avgDailyConsumption: 0.05,
    },
  ]);

  await Budget.create({
    userId,
    month: currentMonthKey(),
    totalLimit: 16000,
    categoryLimits: {
      Groceries: 6500,
      'Dairy & Fresh': 2500,
      'Utilities & LPG': 2200,
      'Cleaning & Home': 1500,
      'Dining Out': 2000,
    },
  });

  await Expense.insertMany([
    { userId, title: 'Monthly Dry Groceries', amount: 3420, category: 'Groceries', date: makeDate(0, 3), paymentMethod: 'UPI', store: 'D-Mart' },
    { userId, title: 'Fresh Vegetables & Fruits', amount: 860, category: 'Groceries', date: makeDate(0, 6), paymentMethod: 'UPI', store: 'Local Market' },
    { userId, title: 'Milk & Curd Weekly Pass', amount: 1120, category: 'Dairy & Fresh', date: makeDate(0, 5), paymentMethod: 'UPI', store: 'Country Delight' },
    { userId, title: 'LPG Cylinder Refill', amount: 905, category: 'Utilities & LPG', date: makeDate(0, 2), paymentMethod: 'Card', store: 'Indane Gas' },
    { userId, title: 'Laundry & Surface Cleaners', amount: 640, category: 'Cleaning & Home', date: makeDate(0, 8), paymentMethod: 'UPI', store: 'Blinkit' },
    { userId, title: 'Family Weekend Dinner', amount: 1350, category: 'Dining Out', date: makeDate(0, 10), paymentMethod: 'Card', store: 'Spice Garden' },
    { userId, title: 'Kitchen Tap Washer Repair', amount: 450, category: 'Maintenance', date: makeDate(0, 12), paymentMethod: 'Cash', store: 'Local Plumber' },
    { userId, title: 'Monthly Groceries', amount: 5200, category: 'Groceries', date: makeDate(1, 7), paymentMethod: 'UPI', store: 'D-Mart' },
    { userId, title: 'Dairy & Produce', amount: 2350, category: 'Dairy & Fresh', date: makeDate(1, 14), paymentMethod: 'UPI', store: 'FreshCart' },
    { userId, title: 'LPG & Electricity Share', amount: 2800, category: 'Utilities & LPG', date: makeDate(1, 18), paymentMethod: 'Net Banking', store: 'Utility Portal' },
    { userId, title: 'Household Restock', amount: 1200, category: 'Cleaning & Home', date: makeDate(1, 20), paymentMethod: 'Card', store: 'Amazon' },
    { userId, title: 'Dining Out', amount: 1650, category: 'Dining Out', date: makeDate(1, 22), paymentMethod: 'Card', store: 'Bistro Nine' },
    { userId, title: 'Monthly Groceries', amount: 6100, category: 'Groceries', date: makeDate(2, 5), paymentMethod: 'UPI', store: 'Reliance Smart' },
    { userId, title: 'Utilities & LPG', amount: 2150, category: 'Utilities & LPG', date: makeDate(2, 11), paymentMethod: 'UPI', store: 'HP Gas' },
    { userId, title: 'Dairy & Fresh', amount: 2450, category: 'Dairy & Fresh', date: makeDate(2, 17), paymentMethod: 'UPI', store: 'Local Dairy' },
    { userId, title: 'Personal Care & Home', amount: 1950, category: 'Personal Care', date: makeDate(2, 21), paymentMethod: 'Card', store: 'Nykaa / Store' },
    { userId, title: 'Monthly Groceries', amount: 5800, category: 'Groceries', date: makeDate(3, 6), paymentMethod: 'UPI', store: 'D-Mart' },
    { userId, title: 'Utilities & Home', amount: 3400, category: 'Utilities & LPG', date: makeDate(3, 15), paymentMethod: 'Net Banking', store: 'Utility Portal' },
  ]);

  const onions = inventoryItems.find((item) => item.name === 'Onions');
  const oil = inventoryItems.find((item) => item.name === 'Sunflower Cooking Oil');

  await ShoppingItem.insertMany([
    {
      userId,
      name: 'Onions',
      category: 'Vegetables',
      quantity: 1,
      unit: 'kg',
      estimatedCost: 50,
      priority: 'high',
      source: 'auto-low-stock',
      reason: 'Below minimum stock (500/600 g)',
      inventoryItemId: onions?._id,
    },
    {
      userId,
      name: 'Sunflower Cooking Oil',
      category: 'Spices & Oils',
      quantity: 2,
      unit: 'L',
      estimatedCost: 290,
      priority: 'high',
      source: 'auto-low-stock',
      reason: 'Below minimum stock (0.5/1 L)',
      inventoryItemId: oil?._id,
    },
    {
      userId,
      name: 'Bananas',
      category: 'Fruits',
      quantity: 1,
      unit: 'dozen',
      estimatedCost: 60,
      priority: 'medium',
      source: 'manual',
      reason: 'Weekly fruit basket',
    },
    {
      userId,
      name: 'Brown Bread',
      category: 'Grains & Staples',
      quantity: 1,
      unit: 'pack',
      estimatedCost: 48,
      priority: 'low',
      purchased: true,
      purchasedAt: daysFromNow(-1),
      source: 'manual',
      reason: 'Breakfast staple',
    },
  ]);

  await LpgCylinder.insertMany([
    {
      userId,
      label: 'Kitchen 14.2kg #1',
      weightKg: 14.2,
      installedDate: daysFromNow(-121),
      emptyDate: daysFromNow(-81),
      cost: 905,
      status: 'empty',
      provider: 'Indane Gas',
      notes: 'Lasted 40 days',
    },
    {
      userId,
      label: 'Kitchen 14.2kg #2',
      weightKg: 14.2,
      installedDate: daysFromNow(-81),
      emptyDate: daysFromNow(-37),
      cost: 905,
      status: 'empty',
      provider: 'Indane Gas',
      notes: 'Lasted 44 days',
    },
    {
      userId,
      label: 'Kitchen 14.2kg #3',
      weightKg: 14.2,
      installedDate: daysFromNow(-37),
      cost: 905,
      status: 'active',
      provider: 'Indane Gas',
      notes: 'Current cylinder in use',
    },
  ]);

  await Reminder.insertMany([
    {
      userId,
      title: 'Clean Water Purifier Pre-Filter',
      description: 'Monthly rinse to maintain RO filter lifespan and water quality.',
      type: 'maintenance',
      dueDate: daysFromNow(3),
      priority: 'medium',
      recurrence: 'monthly',
    },
    {
      userId,
      title: 'Pay Electricity & Wi-Fi Bills',
      description: 'Avoid late fees by paying before the 22nd.',
      type: 'custom',
      dueDate: daysFromNow(5),
      priority: 'high',
      recurrence: 'monthly',
    },
    {
      userId,
      title: 'Quarterly Fridge Deep Clean',
      description: 'Defrost freezer, check expired condiments, and sanitize shelves.',
      type: 'maintenance',
      dueDate: daysFromNow(18),
      priority: 'low',
      recurrence: 'quarterly',
    },
  ]);

  const synced = await syncAutomatedReminders(userId);
  console.log(`[Seed] Done! Synced ${synced.totalSyncedKeys} automated reminders.`);
  console.log(`[Seed] Demo Login -> Email: ${DEMO_EMAIL} | Password: ${DEMO_PASSWORD}`);

  await disconnectDatabase();
}

seed().catch(async (err) => {
  console.error('[Seed Error]', err.message);
  await disconnectDatabase();
  process.exit(1);
});
