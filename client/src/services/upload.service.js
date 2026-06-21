/**
 * Upload Service
 * ================
 * API calls for S3 file management (presigned URLs).
 */

import api from './api';

export const uploadService = {
  /** Get a presigned URL for direct S3 upload */
  getPresignedUrl: ({ fileName, fileType, projectId }) =>
    api.post('/upload/presigned-url', { fileName, fileType, projectId }),

  /** List all files for a project */
  getProjectFiles: (projectId) => api.get(`/upload/files/${projectId}`),

  /** Delete a file by its S3 key */
  deleteFile: (key) => api.delete('/upload/files', { data: { key } }),
};
