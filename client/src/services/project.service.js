/**
 * Project Service
 * =================
 * API calls for project CRUD and team management.
 */

import api from './api';

export const projectService = {
  /** Get all projects the user is a member of */
  getAll: () => api.get('/projects'),

  /** Get a single project by ID */
  getById: (id) => api.get(`/projects/${id}`),

  /** Create a new project */
  create: (data) => api.post('/projects', data),

  /** Update a project */
  update: (id, data) => api.patch(`/projects/${id}`, data),

  /** Delete a project */
  delete: (id) => api.delete(`/projects/${id}`),

  /** Join a project via invite code */
  join: (inviteCode) => api.post('/projects/join', { inviteCode }),
};
