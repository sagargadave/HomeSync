import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase(uri = env.mongodbUri) {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] Connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    if (env.nodeEnv !== 'test') {
      console.warn('[MongoDB] Disconnected');
    }
  });

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
  });

  console.log(`[MongoDB] Connected to ${mongoose.connection.host}/${mongoose.connection.name}`);
  return mongoose.connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
