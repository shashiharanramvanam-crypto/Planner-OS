'use client';

import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import DOMPurify from 'isomorphic-dompurify';
import { FileText, Eye, Edit3, Save, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NotesEditorProps {
  courseId: string;
  initialNotes: string | null;
}

export function NotesEditor({ courseId, initialNotes }: NotesEditorProps) {
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState(initialNotes || '');
  const [mode, setMode] = useState<'EDIT' | 'PREVIEW'>('EDIT');
  const [isSaved, setIsSaved] = useState(false);

  const saveMutation = useMutation({
    mutationFn: async (updatedNotes: string) => {
      const res = await fetch(`/api/academics/courses/${courseId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: updatedNotes }),
      });
      if (!res.ok) throw new Error('Failed to save lecture notes');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course', courseId] });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    },
  });

  const handleSave = () => {
    saveMutation.mutate(notes);
  };

  // Convert basic markdown to sanitized HTML with DOMPurify
  const renderSanitizedMarkdown = (raw: string): string => {
    let formatted = raw
      .replace(/^### (.*$)/gim, '<h3 class="text-sm font-bold mt-3 mb-1 text-primary">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="text-base font-bold mt-4 mb-2 text-foreground">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 class="text-lg font-extrabold mt-5 mb-2 text-foreground">$1</h1>')
      .replace(/^\> (.*$)/gim, '<blockquote class="border-l-2 border-primary pl-3 my-2 text-xs italic text-muted-foreground">$1</blockquote>')
      .replace(/\*\*(.*)\*\*/gim, '<strong class="font-bold text-foreground">$1</strong>')
      .replace(/\*(.*)\*/gim, '<em class="italic text-foreground">$1</em>')
      .replace(/`([^`]+)`/gim, '<code class="px-1.5 py-0.5 rounded bg-muted font-mono text-[11px] text-primary">$1</code>')
      .replace(/^- (.*$)/gim, '<li class="ml-4 list-disc text-xs text-muted-foreground">$1</li>')
      .replace(/\n/gim, '<br />');

    return DOMPurify.sanitize(formatted, {
      ALLOWED_TAGS: [
        'b', 'i', 'em', 'strong', 'a', 'p', 'h1', 'h2', 'h3',
        'ul', 'ol', 'li', 'code', 'pre', 'blockquote', 'hr', 'br', 'span'
      ],
      ALLOWED_ATTR: ['href', 'target', 'rel', 'class'],
    });
  };

  return (
    <div className="p-6 rounded-2xl border border-border bg-card/70 backdrop-blur-xl shadow-xl space-y-4">
      {/* Controls Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-border/50">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground tracking-tight">
            Markdown Syllabus & Lecture Notes
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-muted/50 p-0.5 rounded-lg border border-border/50 text-xs">
            <button
              type="button"
              onClick={() => setMode('EDIT')}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium text-[11px] transition-all',
                mode === 'EDIT'
                  ? 'bg-card text-foreground shadow-sm font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Edit3 className="w-3 h-3" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setMode('PREVIEW')}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium text-[11px] transition-all',
                mode === 'PREVIEW'
                  ? 'bg-card text-foreground shadow-sm font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Eye className="w-3 h-3" />
              Preview
            </button>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 disabled:opacity-50 transition-all shadow-sm"
          >
            {saveMutation.isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isSaved ? (
              <Check className="w-3.5 h-3.5 text-emerald-300" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{isSaved ? 'Saved' : 'Save Notes'}</span>
          </button>
        </div>
      </div>

      {/* Editor & Preview Workspace */}
      <div className="min-h-[300px]">
        {mode === 'EDIT' ? (
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="# Course Syllabus & Lecture Notes\n\n- Key Concepts\n- Exam Dates\n- Lab Instructions..."
            className="w-full min-h-[300px] p-4 bg-background/50 border border-border rounded-xl font-mono text-xs sm:text-sm text-foreground focus:outline-none focus:border-primary resize-y leading-relaxed"
            spellCheck={false}
          />
        ) : (
          <div
            className="w-full min-h-[300px] p-4 bg-background/50 border border-border rounded-xl leading-relaxed text-foreground"
            dangerouslySetInnerHTML={{ __html: renderSanitizedMarkdown(notes) }}
          />
        )}
      </div>
    </div>
  );
}
