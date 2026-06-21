/**
 * User Service
 * ==============
 * API calls for user profile operations.
 */

import api from './api';

export const userService = {
  /** Get current user's profile */
  getMe: () => api.get('/users/me'),

  /** Update current user's profile */
  updateMe: (data) => api.patch('/users/me', data),

  /** Search users by skills */
  searchBySkills: (skills) => api.get(`/users/search?skills=${skills.join(',')}`),
};
