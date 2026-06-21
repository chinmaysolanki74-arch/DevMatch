/**
 * Upload Controller
 * ===================
 * Handles file management via AWS S3 presigned URLs.
 * The server never touches file bytes - it only generates secure URLs
 * for the browser to upload directly to S3.
 */

import { S3Service } from '../services/s3.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * POST /api/upload/presigned-url
 * Generate a presigned PUT URL for direct browser-to-S3 upload.
 * Returns the upload URL, S3 key, and the final public URL.
 */
export const getPresignedUrl = asyncHandler(async (req, res) => {
  const { fileName, fileType, projectId } = req.body;

  if (!fileName || !fileType || !projectId) {
    throw ApiError.badRequest('fileName, fileType, and projectId are required');
  }

  const result = await S3Service.getPresignedUploadUrl({
    fileName,
    fileType,
    projectId,
  });

  res.status(200).json(
    new ApiResponse(200, result, 'Presigned URL generated successfully')
  );
});

/**
 * GET /api/upload/files/:projectId
 * List all files for a specific project stored in S3.
 */
export const getProjectFiles = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  const files = await S3Service.listProjectFiles(projectId);

  res.status(200).json(new ApiResponse(200, files, `Found ${files.length} files`));
});

/**
 * DELETE /api/upload/files
 * Delete a file from S3 by its key.
 */
export const deleteFile = asyncHandler(async (req, res) => {
  const { key } = req.body;

  if (!key) {
    throw ApiError.badRequest('File key is required for deletion');
  }

  await S3Service.deleteFile(key);

  res.status(200).json(new ApiResponse(200, null, 'File deleted successfully'));
});
