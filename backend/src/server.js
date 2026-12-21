import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';

const app = createApp();

async function start() {
  try {
    await connectDatabase();
    const server = app.listen(env.port, () => {
      console.log(`[Server] HomeSync API running on http://localhost:${env.port}`);
      console.log(
        `[AI] Google Gemini: ${
          env.geminiApiKey && env.geminiApiKey !== 'your_gemini_api_key_here'
            ? `Enabled (${env.geminiModel})`
            : 'Not configured (set GEMINI_API_KEY in backend/.env to enable AI Recipes)'
        }`
      );
    });

    const shutdown = async (signal) => {
      console.log(`\n[Server] ${signal} received, shutting down gracefully...`);
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[Startup Error]', error.message);
    console.error(
      'Tip: Ensure MongoDB is running locally or set a valid MONGODB_URI in backend/.env.'
    );
    process.exit(1);
  }
}

start();
