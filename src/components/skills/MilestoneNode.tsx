'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Lock,
  Clock,
  CheckCircle2,
  GitCommit,
  Check,
  ChevronRight,
} from 'lucide-react';
import { MilestoneEntity } from '@/hooks/useSkillsSync';
import { MilestoneStatus } from '@/types';
import { cn } from '@/lib/utils';

interface MilestoneNodeProps {
  milestone: MilestoneEntity;
  onStatusChange: (milestoneId: string, newStatus: MilestoneStatus) => void;
  isUpdating: boolean;
}

export function MilestoneNode({
  milestone,
  onStatusChange,
  isUpdating,
}: MilestoneNodeProps) {
  const getNextStatus = (current: MilestoneStatus): MilestoneStatus => {
    if (current === 'LOCKED') return 'IN_PROGRESS';
    if (current === 'IN_PROGRESS') return 'MASTERED';
    return 'LOCKED';
  };

  const handleCycleStatus = () => {
    const next = getNextStatus(milestone.status);
    onStatusChange(milestone.id, next);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        'relative p-5 rounded-2xl border transition-all duration-300 backdrop-blur-xl shadow-lg w-full max-w-md',
        milestone.status === 'MASTERED'
          ? 'bg-emerald-500/10 border-emerald-500/50 shadow-emerald-500/10 text-foreground'
          : milestone.status === 'IN_PROGRESS'
          ? 'bg-primary/10 border-primary/60 shadow-primary/10 text-foreground ring-1 ring-primary/30'
          : 'bg-card/40 border-border/60 text-muted-foreground opacity-80'
      )}
    >
      {/* Node Header */}
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0',
              milestone.status === 'MASTERED'
                ? 'bg-emerald-500 text-black'
                : milestone.status === 'IN_PROGRESS'
                ? 'bg-primary text-primary-foreground animate-pulse'
                : 'bg-muted text-muted-foreground'
            )}
          >
            #{milestone.orderIndex}
          </div>

          <span
            className={cn(
              'text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full',
              milestone.status === 'MASTERED'
                ? 'bg-emerald-500/20 text-emerald-400'
                : milestone.status === 'IN_PROGRESS'
                ? 'bg-primary/20 text-primary'
                : 'bg-muted/50 text-muted-foreground'
            )}
          >
            {milestone.status}
          </span>
        </div>

        {/* Status Cycler Button */}
        <button
          type="button"
          onClick={handleCycleStatus}
          disabled={isUpdating}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all shadow-sm',
            milestone.status === 'MASTERED'
              ? 'bg-emerald-500 text-black hover:bg-emerald-400'
              : milestone.status === 'IN_PROGRESS'
              ? 'bg-primary text-primary-foreground hover:bg-primary/90'
              : 'bg-muted hover:bg-accent text-foreground'
          )}
          title="Click to advance status"
        >
          {milestone.status === 'MASTERED' ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Mastered</span>
            </>
          ) : milestone.status === 'IN_PROGRESS' ? (
            <>
              <Clock className="w-3.5 h-3.5 animate-spin" />
              <span>In Progress</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" />
              <span>Unlock</span>
            </>
          )}
        </button>
      </div>

      {/* Title & Description */}
      <div className="space-y-1">
        <h4 className="text-sm font-bold text-foreground tracking-tight">
          {milestone.title}
        </h4>
        {milestone.description && (
          <p className="text-xs text-muted-foreground leading-relaxed">
            {milestone.description}
          </p>
        )}
      </div>

      {/* Linked Daily Tasks Sync Badge */}
      {milestone.dailyTasks && milestone.dailyTasks.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border/40 flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-1.5 text-muted-foreground font-mono">
            <GitCommit className="w-3.5 h-3.5 text-primary" />
            <span>{milestone.dailyTasks.length} Linked Daily Tasks</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono">
            <span>Auto-Completed on Mastery</span>
          </div>
        </div>
      )}
    </motion.div>
  );
}
