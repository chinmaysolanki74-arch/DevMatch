/**
 * Files Page
 * ============
 * Project file management with S3 direct upload.
 */

import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useFileUpload } from '@/hooks/useFileUpload';
import { uploadService } from '@/services/upload.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, File, Trash2, Download, Loader2 } from 'lucide-react';
import { useState, useRef } from 'react';

export default function FilesPage() {
  const { id: projectId } = useParams();
  const { uploadFile, isUploading, progress } = useFileUpload(projectId);
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  // Fetch project files
  const { data, isLoading } = useQuery({
    queryKey: ['files', projectId],
    queryFn: () => uploadService.getProjectFiles(projectId),
  });

  const files = data?.data || [];

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadFile(file);
      queryClient.invalidateQueries({ queryKey: ['files', projectId] });
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await uploadFile(file);
      queryClient.invalidateQueries({ queryKey: ['files', projectId] });
    }
  };

  const handleDelete = async (key) => {
    if (confirm('Are you sure you want to delete this file?')) {
      await uploadService.deleteFile(key);
      queryClient.invalidateQueries({ queryKey: ['files', projectId] });
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold">Project Files</h1>

      {/* Upload Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
          dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
        }`}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileSelect}
        />
        {isUploading ? (
          <div className="flex flex-col items-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-sm text-muted-foreground">Uploading... {progress}%</p>
          </div>
        ) : (
          <>
            <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm font-medium">Drop files here or click to upload</p>
            <p className="text-xs text-muted-foreground mt-1">
              Supports images, PDFs, ZIPs (max 10MB)
            </p>
          </>
        )}
      </div>

      {/* File List */}
      <div className="space-y-2">
        {files.length === 0 && !isLoading && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No files uploaded yet
            </CardContent>
          </Card>
        )}
        {files.map((file) => (
          <Card key={file.key}>
            <CardContent className="p-4 flex items-center gap-4">
              <File className="h-8 w-8 text-muted-foreground flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{file.fileName}</p>
                <p className="text-xs text-muted-foreground">
                  {formatSize(file.size)} • {new Date(file.lastModified).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                <a href={file.url} target="_blank" rel="noopener noreferrer">
                  <Button variant="ghost" size="icon">
                    <Download className="h-4 w-4" />
                  </Button>
                </a>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(file.key)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
