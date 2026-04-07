import mongoose from 'mongoose';
import config from './env.js';

let isConnected = false;

export async function connectDB() {
  if (isConnected) return;

  try {
    await mongoose.connect(config.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log('✅ MongoDB connected:', config.MONGODB_URI);
  } catch (error) {
    console.warn('⚠️  MongoDB connection failed:', error.message);
    console.warn('⚠️  Running in memory-only mode (no persistence)');
    isConnected = false;
  }
}

export function isDBConnected() {
  return isConnected;
}
