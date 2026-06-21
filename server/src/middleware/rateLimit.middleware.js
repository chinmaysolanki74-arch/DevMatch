/**
 * Rate Limiting Middleware
 * =========================
 * Protects expensive endpoints (AI, uploads) from abuse.
 * Uses express-rate-limit with per-user tracking (not just IP).
 *
 * Different limits for different route categories:
 * - AI routes: 20 requests/minute (Gemini API costs money)
 * - Upload routes: 10 requests/minute (S3 operations)
 * - General API: 100 requests/15 minutes (standard protection)
 */

import rateLimit from 'express-rate-limit';

/**
 * Rate limiter for AI-powered endpoints.
 * Prevents excessive Gemini API calls which cost money and have quotas.
 */
export const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute window
  max: 20, // 20 requests per window
  message: {
    success: false,
    message: 'Too many AI requests. Please wait a moment before trying again.',
  },
  standardHeaders: true, // Return rate limit info in headers (RateLimit-*)
  legacyHeaders: false, // Disable X-RateLimit-* headers
  // Use authenticated user ID as key (falls back to IP if not authenticated)
  keyGenerator: (req) => req.user?._id?.toString() || req.ip,
});

/**
 * Rate limiter for file upload endpoints.
 * Prevents S3 operation spam.
 */
export const uploadRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute window
  max: 10, // 10 uploads per minute
  message: {
    success: false,
    message: 'Too many upload requests. Please wait before uploading more files.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?._id?.toString() || req.ip,
});

/**
 * General API rate limiter.
 * Applied globally to prevent DDoS and brute-force attacks.
 */
export const generalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minute window
  max: 100, // 100 requests per 15 minutes
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
