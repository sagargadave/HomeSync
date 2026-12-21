import { Router } from 'express';
import {
  autoGenerateShoppingList,
  clearPurchasedItems,
  createShoppingItem,
  deleteShoppingItem,
  getShoppingSuggestions,
  listShoppingItems,
  updateShoppingItem,
} from '../controllers/shoppingController.js';
import { validateBody, validateObjectId } from '../middleware/validate.js';
import {
  createShoppingItemSchema,
  updateShoppingItemSchema,
} from '../validators/schemas.js';

const router = Router();

router.get('/', listShoppingItems);
router.get('/suggestions', getShoppingSuggestions);
router.post('/auto-generate', autoGenerateShoppingList);
router.delete('/purchased/clear', clearPurchasedItems);
router.post('/', validateBody(createShoppingItemSchema), createShoppingItem);
router.put(
  '/:id',
  validateObjectId('id'),
  validateBody(updateShoppingItemSchema),
  updateShoppingItem
);
router.delete('/:id', validateObjectId('id'), deleteShoppingItem);

export default router;
