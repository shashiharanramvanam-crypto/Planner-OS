'use client';

import React, { useState } from 'react';
import { Plus, CheckSquare, Sparkles, Filter } from 'lucide-react';
import { TaskCard } from './TaskCard';
import { DailyTaskEntity, TaskStatus, Priority } from '@/types';
import { cn } from '@/lib/utils';

interface DailyTaskListProps {
  tasks: DailyTaskEntity[];
  isLoading: boolean;
  selectedDate: string;
  onStatusToggle: (taskId: string, newStatus: TaskStatus) => void;
  onDeleteTask: (taskId: string) => void;
  onCreateTask: (newTask: {
    title: string;
    description?: string;
    priority: Priority;
    quantitativeHrs: number;
    timeBlockStart?: string;
    timeBlockEnd?: string;
    scheduledDate: string;
  }) => void;
}

type FilterTab = 'ALL' | 'ACTIVE' | 'OVERDUE' | 'COMPLETED';

export function DailyTaskList({
  tasks,
  isLoading,
  selectedDate,
  onStatusToggle,
  onDeleteTask,
  onCreateTask,
}: DailyTaskListProps) {
  const [filter, setFilter] = useState<FilterTab>('ALL');
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<Priority>('MEDIUM');
  const [quickHrs, setQuickHrs] = useState(1.0);

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'OVERDUE') return t.isOverdue && t.status !== 'COMPLETED';
    if (filter === 'COMPLETED') return t.status === 'COMPLETED';
    if (filter === 'ACTIVE') return t.status !== 'COMPLETED';
    return true;
  });

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    onCreateTask({
      title: quickTitle.trim(),
      priority: quickPriority,
      quantitativeHrs: quickHrs,
      scheduledDate: selectedDate,
    });

    setQuickTitle('');
    setIsQuickAddOpen(false);
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-border/50">
        <div className="flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground tracking-tight">
            Daily Execution Queue
          </h2>
          <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
            {tasks.length}
          </span>
        </div>

        {/* Filter Tabs & Quick Add Button */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-muted/50 p-0.5 rounded-lg border border-border/50 text-xs">
            {(['ALL', 'ACTIVE', 'OVERDUE', 'COMPLETED'] as FilterTab[]).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={cn(
                    'px-2.5 py-1 rounded-md font-medium transition-all text-[11px]',
                    filter === tab
                      ? 'bg-card text-foreground shadow-sm font-semibold'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {tab}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsQuickAddOpen(!isQuickAddOpen)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-all shadow-sm shadow-primary/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Quick Add Inline Drawer */}
      {isQuickAddOpen && (
        <form
          onSubmit={handleQuickAdd}
          className="p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-3 animate-in fade-in duration-150"
        >
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="What needs to get done today?"
            autoFocus
            className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
          />

          <div className="flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <select
                value={quickPriority}
                onChange={(e) => setQuickPriority(e.target.value as Priority)}
                className="px-2 py-1 bg-background border border-border rounded-md text-foreground focus:outline-none"
              >
                <option value="LOW">Low Priority</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="HIGH">High Priority</option>
              </select>

              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={quickHrs}
                  onChange={(e) => setQuickHrs(parseFloat(e.target.value) || 0)}
                  className="w-16 px-2 py-1 bg-background border border-border rounded-md text-foreground font-mono"
                />
                <span className="text-muted-foreground">hrs</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsQuickAddOpen(false)}
                className="px-3 py-1 text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 rounded-md bg-primary text-primary-foreground font-semibold"
              >
                Create
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Vertical Task Column */}
      <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 rounded-xl border border-border/50 bg-card/40 animate-pulse"
              />
            ))}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-border/70 rounded-2xl bg-card/30">
            <Sparkles className="w-8 h-8 text-muted-foreground/60 mb-2" />
            <h4 className="text-sm font-semibold text-foreground">
              No tasks found
            </h4>
            <p className="text-xs text-muted-foreground max-w-xs mt-1">
              {filter === 'ALL'
                ? 'Your execution queue is clear for this date. Add a task or promote from the scratchpad!'
                : `No tasks matching filter: ${filter}`}
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onStatusToggle={onStatusToggle}
              onDelete={onDeleteTask}
            />
          ))
        )}
      </div>
    </div>
  );
}
