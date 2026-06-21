/**
 * Upload Routes
 * ===============
 * File management via AWS S3 presigned URLs.
 * Rate-limited to prevent storage abuse.
 */

import { Router } from 'express';
import { getPresignedUrl, getProjectFiles, deleteFile } from '../controllers/upload.controller.js';
import { requireAuth, requireProjectMember } from '../middleware/auth.middleware.js';
import { uploadRateLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

// All upload routes require authentication
router.use(requireAuth);

/** POST /api/upload/presigned-url - Get a presigned URL for S3 upload */
router.post('/presigned-url', uploadRateLimiter, getPresignedUrl);

/** GET /api/upload/files/:projectId - List project files */
router.get('/files/:projectId', requireProjectMember, getProjectFiles);

/** DELETE /api/upload/files - Delete a file from S3 */
router.delete('/files', deleteFile);

export default router;
