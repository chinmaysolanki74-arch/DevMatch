/**
 * Application Logger
 * ===================
 * Centralized logging using Winston.
 * - Development: Colorized console output with timestamps
 * - Production: JSON format for log aggregation services
 *
 * Usage:
 *   import { logger } from '../utils/logger.js';
 *   logger.info('Server started');
 *   logger.error('Database error:', error);
 */

import winston from 'winston';

const { combine, timestamp, printf, colorize, json } = winston.format;

/**
 * Custom format for development: readable, colorized output.
 */
const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'HH:mm:ss' }),
  printf(({ timestamp, level, message, ...meta }) => {
    const metaStr = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : '';
    return `[${timestamp}] ${level}: ${message}${metaStr}`;
  })
);

/**
 * Production format: structured JSON for log aggregation (ELK, CloudWatch, etc.)
 */
const prodFormat = combine(timestamp(), json());

/**
 * Determine log level and format based on environment.
 */
const isProduction = process.env.NODE_ENV === 'production';

export const logger = winston.createLogger({
  level: isProduction ? 'info' : 'debug',
  format: isProduction ? prodFormat : devFormat,
  transports: [
    new winston.transports.Console(),
    // In production, you might add file or cloud transports:
    // new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    // new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
  // Don't exit on uncaught exceptions (let process handlers manage that)
  exitOnError: false,
});
