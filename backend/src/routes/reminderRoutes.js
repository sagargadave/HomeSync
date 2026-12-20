import { Router } from 'express';
import {
  createReminder,
  deleteLpgCylinder,
  deleteReminder,
  listReminders,
  logLpgCylinder,
  syncRemindersController,
  updateReminder,
} from '../controllers/reminderController.js';
import { validateBody, validateObjectId } from '../middleware/validate.js';
import {
  createLpgCylinderSchema,
  createReminderSchema,
  updateReminderSchema,
} from '../validators/schemas.js';

const router = Router();

router.get('/', listReminders);
router.post('/sync', syncRemindersController);
router.post('/lpg', validateBody(createLpgCylinderSchema), logLpgCylinder);
router.delete('/lpg/:id', validateObjectId('id'), deleteLpgCylinder);
router.post('/', validateBody(createReminderSchema), createReminder);
router.put('/:id', validateObjectId('id'), validateBody(updateReminderSchema), updateReminder);
router.delete('/:id', validateObjectId('id'), deleteReminder);

export default router;
