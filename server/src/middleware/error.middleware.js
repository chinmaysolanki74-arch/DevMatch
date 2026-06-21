/**
 * Global Error Handling Middleware
 * ==================================
 * The last middleware in the Express chain. Catches all errors thrown
 * by controllers/middleware and returns a consistent JSON response.
 *
 * Error sources handled:
 * - ApiError instances (our custom errors)
 * - Mongoose validation errors
 * - Mongoose cast errors (invalid ObjectId)
 * - Mongoose duplicate key errors
 * - Unknown/unexpected errors
 */

import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

/**
 * Express error middleware (4 parameters: err, req, res, next).
 * Formats the error response based on the error type and environment.
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let error = err;

  // ─── Mongoose Validation Error ──────────────────────────────────────
  // Occurs when model validation rules fail (e.g., required fields, max length)
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    error = new ApiError(400, 'Validation failed', errors);
  }

  // ─── Mongoose Cast Error ────────────────────────────────────────────
  // Occurs when an invalid ObjectId is passed (e.g., /projects/not-a-valid-id)
  if (err.name === 'CastError') {
    error = new ApiError(400, `Invalid ${err.path}: ${err.value}`);
  }

  // ─── Mongoose Duplicate Key Error ───────────────────────────────────
  // Occurs when unique constraint is violated (e.g., duplicate email)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    error = new ApiError(409, `A record with this ${field} already exists`);
  }

  // ─── JSON Parse Error ───────────────────────────────────────────────
  if (err.type === 'entity.parse.failed') {
    error = new ApiError(400, 'Invalid JSON in request body');
  }

  // ─── Default to 500 if no statusCode set ────────────────────────────
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal server error';

  // Log the error (full stack for 5xx, just message for 4xx)
  if (statusCode >= 500) {
    logger.error(`[${req.method}] ${req.originalUrl} → ${statusCode}: ${message}`, {
      stack: err.stack,
      body: req.body,
    });
  } else {
    logger.warn(`[${req.method}] ${req.originalUrl} → ${statusCode}: ${message}`);
  }

  // ─── Send Response ──────────────────────────────────────────────────
  res.status(statusCode).json({
    success: false,
    message,
    errors: error.errors || [],
    // Only include stack trace in development for debugging
    ...(env.IS_DEVELOPMENT && { stack: err.stack }),
  });
};
