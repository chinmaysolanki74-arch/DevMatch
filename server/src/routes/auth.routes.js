/**
 * Auth Routes
 * =============
 * Webhook endpoint for Clerk user sync.
 * No authentication middleware here - webhooks verify via Svix signatures.
 */

import { Router } from 'express';
import { handleClerkWebhook } from '../controllers/auth.controller.js';

const router = Router();

/**
 * POST /api/webhooks/clerk
 * Receives Clerk webhook events (user.created, user.updated, user.deleted).
 * NOTE: This route uses express.raw() body parsing (configured in app.js).
 */
router.post('/clerk', handleClerkWebhook);

export default router;
