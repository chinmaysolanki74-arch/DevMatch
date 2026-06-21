/**
 * AI Routes
 * ===========
 * Endpoints for AI-powered features (Gemini API).
 * Rate-limited to prevent abuse and manage API costs.
 */

import { Router } from 'express';
import {
  generateIdeas,
  formTeam,
  generateBacklog,
  getMentorResponse,
} from '../controllers/ai.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { aiRateLimiter } from '../middleware/rateLimit.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  generateIdeasSchema,
  formTeamSchema,
  generateBacklogSchema,
  mentorSchema,
} from '../validators/ai.validator.js';

const router = Router();

// All AI routes require authentication + rate limiting
router.use(requireAuth);
router.use(aiRateLimiter);

/** POST /api/ai/generate-ideas - Generate hackathon project ideas */
router.post('/generate-ideas', validate(generateIdeasSchema), generateIdeas);

/** POST /api/ai/form-team - AI-powered team formation suggestions */
router.post('/form-team', validate(formTeamSchema), formTeam);

/** POST /api/ai/generate-backlog - Generate task backlog for Kanban */
router.post('/generate-backlog', validate(generateBacklogSchema), generateBacklog);

/** POST /api/ai/mentor - AI mentor response for chat */
router.post('/mentor', validate(mentorSchema), getMentorResponse);

export default router;
