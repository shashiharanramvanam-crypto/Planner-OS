'use client';

import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  GitBranch,
  Plus,
  Layers,
  Sparkles,
  X,
  Target,
} from 'lucide-react';
import { useSkillsSync } from '@/hooks/useSkillsSync';
import { SkillTreeCanvas } from '@/components/skills/SkillTreeCanvas';
import { cn } from '@/lib/utils';

export default function SkillsPage() {
  const queryClient = useQueryClient();
  const { skills, isLoading, updateMilestone, isUpdating } = useSkillsSync();
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const activeSkill =
    skills.find((s) => s.id === selectedSkillId) || skills[0];

  const createSkillMutation = useMutation({
    mutationFn: async (payload: { title: string; description: string }) => {
      const res = await fetch('/api/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to create skill roadmap');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['skills'] });
      setIsAddModalOpen(false);
      setNewTitle('');
      setNewDescription('');
    },
  });

  const handleCreateSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    createSkillMutation.mutate({
      title: newTitle.trim(),
      description: newDescription.trim(),
    });
  };

  return (
    <div className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-primary font-semibold text-xs mb-1">
            <GitBranch className="w-4 h-4" />
            <span>Mastery Progression Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Skill Roadmaps
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Visual serpentine progression matrices bidirectionally synced to daily task execution.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-all shadow-sm shadow-primary/20"
        >
          <Plus className="w-4 h-4" />
          <span>New Skill Roadmap</span>
        </button>
      </div>

      {/* Skill Selector Tabs */}
      {skills.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {skills.map((skill) => (
            <button
              key={skill.id}
              type="button"
              onClick={() => setSelectedSkillId(skill.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0',
                activeSkill?.id === skill.id
                  ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20'
                  : 'bg-card/70 border border-border text-muted-foreground hover:text-foreground'
              )}
            >
              <Target className="w-3.5 h-3.5" />
              <span>{skill.title}</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-black/20 text-inherit">
                {skill.masteryPct}%
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Main Canvas View */}
      {isLoading ? (
        <div className="space-y-6 animate-pulse">
          <div className="h-32 bg-card/60 rounded-2xl" />
          <div className="h-96 bg-card/60 rounded-2xl" />
        </div>
      ) : !activeSkill ? (
        <div className="p-12 text-center border border-dashed border-border/70 rounded-2xl bg-card/30">
          <Sparkles className="w-8 h-8 text-muted-foreground/60 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-foreground">
            No skill roadmaps created
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1">
            Create a skill roadmap to visualize milestone checkpoints and track mastery progression.
          </p>
        </div>
      ) : (
        <SkillTreeCanvas
          skill={activeSkill}
          onUpdateMilestone={(id, status) =>
            updateMilestone({ milestoneId: id, status })
          }
          isUpdating={isUpdating}
        />
      )}

      {/* Add Skill Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/20">
              <div className="flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-sm text-foreground">
                  Create New Skill Pathway
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSkill} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Skill Title
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Distributed Systems Mastery"
                  required
                  className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Description
                </label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Description of the competency roadmap and objectives..."
                  className="w-full px-3 py-2 text-xs bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary min-h-[80px]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/50">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createSkillMutation.isPending}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                >
                  {createSkillMutation.isPending ? 'Creating...' : 'Create Roadmap'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
