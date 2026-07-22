import fs from 'fs';
import path from 'path';

export const S3Service = {
  getPresignedUploadUrl: async ({ fileName, fileType, projectId, userId }) => {
    const key = `projects/${projectId}/${Date.now()}-${fileName.replace(/\s+/g, '-')}`;
    // Using an env variable or localhost fallback
    const baseUrl = process.env.SERVER_URL || 'http://localhost:5002';
    const uploadUrl = `${baseUrl}/api/upload/local-put?key=${encodeURIComponent(key)}`;
    const publicUrl = `${baseUrl}/uploads/${encodeURIComponent(key.replace(/\//g, '_'))}`;
    
    return { uploadUrl, key, publicUrl };
  },

  deleteFile: async (key) => {
    const uploadsDir = path.join(process.cwd(), 'uploads');
    const filePath = path.join(uploadsDir, key.replace(/\//g, '_'));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  },

  listProjectFiles: async (projectId) => {
    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) return [];
    
    const files = fs.readdirSync(uploadsDir);
    const prefix = `projects_${projectId}_`;
    
    return files
      .filter(f => f.startsWith(prefix))
      .map(f => ({
        key: f,
        url: `${process.env.SERVER_URL || 'http://localhost:5002'}/uploads/${encodeURIComponent(f)}`,
        name: f.split('-').slice(1).join('-'),
        size: 0,
        uploadedAt: new Date(),
      }));
  }
};
