'use client';

import React, { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { X, CheckCircle, Clock, Calendar, AlertCircle } from 'lucide-react';
import { useScratchpadStore } from '@/stores/useScratchpadStore';
import { Priority } from '@/types';

export function PromoteTaskModal() {
  const queryClient = useQueryClient();
  const {
    isPromoteModalOpen,
    setIsPromoteModalOpen,
    selectedText,
    noteDate,
  } = useScratchpadStore();

  const [title, setTitle] = useState('');
  const [scheduledDate, setScheduledDate] = useState(noteDate);
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [quantitativeHrs, setQuantitativeHrs] = useState(1.0);
  const [timeBlockStart, setTimeBlockStart] = useState('09:00');
  const [timeBlockEnd, setTimeBlockEnd] = useState('10:00');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isPromoteModalOpen) {
      setTitle(selectedText || '');
      setScheduledDate(noteDate || new Date().toISOString().split('T')[0]);
      setErrorMsg(null);
    }
  }, [isPromoteModalOpen, selectedText, noteDate]);

  if (!isPromoteModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Task title is required');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/scratchpad/promote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          scheduledDate,
          priority,
          quantitativeHrs: Number(quantitativeHrs),
          timeBlockStart: timeBlockStart || undefined,
          timeBlockEnd: timeBlockEnd || undefined,
        }),
      });

      if (!res.ok) {
        const errorData = (await res.json()) as { error?: string };
        throw new Error(errorData.error || 'Failed to create task');
      }

      await queryClient.invalidateQueries({ queryKey: ['tasks'] });
      await queryClient.invalidateQueries({ queryKey: ['telemetry'] });
      await queryClient.invalidateQueries({ queryKey: ['goals'] });

      setIsPromoteModalOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/20">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-sm text-foreground">
              Promote Scratchpad Note to Task
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsPromoteModalOpen(false)}
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 text-xs rounded-lg bg-destructive/10 text-destructive border border-destructive/20">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">
              Task Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Review Distributed Consensus"
              required
              className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-foreground"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Scheduled Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-background border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-3 py-2 text-xs bg-background border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High (Urgent)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Est. Hours
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={quantitativeHrs}
                onChange={(e) => setQuantitativeHrs(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 text-xs bg-background border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Start Time
              </label>
              <input
                type="time"
                value={timeBlockStart}
                onChange={(e) => setTimeBlockStart(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-background border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                End Time
              </label>
              <input
                type="time"
                value={timeBlockEnd}
                onChange={(e) => setTimeBlockEnd(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-background border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/50">
            <button
              type="button"
              onClick={() => setIsPromoteModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-sm"
            >
              {isSubmitting ? 'Creating Task...' : 'Instantiate Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
