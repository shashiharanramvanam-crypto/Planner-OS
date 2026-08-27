'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  GraduationCap,
  Target,
  FileText,
  FolderLock,
  Sparkles,
} from 'lucide-react';
import { CourseObjectives } from '@/components/academics/CourseObjectives';
import { NotesEditor } from '@/components/academics/NotesEditor';
import { ResourceVault } from '@/components/academics/ResourceVault';
import { cn } from '@/lib/utils';

interface CourseDetail {
  id: string;
  code: string;
  title: string;
  targetGrade: string | null;
  notes: string | null;
  objectives: Array<{
    id: string;
    title: string;
    isCompleted: boolean;
    dueDate: string | null;
  }>;
  resources: Array<{
    id: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    fileUrl: string;
    createdAt: string;
  }>;
}

type TabKey = 'OBJECTIVES' | 'NOTES' | 'VAULT';

export default function CourseWorkspacePage({
  params,
}: {
  params: { courseId: string };
}) {
  const { courseId } = params;
  const [activeTab, setActiveTab] = useState<TabKey>('OBJECTIVES');

  const { data, isLoading } = useQuery<{ course: CourseDetail }>({
    queryKey: ['course', courseId],
    queryFn: async () => {
      const res = await fetch(`/api/academics/courses/${courseId}`);
      if (!res.ok) throw new Error('Failed to fetch course details');
      return res.json();
    },
  });

  const course = data?.course;

  if (isLoading) {
    return (
      <div className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-card/60 rounded-xl" />
        <div className="h-32 bg-card/60 rounded-2xl" />
        <div className="h-96 bg-card/60 rounded-2xl" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex-1 p-8 text-center space-y-4">
        <h2 className="text-xl font-bold text-foreground">Course Not Found</h2>
        <Link
          href="/academics"
          className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Academics Grid
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-8">
      {/* Back Link & Header */}
      <div className="space-y-4">
        <Link
          href="/academics"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Courses</span>
        </Link>

        <div className="p-6 rounded-2xl border border-border bg-card/70 backdrop-blur-xl shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-mono font-bold">
              <GraduationCap className="w-3.5 h-3.5" />
              {course.code}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              {course.title}
            </h1>
          </div>

          {course.targetGrade && (
            <div className="px-4 py-2 rounded-xl bg-background/60 border border-border text-center sm:text-right">
              <div className="text-[10px] uppercase font-semibold text-muted-foreground">
                Target Grade
              </div>
              <div className="text-xl font-mono font-extrabold text-foreground">
                {course.targetGrade}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sub-View Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-border/50 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('OBJECTIVES')}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all',
            activeTab === 'OBJECTIVES'
              ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
          )}
        >
          <Target className="w-3.5 h-3.5" />
          <span>Objectives & Deadlines</span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-black/20 text-inherit">
            {course.objectives.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('NOTES')}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all',
            activeTab === 'NOTES'
              ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
          )}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Lecture Syllabus Notes</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('VAULT')}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all',
            activeTab === 'VAULT'
              ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
          )}
        >
          <FolderLock className="w-3.5 h-3.5" />
          <span>Resource Vault</span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-black/20 text-inherit">
            {course.resources.length}
          </span>
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === 'OBJECTIVES' && (
        <CourseObjectives
          courseId={course.id}
          objectives={course.objectives}
        />
      )}

      {activeTab === 'NOTES' && (
        <NotesEditor
          courseId={course.id}
          initialNotes={course.notes}
        />
      )}

      {activeTab === 'VAULT' && (
        <ResourceVault
          courseId={course.id}
          resources={course.resources}
        />
      )}
    </div>
  );
}
