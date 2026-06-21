/**
 * User Routes
 * =============
 * Profile management and user search endpoints.
 * All routes require authentication.
 */

import { Router } from 'express';
import { getCurrentUser, updateCurrentUser, searchUsers } from '../controllers/user.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

// All user routes require authentication
router.use(requireAuth);

/** GET /api/users/me - Get current user profile */
router.get('/me', getCurrentUser);

/** PATCH /api/users/me - Update current user profile */
router.patch('/me', updateCurrentUser);

/** GET /api/users/search?skills=react,node - Search users by skills */
router.get('/search', searchUsers);

export default router;
