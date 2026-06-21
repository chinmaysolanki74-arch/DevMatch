/**
 * Task Service
 * ==============
 * API calls for Kanban board task operations.
 */

import api from './api';

export const taskService = {
  /** Get all tasks for a project */
  getByProject: (projectId) => api.get(`/projects/${projectId}/tasks`),

  /** Create a new task in a project */
  create: (projectId, data) => api.post(`/projects/${projectId}/tasks`, data),

  /** Update a task */
  update: (taskId, data) => api.patch(`/tasks/${taskId}`, data),

  /** Delete a task */
  delete: (taskId) => api.delete(`/tasks/${taskId}`),

  /** Batch reorder tasks (drag-and-drop) */
  reorder: (projectId, tasks) =>
    api.patch(`/projects/${projectId}/tasks/reorder`, { tasks }),

  /** Bulk create tasks (from AI backlog generation) */
  bulkCreate: (projectId, tasks) =>
    api.post(`/projects/${projectId}/tasks/bulk`, { tasks }),
};
