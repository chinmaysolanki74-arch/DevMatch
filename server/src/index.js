/**
 * DevMatch Server Entry Point
 * =============================
 * Creates the HTTP server, initializes Socket.io, connects to MongoDB,
 * and starts listening for requests. Also handles graceful shutdown.
 *
 * Architecture:
 *   Express App (app.js) → HTTP Server → Socket.io
 *                                      → MongoDB Connection
 */

import http from 'http';
import app from './app.js';
import { initializeSocket } from './socket.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

// Create HTTP server from Express app
// (Required for Socket.io to share the same port)
const server = http.createServer(app);

// Initialize Socket.io on the HTTP server
initializeSocket(server);

/**
 * Start the server: connect to DB, then listen on PORT.
 */
const startServer = async () => {
  try {
    // Connect to MongoDB first (fail fast if DB is unreachable)
    await connectDB();

    // Start listening for HTTP and WebSocket connections
    server.listen(env.PORT, () => {
      logger.info(`
╔══════════════════════════════════════════════════╗
║     🚀 DevMatch Server Running                   ║
║──────────────────────────────────────────────────║
║  Environment:  ${env.NODE_ENV.padEnd(33)}║
║  Port:         ${String(env.PORT).padEnd(33)}║
║  Client URL:   ${env.CLIENT_URL.padEnd(33)}║
╚══════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// ─── Graceful Shutdown ────────────────────────────────────────────────
// Handle process termination signals to clean up resources properly.
// This prevents connection leaks and allows active requests to finish.

const gracefulShutdown = async (signal) => {
  logger.info(`\n${signal} received. Starting graceful shutdown...`);

  // Stop accepting new connections
  server.close(async () => {
    logger.info('HTTP server closed');

    // Disconnect from MongoDB
    await disconnectDB();

    logger.info('Graceful shutdown complete. Goodbye! 👋');
    process.exit(0);
  });

  // Force shutdown after 10 seconds if graceful fails
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled promise rejections (should never happen with asyncHandler, but safety net)
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection:', reason);
  // In production, you might want to exit here
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Start the server
startServer();
