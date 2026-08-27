'use client';

import React from 'react';
import {
  CheckCircle2,
  CircleDot,
  Clock,
  AlertTriangle,
  Trash2,
  BookOpen,
  GitBranch,
} from 'lucide-react';
import { DailyTaskEntity, TaskStatus } from '@/types';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: DailyTaskEntity;
  onStatusToggle: (taskId: string, newStatus: TaskStatus) => void;
  onDelete: (taskId: string) => void;
}

export function TaskCard({ task, onStatusToggle, onDelete }: TaskCardProps) {
  const getNextStatus = (current: TaskStatus): TaskStatus => {
    if (current === 'NOT_STARTED') return 'IN_PROGRESS';
    if (current === 'IN_PROGRESS') return 'COMPLETED';
    return 'NOT_STARTED';
  };

  const handleToggle = () => {
    const next = getNextStatus(task.status);
    onStatusToggle(task.id, next);
  };

  return (
    <div
      className={cn(
        'group relative p-4 rounded-xl border transition-all duration-200 backdrop-blur-md shadow-sm',
        task.isOverdue
          ? 'bg-red-500/10 border-red-500/70 hover:bg-red-500/15 text-foreground'
          : task.status === 'COMPLETED'
          ? 'bg-card/40 border-border/40 opacity-75'
          : 'bg-card/70 border-border hover:border-primary/50'
      )}
    >
      {/* Overdue Banner */}
      {task.isOverdue && (
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-red-500 mb-2 font-mono">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Overdue Rollover #{task.rolloverCount} — Urgent Priority</span>
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        {/* Status Toggle Button & Title */}
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <button
            type="button"
            onClick={handleToggle}
            className="mt-0.5 p-0.5 rounded-full hover:scale-110 transition-transform focus:outline-none shrink-0"
            title={`Status: ${task.status}. Click to cycle.`}
          >
            {task.status === 'COMPLETED' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-500/20" />
            ) : task.status === 'IN_PROGRESS' ? (
              <Clock className="w-5 h-5 text-amber-500 animate-spin" />
            ) : (
              <CircleDot className="w-5 h-5 text-muted-foreground hover:text-primary" />
            )}
          </button>

          <div className="space-y-1 min-w-0 flex-1">
            <h4
              className={cn(
                'text-sm font-semibold tracking-tight transition-all',
                task.status === 'COMPLETED'
                  ? 'line-through text-muted-foreground'
                  : 'text-foreground'
              )}
            >
              {task.title}
            </h4>

            {task.description && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {task.description}
              </p>
            )}

            {/* Metadata Tags */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
              {/* Time block */}
              {(task.timeBlockStart || task.timeBlockEnd) && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-muted/60 text-muted-foreground font-mono">
                  <Clock className="w-3 h-3" />
                  {task.timeBlockStart || '??:??'} - {task.timeBlockEnd || '??:??'}
                </span>
              )}

              {/* Quantitative Hours */}
              {task.quantitativeHrs > 0 && (
                <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-mono font-medium">
                  {task.quantitativeHrs}h
                </span>
              )}

              {/* Priority badge */}
              <span
                className={cn(
                  'px-2 py-0.5 rounded font-mono font-semibold uppercase text-[10px]',
                  task.priority === 'HIGH'
                    ? 'bg-red-500/20 text-red-400'
                    : task.priority === 'MEDIUM'
                    ? 'bg-amber-500/20 text-amber-400'
                    : 'bg-emerald-500/20 text-emerald-400'
                )}
              >
                {task.priority}
              </span>

              {/* Linked Course */}
              {task.linkedCourse && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-mono">
                  <BookOpen className="w-3 h-3" />
                  {task.linkedCourse.code}
                </span>
              )}

              {/* Linked Milestones */}
              {task.linkedMilestones && task.linkedMilestones.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 font-mono">
                  <GitBranch className="w-3 h-3" />
                  Milestone Sync
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Delete action */}
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all shrink-0"
          title="Delete task"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
