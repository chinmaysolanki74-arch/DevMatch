/**
 * AWS S3 Service
 * ================
 * Handles all S3 operations: presigned URL generation, file listing, deletion.
 *
 * Architecture Decision: Browser Direct Upload via Presigned URLs
 * ──────────────────────────────────────────────────────────────────
 * Instead of uploading files through our Express server (which would consume
 * bandwidth and memory), we generate short-lived presigned URLs that allow
 * the browser to upload directly to S3. This is:
 * - More scalable (server doesn't handle file bytes)
 * - Faster (direct connection to S3 edge locations)
 * - Cheaper (no EC2/server bandwidth costs)
 *
 * Flow: Client → Server (get presigned URL) → Client → S3 (direct upload)
 */

import { PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client } from '../config/s3.js';
import { env } from '../config/env.js';
import { randomUUID } from 'crypto';
import { logger } from '../utils/logger.js';
import { ApiError } from '../utils/ApiError.js';

/** Presigned URL expiration time in seconds (5 minutes) */
const PRESIGNED_URL_EXPIRY = 300;

/** Maximum file size (10 MB) */
const MAX_FILE_SIZE = 10 * 1024 * 1024;

/** Allowed MIME types for uploads */
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'application/zip',
  'application/x-zip-compressed',
  'text/plain',
  'text/markdown',
];

export class S3Service {
  /**
   * Generate a presigned PUT URL for direct browser upload to S3.
   * @param {Object} params
   * @param {string} params.fileName - Original file name
   * @param {string} params.fileType - MIME type of the file
   * @param {string} params.projectId - Project ID for organizing files
   * @returns {Object} { uploadUrl, key, publicUrl }
   */
  static async getPresignedUploadUrl({ fileName, fileType, projectId }) {
    // Validate file type
    if (!ALLOWED_MIME_TYPES.includes(fileType)) {
      throw ApiError.badRequest(
        `File type '${fileType}' is not allowed. Supported: ${ALLOWED_MIME_TYPES.join(', ')}`
      );
    }

    // Generate a unique key to prevent naming collisions
    // Format: projects/{projectId}/{uuid}-{sanitized-filename}
    const sanitizedName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const key = `projects/${projectId}/${randomUUID()}-${sanitizedName}`;

    // Create the S3 PUT command
    const command = new PutObjectCommand({
      Bucket: env.AWS_S3_BUCKET,
      Key: key,
      ContentType: fileType,
    });

    // Generate the presigned URL (expires in 5 minutes)
    const uploadUrl = await getSignedUrl(s3Client, command, {
      expiresIn: PRESIGNED_URL_EXPIRY,
    });

    // Construct the public URL for after upload
    const publicUrl = `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${key}`;

    logger.debug(`[S3] Generated presigned URL for: ${key}`);

    return {
      uploadUrl,
      key,
      publicUrl,
    };
  }

  /**
   * Delete a file from S3.
   * @param {string} key - S3 object key to delete
   */
  static async deleteFile(key) {
    try {
      const command = new DeleteObjectCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: key,
      });

      await s3Client.send(command);
      logger.info(`[S3] Deleted file: ${key}`);
    } catch (error) {
      logger.error(`[S3] Failed to delete file: ${key}`, error);
      throw new ApiError(500, 'Failed to delete file from storage');
    }
  }

  /**
   * List all files for a specific project.
   * @param {string} projectId - Project ID to list files for
   * @returns {Array} Array of file objects with key, size, lastModified, url
   */
  static async listProjectFiles(projectId) {
    try {
      const command = new ListObjectsV2Command({
        Bucket: env.AWS_S3_BUCKET,
        Prefix: `projects/${projectId}/`,
      });

      const response = await s3Client.send(command);

      // Map S3 objects to a cleaner format for the frontend
      return (response.Contents || []).map((obj) => ({
        key: obj.Key,
        fileName: obj.Key.split('/').pop().replace(/^[a-f0-9-]+-/, ''), // Strip UUID prefix
        size: obj.Size,
        lastModified: obj.LastModified,
        url: `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${obj.Key}`,
      }));
    } catch (error) {
      logger.error(`[S3] Failed to list files for project: ${projectId}`, error);
      throw new ApiError(500, 'Failed to retrieve file list');
    }
  }
}
