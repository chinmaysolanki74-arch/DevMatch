/**
 * Clerk SDK Configuration
 * ========================
 * Initializes the Clerk backend client for token verification
 * and user management operations.
 */

import { createClerkClient } from '@clerk/express';
import { env } from './env.js';

/**
 * Clerk client instance for backend operations.
 * Used to verify session tokens and manage user data.
 */
export const clerkClient = createClerkClient({
  secretKey: env.CLERK_SECRET_KEY,
  publishableKey: env.CLERK_PUBLISHABLE_KEY,
});
