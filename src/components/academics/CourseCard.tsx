'use client';

import React from 'react';
import Link from 'next/link';
import {
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  FileText,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CourseListItem {
  id: string;
  code: string;
  title: string;
  targetGrade: string | null;
  notes: string | null;
  totalObjectives: number;
  completedObjectives: number;
  progressPct: number;
  resourceCount: number;
  taskCount: number;
}

interface CourseCardProps {
  course: CourseListItem;
}

export function CourseCard({ course }: CourseCardProps) {
  return (
    <div className="group relative p-6 rounded-2xl border border-border bg-card/70 backdrop-blur-xl shadow-xl hover:border-primary/50 transition-all duration-300 flex flex-col justify-between space-y-5">
      {/* Header with Code and Target Grade */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-mono font-bold">
            <GraduationCap className="w-3.5 h-3.5" />
            {course.code}
          </div>
          <h3 className="text-lg font-bold text-foreground tracking-tight group-hover:text-primary transition-colors">
            {course.title}
          </h3>
        </div>

        {course.targetGrade && (
          <div className="text-right">
            <div className="text-[10px] uppercase font-semibold text-muted-foreground">
              Target
            </div>
            <div className="text-sm font-mono font-extrabold text-foreground">
              {course.targetGrade}
            </div>
          </div>
        )}
      </div>

      {/* Progress Metric */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-muted-foreground">Syllabus Completion</span>
          <span className="font-bold text-foreground">{course.progressPct}%</span>
        </div>
        <div className="h-2 w-full bg-muted/60 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-primary/80 rounded-full transition-all duration-500"
            style={{ width: `${course.progressPct}%` }}
          />
        </div>
      </div>

      {/* Metrics Badges */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/50 text-center">
        <div className="p-2 rounded-lg bg-background/50 border border-border/40">
          <div className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            <span>Goals</span>
          </div>
          <p className="text-xs font-mono font-bold text-foreground mt-0.5">
            {course.completedObjectives}/{course.totalObjectives}
          </p>
        </div>

        <div className="p-2 rounded-lg bg-background/50 border border-border/40">
          <div className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
            <FileText className="w-3 h-3 text-blue-400" />
            <span>Vault</span>
          </div>
          <p className="text-xs font-mono font-bold text-foreground mt-0.5">
            {course.resourceCount} files
          </p>
        </div>

        <div className="p-2 rounded-lg bg-background/50 border border-border/40">
          <div className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
            <Clock className="w-3 h-3 text-purple-400" />
            <span>Tasks</span>
          </div>
          <p className="text-xs font-mono font-bold text-foreground mt-0.5">
            {course.taskCount} active
          </p>
        </div>
      </div>

      {/* Enter Workspace Action */}
      <Link
        href={`/academics/${course.id}`}
        className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-muted/60 hover:bg-primary hover:text-primary-foreground text-foreground font-semibold text-xs transition-all group/btn shadow-sm"
      >
        <span>Open Course Workspace</span>
        <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
      </Link>
    </div>
  );
}
