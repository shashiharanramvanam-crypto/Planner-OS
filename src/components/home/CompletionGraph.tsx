'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, CheckCircle2, Clock, CircleDot, Calendar } from 'lucide-react';
import { DailyTelemetry } from '@/types';

interface CompletionGraphProps {
  telemetry: DailyTelemetry;
  selectedDate: string;
  onDateChange?: (date: string) => void;
}

export function CompletionGraph({
  telemetry,
  selectedDate,
  onDateChange,
}: CompletionGraphProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const {
    completionScore,
    totalTasks,
    completedCount,
    inProgressCount,
    notStartedCount,
  } = telemetry;

  // SVG Radial constants
  const size = 180;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (completionScore / 100) * circumference;

  if (!mounted) {
    return (
      <div className="p-6 rounded-2xl border border-border bg-card/60 backdrop-blur-md animate-pulse h-72" />
    );
  }

  return (
    <div className="p-6 rounded-2xl border border-border bg-card/70 backdrop-blur-xl shadow-xl space-y-6">
      {/* Header with Date Selector */}
      <div className="flex items-center justify-between pb-2 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground tracking-tight">
            Daily Execution Telemetry
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => onDateChange?.(e.target.value)}
            className="bg-transparent text-xs text-foreground font-mono border border-border/60 rounded px-2 py-0.5 focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Main Radial Display & Metrics Breakdown */}
      <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
        {/* Animated Radial Chart */}
        <div className="relative flex items-center justify-center">
          <svg width={size} height={size} className="transform -rotate-90">
            {/* Background Track Ring */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="hsl(var(--muted))"
              strokeWidth={strokeWidth}
              fill="transparent"
              className="opacity-40"
            />
            {/* Animated Score Ring */}
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="hsl(var(--primary))"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          {/* Centered Percentage Value */}
          <div className="absolute flex flex-col items-center justify-center text-center">
            <motion.span
              key={completionScore}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-3xl font-black font-mono tracking-tight text-foreground"
            >
              {completionScore}%
            </motion.span>
            <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
              {totalTasks > 0 ? `${completedCount}/${totalTasks} Units` : 'No Tasks'}
            </span>
          </div>
        </div>

        {/* Breakdown Badges */}
        <div className="grid grid-cols-1 gap-2.5 w-full sm:w-48">
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-background/60 border border-border/60 text-xs">
            <div className="flex items-center gap-2 text-emerald-500">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span className="text-muted-foreground font-medium">Completed (1.0)</span>
            </div>
            <span className="font-mono font-bold text-foreground">
              {completedCount}
            </span>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-lg bg-background/60 border border-border/60 text-xs">
            <div className="flex items-center gap-2 text-amber-500">
              <Clock className="w-3.5 h-3.5" />
              <span className="text-muted-foreground font-medium">In Progress (0.5)</span>
            </div>
            <span className="font-mono font-bold text-foreground">
              {inProgressCount}
            </span>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-lg bg-background/60 border border-border/60 text-xs">
            <div className="flex items-center gap-2 text-muted-foreground">
              <CircleDot className="w-3.5 h-3.5" />
              <span className="text-muted-foreground font-medium">Not Started (0.0)</span>
            </div>
            <span className="font-mono font-bold text-foreground">
              {notStartedCount}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
