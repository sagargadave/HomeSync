import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import inventoryRoutes from './routes/inventoryRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import shoppingRoutes from './routes/shoppingRoutes.js';
import recipeRoutes from './routes/recipeRoutes.js';
import reminderRoutes from './routes/reminderRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import { requireAuth } from './middleware/authMiddleware.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientUrl.split(',').map((u) => u.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  // Public health check
  app.get('/api/health', (_req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    res.status(dbReady ? 200 : 503).json({
      success: dbReady,
      service: 'HomeSync API',
      database: dbReady ? 'connected' : 'disconnected',
      geminiConfigured: Boolean(
        env.geminiApiKey && env.geminiApiKey !== 'your_gemini_api_key_here'
      ),
      timestamp: new Date().toISOString(),
    });
  });

  // Public authentication routes (register, login) + protected /me
  app.use('/api/auth', authRoutes);

  // All household data routes require a valid Bearer JWT
  app.use('/api/dashboard', requireAuth, dashboardRoutes);
  app.use('/api/inventory', requireAuth, inventoryRoutes);
  app.use('/api/expenses', requireAuth, expenseRoutes);
  app.use('/api/shopping', requireAuth, shoppingRoutes);
  app.use('/api/recipes', requireAuth, recipeRoutes);
  app.use('/api/reminders', requireAuth, reminderRoutes);
  app.use('/api/settings', requireAuth, settingsRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export default createApp;
