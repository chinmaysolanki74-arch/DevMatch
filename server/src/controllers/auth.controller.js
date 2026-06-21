/**
 * Auth Controller
 * =================
 * Handles Clerk webhook events for user synchronization.
 * When users sign up/update/delete in Clerk, this keeps our MongoDB in sync.
 *
 * Security: All webhook payloads are verified using Svix signatures
 * to prevent forged requests. The raw body is required for verification.
 */

import { Webhook } from 'svix';
import { env } from '../config/env.js';
import { UserService } from '../services/user.service.js';
import { logger } from '../utils/logger.js';

/**
 * Handle incoming Clerk webhook events.
 * Verifies the signature and processes user lifecycle events.
 *
 * Supported events:
 * - user.created: New user signed up → create in MongoDB
 * - user.updated: User changed their profile in Clerk → update MongoDB
 * - user.deleted: User deleted their account → remove from MongoDB
 */
export const handleClerkWebhook = async (req, res) => {
  // ─── Extract Svix verification headers ────────────────────────────
  const svix_id = req.headers['svix-id'];
  const svix_timestamp = req.headers['svix-timestamp'];
  const svix_signature = req.headers['svix-signature'];

  // All three headers are required for verification
  if (!svix_id || !svix_timestamp || !svix_signature) {
    logger.warn('[Webhook] Missing Svix headers - possible forged request');
    return res.status(400).json({
      success: false,
      message: 'Missing required webhook verification headers',
    });
  }

  // ─── Verify webhook signature ─────────────────────────────────────
  const wh = new Webhook(env.CLERK_WEBHOOK_SECRET);
  let event;

  try {
    // The body must be the raw string/buffer for signature verification
    const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    event = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    });
  } catch (err) {
    logger.error('[Webhook] Signature verification failed:', err.message);
    return res.status(400).json({
      success: false,
      message: 'Webhook signature verification failed',
    });
  }

  // ─── Process the verified event ───────────────────────────────────
  const { type, data } = event;
  logger.info(`[Webhook] Processing event: ${type}`);

  try {
    switch (type) {
      case 'user.created':
        await UserService.createFromClerk(data);
        break;

      case 'user.updated':
        await UserService.updateFromClerk(data);
        break;

      case 'user.deleted':
        await UserService.deleteByClerkId(data.id);
        break;

      default:
        logger.debug(`[Webhook] Unhandled event type: ${type}`);
    }

    return res.status(200).json({ success: true, received: true });
  } catch (error) {
    logger.error(`[Webhook] Error processing ${type}:`, error);
    // Return 200 to prevent Clerk from retrying (we logged the error)
    // In production, you might want to return 500 for retries
    return res.status(200).json({ success: true, received: true });
  }
};
