/**
 * Project Routes
 * ================
 * CRUD operations for projects and team management.
 * Uses layered auth: requireAuth for all, requireProjectMember for reads,
 * requireProjectOwner for mutations.
 */

import { Router } from 'express';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  joinProject,
} from '../controllers/project.controller.js';
import { requireAuth, requireProjectMember, requireProjectOwner } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createProjectSchema, updateProjectSchema, joinProjectSchema } from '../validators/project.validator.js';

const router = Router();

// All project routes require authentication
router.use(requireAuth);

/** GET /api/projects - List user's projects */
router.get('/', getProjects);

/** POST /api/projects - Create a new project */
router.post('/', validate(createProjectSchema), createProject);

/** POST /api/projects/join - Join a project via invite code */
router.post('/join', validate(joinProjectSchema), joinProject);

/** GET /api/projects/:id - Get project details (members only) */
router.get('/:id', requireProjectMember, getProjectById);

/** PATCH /api/projects/:id - Update project (owner only) */
router.patch('/:id', requireProjectOwner, validate(updateProjectSchema), updateProject);

/** DELETE /api/projects/:id - Delete project (owner only) */
router.delete('/:id', requireProjectOwner, deleteProject);

export default router;
