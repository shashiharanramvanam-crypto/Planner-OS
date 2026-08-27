'use client';

import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Circle,
  Calendar,
  Plus,
  Target,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ObjectiveItem {
  id: string;
  title: string;
  isCompleted: boolean;
  dueDate: string | null;
}

interface CourseObjectivesProps {
  courseId: string;
  objectives: ObjectiveItem[];
}

export function CourseObjectives({
  courseId,
  objectives,
}: CourseObjectivesProps) {
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');

  const toggleMutation = useMutation({
    mutationFn: async ({
      objectiveId,
      isCompleted,
    }: {
      objectiveId: string;
      isCompleted: boolean;
    }) => {
      const res = await fetch(`/api/academics/objectives/${objectiveId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted }),
      });
      if (!res.ok) throw new Error('Failed to toggle objective');
      return res.json();
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['course', courseId] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (newObj: {
      courseId: string;
      title: string;
      dueDate?: string;
    }) => {
      const res = await fetch('/api/academics/objectives', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newObj),
      });
      if (!res.ok) throw new Error('Failed to create objective');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course', courseId] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setTitle('');
      setDueDate('');
      setIsAdding(false);
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    createMutation.mutate({
      courseId,
      title: title.trim(),
      dueDate: dueDate || undefined,
    });
  };

  const completedCount = objectives.filter((o) => o.isCompleted).length;
  const totalCount = objectives.length;
  const progressPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="p-6 rounded-2xl border border-border bg-card/70 backdrop-blur-xl shadow-xl space-y-5">
      {/* Header with Progress Metric */}
      <div className="flex items-center justify-between pb-3 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground tracking-tight">
            Course Objectives & Exam Milestones
          </h3>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="text-muted-foreground">
            {completedCount}/{totalCount} Completed
          </span>
          <span className="font-bold text-primary">{progressPct}%</span>
          <button
            type="button"
            onClick={() => setIsAdding(!isAdding)}
            className="p-1 rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            title="Add Objective"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inline Add Objective Form */}
      {isAdding && (
        <form
          onSubmit={handleCreate}
          className="p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-3 animate-in fade-in"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Objective title (e.g. Submit Lab 2 or Midterm Preparation)"
            className="w-full px-3 py-2 text-xs bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"
            autoFocus
          />
          <div className="flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground text-[11px]">Due Date:</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="px-2 py-1 bg-background border border-border rounded-md text-foreground"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-3 py-1 text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="px-3 py-1 rounded-md bg-primary text-primary-foreground font-semibold"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Objectives Checklist */}
      <div className="space-y-2">
        {objectives.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-border/70 rounded-2xl bg-card/30">
            <Sparkles className="w-6 h-6 text-muted-foreground/60 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">
              No course objectives configured yet. Click + to add exam dates and lab deadlines.
            </p>
          </div>
        ) : (
          objectives.map((obj) => (
            <div
              key={obj.id}
              onClick={() =>
                toggleMutation.mutate({
                  objectiveId: obj.id,
                  isCompleted: !obj.isCompleted,
                })
              }
              className={cn(
                'flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer backdrop-blur-sm group',
                obj.isCompleted
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-foreground'
                  : 'bg-background/60 border-border hover:border-primary/40'
              )}
            >
              <div className="flex items-center gap-3">
                {obj.isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0" />
                )}
                <span
                  className={cn(
                    'text-xs font-medium tracking-tight transition-all',
                    obj.isCompleted
                      ? 'line-through text-muted-foreground'
                      : 'text-foreground'
                  )}
                >
                  {obj.title}
                </span>
              </div>

              {obj.dueDate && (
                <div className="flex items-center gap-1 text-[11px] font-mono text-muted-foreground">
                  <Calendar className="w-3 h-3" />
                  <span>{new Date(obj.dueDate).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
