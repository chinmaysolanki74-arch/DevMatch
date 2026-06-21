/**
 * Task Controller
 * =================
 * CRUD and reorder operations for Kanban board tasks.
 * Tasks belong to a project and have status/order for column positioning.
 * The reorder endpoint is critical for drag-and-drop functionality.
 */

import Task from '../models/Task.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/projects/:id/tasks
 * Get all tasks for a project, grouped by status and ordered.
 * This powers the Kanban board view.
 */
export const getProjectTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ project: req.params.id })
    .populate('assignee', 'name avatar')
    .sort({ status: 1, order: 1 })
    .lean();

  res.status(200).json(new ApiResponse(200, tasks));
});

/**
 * POST /api/projects/:id/tasks
 * Create a new task in a project.
 * Auto-assigns order based on existing tasks in the target column.
 */
export const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, assignee, labels, dueDate } = req.body;
  const projectId = req.params.id;

  // Calculate the next order value for the target column
  const lastTask = await Task.findOne({ project: projectId, status: status || 'backlog' })
    .sort({ order: -1 })
    .select('order');

  const order = lastTask ? lastTask.order + 1 : 0;

  const task = await Task.create({
    title,
    description,
    status: status || 'backlog',
    priority,
    assignee,
    project: projectId,
    order,
    labels,
    dueDate,
  });

  const populated = await Task.findById(task._id).populate('assignee', 'name avatar');

  res.status(201).json(new ApiResponse(201, populated, 'Task created successfully'));
});

/**
 * PATCH /api/tasks/:id
 * Update a single task (title, description, status, priority, assignee, etc.)
 * Used for editing task details from the task detail sheet.
 */
export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw ApiError.notFound('Task not found');
  }

  // Ensure the task belongs to a project the user is a member of
  // (project membership already checked by middleware on project routes)

  const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('assignee', 'name avatar');

  res.status(200).json(new ApiResponse(200, updatedTask, 'Task updated successfully'));
});

/**
 * DELETE /api/tasks/:id
 * Delete a task from the project board.
 */
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw ApiError.notFound('Task not found');
  }

  await Task.findByIdAndDelete(req.params.id);

  res.status(200).json(new ApiResponse(200, null, 'Task deleted successfully'));
});

/**
 * PATCH /api/projects/:id/tasks/reorder
 * Batch update task positions after drag-and-drop.
 * Accepts an array of { _id, status, order } objects.
 *
 * This is the CRITICAL endpoint for Kanban drag-and-drop.
 * It uses bulkWrite for efficient batch updates in a single DB operation.
 */
export const reorderTasks = asyncHandler(async (req, res) => {
  const { tasks } = req.body;

  if (!tasks || tasks.length === 0) {
    throw ApiError.badRequest('Tasks array is required for reorder');
  }

  // Build bulk write operations for efficient batch update
  const bulkOps = tasks.map((task) => ({
    updateOne: {
      filter: { _id: task._id, project: req.params.id },
      update: { $set: { status: task.status, order: task.order } },
    },
  }));

  const result = await Task.bulkWrite(bulkOps);

  res.status(200).json(
    new ApiResponse(200, { modifiedCount: result.modifiedCount }, 'Tasks reordered successfully')
  );
});

/**
 * POST /api/projects/:id/tasks/bulk
 * Create multiple tasks at once (used by AI backlog generation).
 * Accepts an array of task objects and creates them with sequential ordering.
 */
export const createBulkTasks = asyncHandler(async (req, res) => {
  const { tasks } = req.body;
  const projectId = req.params.id;

  if (!tasks || tasks.length === 0) {
    throw ApiError.badRequest('Tasks array is required');
  }

  // Get the current max order in backlog to append after existing tasks
  const lastTask = await Task.findOne({ project: projectId, status: 'backlog' })
    .sort({ order: -1 })
    .select('order');

  const startOrder = lastTask ? lastTask.order + 1 : 0;

  // Prepare tasks with project reference and sequential ordering
  const tasksToCreate = tasks.map((task, index) => ({
    title: task.title,
    description: task.description || '',
    status: 'backlog',
    priority: task.priority || 'medium',
    labels: task.labels || [],
    project: projectId,
    order: startOrder + index,
    isAIGenerated: true,
  }));

  const createdTasks = await Task.insertMany(tasksToCreate);

  res.status(201).json(
    new ApiResponse(201, createdTasks, `${createdTasks.length} tasks generated and added to backlog`)
  );
});
