/**
 * AWS S3 Client Configuration
 * =============================
 * Initializes the S3 client using AWS SDK v3.
 * Used for generating presigned URLs and managing file operations.
 */

import { S3Client } from '@aws-sdk/client-s3';
import { env } from './env.js';

/**
 * AWS S3 client instance configured with credentials from env.
 * All S3 operations (presigned URLs, delete, list) use this client.
 */
export const s3Client = new S3Client({
  region: env.AWS_REGION,
  credentials: {
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
  },
});
