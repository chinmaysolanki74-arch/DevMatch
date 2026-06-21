/**
 * AI Service
 * ============
 * API calls for AI-powered features (Gemini integration).
 */

import api from './api';

export const aiService = {
  /** Generate hackathon project ideas */
  generateIdeas: (data) => api.post('/ai/generate-ideas', data),

  /** Get AI team formation suggestions */
  formTeam: (projectId) => api.post('/ai/form-team', { projectId }),

  /** Generate task backlog for a project */
  generateBacklog: (projectId) => api.post('/ai/generate-backlog', { projectId }),

  /** Get AI mentor response */
  getMentorResponse: (question, projectId) =>
    api.post('/ai/mentor', { question, projectId }),
};
