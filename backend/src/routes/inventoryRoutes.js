import { Router } from 'express';
import {
  consumeInventoryItem,
  createInventoryItem,
  deleteInventoryItem,
  getInventoryItem,
  listInventory,
  updateInventoryItem,
} from '../controllers/inventoryController.js';
import { validateBody, validateObjectId } from '../middleware/validate.js';
import {
  consumeInventorySchema,
  createInventorySchema,
  updateInventorySchema,
} from '../validators/schemas.js';

const router = Router();

router.get('/', listInventory);
router.get('/:id', validateObjectId('id'), getInventoryItem);
router.post('/', validateBody(createInventorySchema), createInventoryItem);
router.put('/:id', validateObjectId('id'), validateBody(updateInventorySchema), updateInventoryItem);
router.post(
  '/:id/consume',
  validateObjectId('id'),
  validateBody(consumeInventorySchema),
  consumeInventoryItem
);
router.delete('/:id', validateObjectId('id'), deleteInventoryItem);

export default router;
