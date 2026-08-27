'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Target, Plus, Award, Sparkles } from 'lucide-react';
import { GoalCard, GoalItem } from './GoalCard';
import { cn } from '@/lib/utils';

export function MacroGoalsGrid() {
  const queryClient = useQueryClient();
  const [periodFilter, setPeriodFilter] = useState<'ALL' | 'WEEKLY' | 'MONTHLY'>('ALL');
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [targetMetric, setTargetMetric] = useState(20);
  const [period, setPeriod] = useState<'WEEKLY' | 'MONTHLY'>('WEEKLY');

  const { data, isLoading } = useQuery<{ goals: GoalItem[] }>({
    queryKey: ['goals'],
    queryFn: async () => {
      const res = await fetch('/api/goals');
      if (!res.ok) throw new Error('Failed to fetch goals');
      return res.json();
    },
  });

  const createGoalMutation = useMutation({
    mutationFn: async (newGoal: {
      title: string;
      targetMetric: number;
      period: 'WEEKLY' | 'MONTHLY';
      startDate: string;
      endDate: string;
    }) => {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newGoal),
      });
      if (!res.ok) throw new Error('Failed to create goal');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      setIsAdding(false);
      setTitle('');
    },
  });

  const goals = data?.goals || [];
  const filteredGoals = goals.filter((g) => {
    if (periodFilter === 'WEEKLY') return g.period === 'WEEKLY';
    if (periodFilter === 'MONTHLY') return g.period === 'MONTHLY';
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const today = new Date();
    const startDate = today.toISOString().split('T')[0];
    const end = new Date(today);
    end.setDate(end.getDate() + (period === 'WEEKLY' ? 7 : 30));
    const endDate = end.toISOString().split('T')[0];

    createGoalMutation.mutate({
      title: title.trim(),
      targetMetric: Number(targetMetric),
      period,
      startDate,
      endDate,
    });
  };

  return (
    <div className="p-6 rounded-2xl border border-border bg-card/70 backdrop-blur-xl shadow-xl space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground tracking-tight">
            Macro Goals Matrix
          </h2>
          <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
            {goals.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-muted/50 p-0.5 rounded-lg border border-border/50 text-xs">
            {(['ALL', 'WEEKLY', 'MONTHLY'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setPeriodFilter(tab)}
                className={cn(
                  'px-2.5 py-1 rounded-md font-medium transition-all text-[11px]',
                  periodFilter === tab
                    ? 'bg-card text-foreground shadow-sm font-semibold'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsAdding(!isAdding)}
            className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            title="Add Macro Goal"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inline Goal Form */}
      {isAdding && (
        <form
          onSubmit={handleCreate}
          className="p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-3 animate-in fade-in"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Goal Title (e.g. Complete 20 Hours of Systems Code)"
            className="w-full px-3 py-2 text-xs bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"
            autoFocus
          />
          <div className="flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as 'WEEKLY' | 'MONTHLY')}
                className="px-2 py-1 bg-background border border-border rounded-md text-foreground focus:outline-none"
              >
                <option value="WEEKLY">Weekly</option>
                <option value="MONTHLY">Monthly</option>
              </select>

              <input
                type="number"
                value={targetMetric}
                onChange={(e) => setTargetMetric(parseFloat(e.target.value) || 1)}
                placeholder="Target"
                className="w-20 px-2 py-1 bg-background border border-border rounded-md text-foreground font-mono"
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
                className="px-3 py-1 rounded-md bg-primary text-primary-foreground font-semibold"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Goals Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-28 rounded-xl border border-border/50 bg-card/40 animate-pulse"
            />
          ))}
        </div>
      ) : filteredGoals.length === 0 ? (
        <div className="p-8 text-center border border-dashed border-border/70 rounded-2xl bg-card/30">
          <Sparkles className="w-6 h-6 text-muted-foreground/60 mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">
            No macro goals configured for this period.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredGoals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}
    </div>
  );
}
