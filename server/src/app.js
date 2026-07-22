/**
 * Express Application Configuration
 * ====================================
 * Sets up the Express app with all middleware in the correct order.
 * The middleware chain order matters:
 * 1. Security headers (helmet)
 * 2. CORS
 * 3. Body parsing (raw for webhooks, JSON for everything else)
 * 4. Request logging
 * 5. Rate limiting
 * 6. Routes
 * 7. 404 handler
 * 8. Global error handler (MUST be last)
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { generalRateLimiter } from './middleware/rateLimit.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';
import routes from './routes/index.js';

const app = express();

// ─── 1. Security Headers ─────────────────────────────────────────────
// Helmet sets various HTTP headers for security (XSS protection, etc.)
app.use(helmet());

// ─── 2. CORS Configuration ───────────────────────────────────────────
// Only allow requests from our frontend origin
app.use(
  cors({
    origin: env.CLIENT_URL,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// ─── 3. Body Parsing ─────────────────────────────────────────────────
// Webhook route needs raw body for Svix signature verification
// This MUST come before express.json() for the webhook path
app.use('/api/webhooks', express.raw({ type: 'application/json' }));

// JSON body parser for all other routes (with size limit for security)
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// ─── 4. Request Logging ──────────────────────────────────────────────
// 'dev' format in development (colorized, concise), 'combined' in production
app.use(morgan(env.IS_DEVELOPMENT ? 'dev' : 'combined'));

// ─── 5. Rate Limiting ────────────────────────────────────────────────
// General rate limit applied to all routes (more specific limits on AI/upload routes)
app.use('/api', generalRateLimiter);

// ─── 6. API Routes ───────────────────────────────────────────────────
app.use('/api', routes);

// ─── Static Uploads ──────────────────────────────────────────────────
import path from 'path';
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// ─── Health Check Endpoint ───────────────────────────────────────────
// Used by load balancers and monitoring to verify server is responsive
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
  });
});

// ─── 7. 404 Handler ──────────────────────────────────────────────────
// Catches all requests that don't match any route
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ─── 8. Global Error Handler ─────────────────────────────────────────
// MUST be the last middleware (Express identifies error handlers by 4 params)
app.use(errorHandler);

export default app;
