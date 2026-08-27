'use client';

import React from 'react';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import {
  FolderLock,
  FileText,
  Download,
  Trash2,
  Sparkles,
  FileArchive,
  Image as ImageIcon,
} from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';

export interface ResourceItem {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  fileUrl?: string;
  createdAt: string;
}

interface ResourceVaultProps {
  courseId: string;
  resources: ResourceItem[];
}

export function ResourceVault({ courseId, resources }: ResourceVaultProps) {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: async (resourceId: string) => {
      const res = await fetch(`/api/academics/resources/${resourceId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete resource');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course', courseId] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (mime: string) => {
    if (mime.includes('image')) return <ImageIcon className="w-4 h-4 text-emerald-400" />;
    if (mime.includes('zip')) return <FileArchive className="w-4 h-4 text-amber-400" />;
    return <FileText className="w-4 h-4 text-blue-400" />;
  };

  return (
    <div className="p-6 rounded-2xl border border-border bg-card/70 backdrop-blur-xl shadow-xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border/50">
        <div className="flex items-center gap-2">
          <FolderLock className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground tracking-tight">
            Encrypted Resource Vault (S3 Pre-Signed)
          </h3>
        </div>
        <span className="text-xs font-mono text-muted-foreground">
          {resources.length} files attached
        </span>
      </div>

      {/* 25MB S3 Drag & Drop Dropzone */}
      <FileDropzone
        courseId={courseId}
        onUploadSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['course', courseId] });
          queryClient.invalidateQueries({ queryKey: ['courses'] });
        }}
      />

      {/* Uploaded Files Repository */}
      <div className="space-y-2.5 pt-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Course Materials & Attachments
        </h4>

        {resources.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-border/70 rounded-2xl bg-card/30">
            <Sparkles className="w-6 h-6 text-muted-foreground/60 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">
              No files in the vault yet. Drag and drop course PDFs, problem sets, or code archives above.
            </p>
          </div>
        ) : (
          resources.map((res) => (
            <div
              key={res.id}
              className="flex items-center justify-between p-3.5 rounded-xl border border-border/60 bg-background/50 backdrop-blur-sm group hover:border-primary/40 transition-all"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-lg bg-muted/60 flex items-center justify-center shrink-0">
                  {getFileIcon(res.mimeType)}
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-semibold text-foreground truncate">
                    {res.fileName}
                  </h4>
                  <p className="text-[10px] font-mono text-muted-foreground">
                    {formatFileSize(res.fileSize)} • {res.mimeType}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0 ml-3">
                {res.fileUrl && (
                  <a
                    href={res.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    title="Download / View"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => deleteMutation.mutate(res.id)}
                  disabled={deleteMutation.isPending}
                  className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors opacity-0 group-hover:opacity-100"
                  title="Delete File"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
