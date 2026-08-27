'use client';

import React from 'react';
import { MilestoneNode } from './MilestoneNode';
import { SkillEntity } from '@/hooks/useSkillsSync';
import { MilestoneStatus } from '@/types';
import { GitBranch, Award, Layers } from 'lucide-react';

interface SkillTreeCanvasProps {
  skill: SkillEntity;
  onUpdateMilestone: (milestoneId: string, status: MilestoneStatus) => void;
  isUpdating: boolean;
}

export function SkillTreeCanvas({
  skill,
  onUpdateMilestone,
  isUpdating,
}: SkillTreeCanvasProps) {
  const milestones = skill.milestones || [];
  const masteredCount = milestones.filter((m) => m.status === 'MASTERED').length;
  const totalCount = milestones.length;

  return (
    <div className="space-y-8">
      {/* Roadmap Summary Card */}
      <div className="p-6 rounded-2xl border border-border bg-card/70 backdrop-blur-xl shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-mono font-bold">
              <GitBranch className="w-3.5 h-3.5" />
              Interactive Skill Pathway
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
              {skill.title}
            </h2>
            {skill.description && (
              <p className="text-xs text-muted-foreground">{skill.description}</p>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="px-4 py-2 rounded-xl bg-background/60 border border-border text-center">
              <div className="text-[10px] uppercase font-semibold text-muted-foreground">
                Mastery Score
              </div>
              <div className="text-xl font-mono font-extrabold text-primary">
                {skill.masteryPct}%
              </div>
            </div>
            <div className="px-4 py-2 rounded-xl bg-background/60 border border-border text-center">
              <div className="text-[10px] uppercase font-semibold text-muted-foreground">
                Milestones
              </div>
              <div className="text-xl font-mono font-extrabold text-foreground">
                {masteredCount}/{totalCount}
              </div>
            </div>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="space-y-1.5 pt-2">
          <div className="h-2.5 w-full bg-muted/60 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary via-emerald-500 to-emerald-400 rounded-full transition-all duration-700"
              style={{ width: `${skill.masteryPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Serpentine Node Roadmap Stream */}
      <div className="relative py-6 max-w-2xl mx-auto space-y-12">
        {milestones.map((milestone, idx) => {
          const isEven = idx % 2 === 0;
          const isLast = idx === milestones.length - 1;

          return (
            <div key={milestone.id} className="relative flex flex-col items-center">
              {/* Serpentine Aligned Node Container */}
              <div
                className={`w-full flex ${
                  isEven ? 'justify-start sm:pl-8' : 'justify-end sm:pr-8'
                }`}
              >
                <MilestoneNode
                  milestone={milestone}
                  onStatusChange={(id, status) => onUpdateMilestone(id, status)}
                  isUpdating={isUpdating}
                />
              </div>

              {/* Vertical / Serpentine Connector Line */}
              {!isLast && (
                <div className="h-12 w-0.5 my-2 relative">
                  <div
                    className={`h-full w-full ${
                      milestone.status === 'MASTERED'
                        ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]'
                        : milestone.status === 'IN_PROGRESS'
                        ? 'bg-primary animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.6)]'
                        : 'bg-border/60 border-dashed'
                    }`}
                  />
                  <div
                    className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${
                      milestone.status === 'MASTERED'
                        ? 'bg-emerald-400'
                        : 'bg-muted-foreground'
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
