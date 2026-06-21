/**
 * Task Routes
 * =============
 * Kanban board task operations (CRUD + reorder).
 * All routes require project membership.
 */

import { Router } from 'express';
import {
  getProjectTasks,
  createTask,
  updateTask,
  deleteTask,
  reorderTasks,
  createBulkTasks,
} from '../controllers/task.controller.js';
import { requireAuth, requireProjectMember } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { createTaskSchema, updateTaskSchema, reorderTasksSchema } from '../validators/task.validator.js';

const router = Router();

// All task routes require authentication
router.use(requireAuth);

/** GET /api/projects/:id/tasks - Get all tasks for a project's Kanban board */
router.get('/projects/:id/tasks', requireProjectMember, getProjectTasks);

/** POST /api/projects/:id/tasks - Create a new task */
router.post('/projects/:id/tasks', requireProjectMember, validate(createTaskSchema), createTask);

/** POST /api/projects/:id/tasks/bulk - Create multiple tasks (AI backlog) */
router.post('/projects/:id/tasks/bulk', requireProjectMember, createBulkTasks);

/** PATCH /api/projects/:id/tasks/reorder - Batch reorder tasks (drag-and-drop) */
router.patch('/projects/:id/tasks/reorder', requireProjectMember, validate(reorderTasksSchema), reorderTasks);

/** PATCH /api/tasks/:id - Update a single task */
router.patch('/tasks/:id', updateTask);

/** DELETE /api/tasks/:id - Delete a task */
router.delete('/tasks/:id', deleteTask);

export default router;
