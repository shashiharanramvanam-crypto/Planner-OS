'use client';

import React from 'react';
import { Target, CheckCircle2, Award, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GoalItem {
  id: string;
  title: string;
  description: string | null;
  type: 'METRIC_AGGREGATE' | 'STANDALONE';
  period: 'WEEKLY' | 'MONTHLY';
  targetMetric: number | null;
  currentMetric: number;
  isCompleted: boolean;
  startDate: string;
  endDate: string;
}

interface GoalCardProps {
  goal: GoalItem;
}

export function GoalCard({ goal }: GoalCardProps) {
  const target = goal.targetMetric || 1;
  const progressPct = Math.min(
    100,
    Math.round((goal.currentMetric / target) * 100)
  );

  return (
    <div
      className={cn(
        'p-4 rounded-xl border transition-all duration-200 backdrop-blur-md shadow-sm space-y-3',
        goal.isCompleted
          ? 'bg-emerald-500/10 border-emerald-500/40 text-foreground'
          : 'bg-card/70 border-border hover:border-primary/40'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          {goal.isCompleted ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          ) : (
            <Target className="w-4 h-4 text-primary shrink-0" />
          )}
          <h4 className="text-sm font-semibold text-foreground tracking-tight leading-snug">
            {goal.title}
          </h4>
        </div>

        <span
          className={cn(
            'text-[10px] font-mono font-semibold px-2 py-0.5 rounded uppercase tracking-wider shrink-0',
            goal.isCompleted
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-primary/10 text-primary'
          )}
        >
          {goal.period}
        </span>
      </div>

      {goal.description && (
        <p className="text-xs text-muted-foreground line-clamp-2">
          {goal.description}
        </p>
      )}

      {/* Progress Bar & Numeric Metric */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-muted-foreground">
            {goal.currentMetric} / {goal.targetMetric}{' '}
            {goal.title.toLowerCase().includes('hour') ? 'hrs' : 'units'}
          </span>
          <span className="font-bold text-foreground">{progressPct}%</span>
        </div>

        <div className="h-2 w-full bg-muted/60 rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-500',
              goal.isCompleted
                ? 'bg-emerald-500'
                : 'bg-gradient-to-r from-primary to-primary/70'
            )}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Target Dates Footer */}
      <div className="flex items-center justify-between pt-1 text-[10px] text-muted-foreground font-mono">
        <div className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          <span>
            {goal.startDate} → {goal.endDate}
          </span>
        </div>
        {goal.type === 'METRIC_AGGREGATE' && (
          <span className="flex items-center gap-1 text-primary/80">
            <Award className="w-3 h-3" />
            Auto-Rollup
          </span>
        )}
      </div>
    </div>
  );
}
