/**
 * Async Handler Utility
 * ======================
 * Wraps async route handlers to catch errors automatically.
 * Eliminates the need for try/catch blocks in every controller.
 * Any thrown error (including ApiError) is forwarded to Express error middleware.
 *
 * Usage:
 *   router.get('/users', asyncHandler(async (req, res) => { ... }));
 */

export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
