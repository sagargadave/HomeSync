import { Router } from 'express';
import {
  createExpense,
  deleteExpense,
  getExpenseAnalyticsController,
  listExpenses,
  updateExpense,
  upsertBudget,
} from '../controllers/expenseController.js';
import { validateBody, validateObjectId } from '../middleware/validate.js';
import {
  createExpenseSchema,
  updateExpenseSchema,
  upsertBudgetSchema,
} from '../validators/schemas.js';

const router = Router();

router.get('/', listExpenses);
router.get('/analytics', getExpenseAnalyticsController);
router.put('/budget', validateBody(upsertBudgetSchema), upsertBudget);
router.post('/', validateBody(createExpenseSchema), createExpense);
router.put('/:id', validateObjectId('id'), validateBody(updateExpenseSchema), updateExpense);
router.delete('/:id', validateObjectId('id'), deleteExpense);

export default router;
