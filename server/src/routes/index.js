/**
 * Route Aggregator
 * ==================
 * Central file that mounts all route modules on their base paths.
 * This keeps app.js clean and makes the API structure easy to understand.
 */

import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import projectRoutes from './project.routes.js';
import taskRoutes from './task.routes.js';
import aiRoutes from './ai.routes.js';
import uploadRoutes from './upload.routes.js';
import chatRoutes from './chat.routes.js';

const router = Router();

/**
 * Mount all route modules.
 * Each module handles its own middleware chain internally.
 *
 * API Route Map:
 * ─────────────────────────────────────────────────────
 * POST   /api/webhooks/clerk         → Clerk webhook (no auth)
 * GET    /api/users/me               → Current user profile
 * PATCH  /api/users/me               → Update profile
 * GET    /api/users/search           → Search users by skills
 * GET    /api/projects               → List user's projects
 * POST   /api/projects               → Create project
 * POST   /api/projects/join          → Join via invite code
 * GET    /api/projects/:id           → Project details
 * PATCH  /api/projects/:id           → Update project
 * DELETE /api/projects/:id           → Delete project
 * GET    /api/projects/:id/tasks     → Kanban tasks
 * POST   /api/projects/:id/tasks     → Create task
 * POST   /api/projects/:id/tasks/bulk → Bulk create (AI)
 * PATCH  /api/projects/:id/tasks/reorder → DnD reorder
 * PATCH  /api/tasks/:id              → Update task
 * DELETE /api/tasks/:id              → Delete task
 * GET    /api/projects/:id/messages  → Chat history
 * POST   /api/ai/generate-ideas      → AI idea generation
 * POST   /api/ai/form-team           → AI team formation
 * POST   /api/ai/generate-backlog    → AI task backlog
 * POST   /api/ai/mentor              → AI mentor chat
 * POST   /api/upload/presigned-url   → Get S3 upload URL
 * GET    /api/upload/files/:projectId → List files
 * DELETE /api/upload/files           → Delete file
 * ─────────────────────────────────────────────────────
 */
router.use('/webhooks', authRoutes);
router.use('/users', userRoutes);
router.use('/projects', projectRoutes);
router.use('/', taskRoutes); // Task routes have their own /projects/:id/tasks prefix
router.use('/', chatRoutes); // Chat routes have their own /projects/:id/messages prefix
router.use('/ai', aiRoutes);
router.use('/upload', uploadRoutes);

export default router;
