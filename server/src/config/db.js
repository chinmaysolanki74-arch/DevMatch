/**
 * MongoDB Connection Configuration
 * ==================================
 * Handles database connection with retry logic and event listeners.
 * Uses exponential backoff for resilient connections in production.
 */

import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

/** Maximum number of connection retry attempts */
const MAX_RETRIES = 3;

/** Base delay between retries in ms (doubles each attempt) */
const RETRY_DELAY_MS = 2000;

/**
 * Connect to MongoDB with retry logic.
 * Uses exponential backoff: 2s, 4s, 8s between attempts.
 * Throws after MAX_RETRIES failures to trigger process exit.
 */
export const connectDB = async () => {
  let retries = 0;

  while (retries < MAX_RETRIES) {
    try {
      const conn = await mongoose.connect(env.MONGODB_URI, {
        // Mongoose 8 uses these defaults, but explicit is better
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      logger.info(`✅ MongoDB connected: ${conn.connection.host}`);

      // Register connection event listeners for monitoring
      mongoose.connection.on('error', (err) => {
        logger.error('MongoDB connection error:', err);
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected. Attempting reconnection...');
      });

      mongoose.connection.on('reconnected', () => {
        logger.info('MongoDB reconnected successfully');
      });

      return conn;
    } catch (error) {
      retries += 1;
      const delay = RETRY_DELAY_MS * Math.pow(2, retries - 1);

      logger.error(
        `❌ MongoDB connection attempt ${retries}/${MAX_RETRIES} failed: ${error.message}`
      );

      if (retries >= MAX_RETRIES) {
        logger.error('All MongoDB connection attempts exhausted. Exiting...');
        throw error;
      }

      logger.info(`⏳ Retrying in ${delay / 1000}s...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

/**
 * Gracefully close the MongoDB connection.
 * Used during server shutdown to prevent connection leaks.
 */
export const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    logger.info('MongoDB disconnected gracefully');
  } catch (error) {
    logger.error('Error during MongoDB disconnect:', error);
  }
};
