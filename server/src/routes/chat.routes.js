/**
 * Chat Routes
 * =============
 * REST endpoints for chat message history retrieval.
 * Real-time message sending is handled via Socket.io.
 */

import { Router } from 'express';
import { getMessages } from '../controllers/chat.controller.js';
import { requireAuth, requireProjectMember } from '../middleware/auth.middleware.js';

const router = Router();

// All chat routes require authentication
router.use(requireAuth);

/** GET /api/projects/:id/messages - Get paginated message history */
router.get('/projects/:id/messages', requireProjectMember, getMessages);

export default router;
