/**
 * File Upload Hook
 * ==================
 * Handles the S3 presigned URL upload flow:
 * 1. Request presigned URL from backend
 * 2. Upload file directly to S3
 * 3. Return the public URL
 */

import { useState, useCallback } from 'react';
import { uploadService } from '../services/upload.service';

/**
 * @param {string} projectId - Project to upload files for
 * @returns {{ uploadFile, isUploading, progress, error }}
 */
export const useFileUpload = (projectId) => {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  const uploadFile = useCallback(
    async (file) => {
      setIsUploading(true);
      setProgress(0);
      setError(null);

      try {
        // Step 1: Get presigned URL from our backend
        setProgress(20);
        const { data } = await uploadService.getPresignedUrl({
          fileName: file.name,
          fileType: file.type,
          projectId,
        });

        const { uploadUrl, key, publicUrl } = data;

        // Step 2: Upload file directly to S3 using the presigned URL
        setProgress(50);
        const uploadResponse = await fetch(uploadUrl, {
          method: 'PUT',
          body: file,
          headers: {
            'Content-Type': file.type,
          },
        });

        if (!uploadResponse.ok) {
          throw new Error('Failed to upload file to storage');
        }

        setProgress(100);

        // Return the file info for saving in app state
        return { key, publicUrl, fileName: file.name, fileType: file.type, size: file.size };
      } catch (err) {
        const errorMessage = err.message || 'Upload failed';
        setError(errorMessage);
        throw err;
      } finally {
        setIsUploading(false);
      }
    },
    [projectId]
  );

  return { uploadFile, isUploading, progress, error };
};
