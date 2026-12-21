import { Router } from 'express';
import {
  deleteSavedRecipe,
  getRecipeContext,
  listSavedRecipes,
  recommendRecipes,
  saveRecipe,
} from '../controllers/recipeController.js';
import { validateBody, validateObjectId } from '../middleware/validate.js';
import { recipeRequestSchema, saveRecipeSchema } from '../validators/schemas.js';

const router = Router();

router.get('/context', getRecipeContext);
router.post('/recommend', validateBody(recipeRequestSchema), recommendRecipes);
router.get('/saved', listSavedRecipes);
router.post('/saved', validateBody(saveRecipeSchema), saveRecipe);
router.delete('/saved/:id', validateObjectId('id'), deleteSavedRecipe);

export default router;
