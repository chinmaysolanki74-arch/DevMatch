/**
 * Upload Routes
 * ===============
 * File management via AWS S3 presigned URLs.
 * Rate-limited to prevent storage abuse.
 */

import { Router } from 'express';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { getPresignedUrl, getProjectFiles, deleteFile } from '../controllers/upload.controller.js';
import { requireAuth, requireProjectMember } from '../middleware/auth.middleware.js';
import { uploadRateLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

// Mock S3 direct upload (no auth header since presigned URLs use query params)
/** PUT /api/upload/local-put - Local mock for S3 direct upload */
router.put('/local-put', express.raw({ type: '*/*', limit: '50mb' }), async (req, res) => {
  try {
    const { key } = req.query;
    if (!key) return res.status(400).send('Missing key');
    
    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    const filePath = path.join(uploadsDir, key.replace(/\//g, '_'));
    fs.writeFileSync(filePath, req.body);
    res.status(200).send('OK');
  } catch (error) {
    console.error('Local upload error:', error);
    res.status(500).send('Upload failed');
  }
});

// All other upload routes require authentication
router.use(requireAuth);

/** POST /api/upload/presigned-url - Get a presigned URL for S3 upload */
router.post('/presigned-url', uploadRateLimiter, getPresignedUrl);

/** GET /api/upload/files/:projectId - List project files */
router.get('/files/:projectId', requireProjectMember, getProjectFiles);

/** DELETE /api/upload/files - Delete a file from S3 */
router.delete('/files', deleteFile);

export default router;
