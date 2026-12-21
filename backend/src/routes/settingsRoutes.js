import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { validateBody } from '../middleware/validate.js';
import { updateSettingsSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', getSettings);
router.put('/', validateBody(updateSettingsSchema), updateSettings);

export default router;
