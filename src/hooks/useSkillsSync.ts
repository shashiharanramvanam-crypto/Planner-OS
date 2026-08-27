'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MilestoneStatus } from '@/types';

export interface MilestoneEntity {
  id: string;
  skillId: string;
  title: string;
  description: string | null;
  orderIndex: number;
  status: MilestoneStatus;
  dailyTasks?: Array<{ id: string; title: string; status: string }>;
}

export interface SkillEntity {
  id: string;
  title: string;
  description: string | null;
  masteryPct: number;
  milestones: MilestoneEntity[];
}

export function useSkillsSync() {
  const queryClient = useQueryClient();

  const skillsQuery = useQuery<{ skills: SkillEntity[] }>({
    queryKey: ['skills'],
    queryFn: async () => {
      const res = await fetch('/api/skills');
      if (!res.ok) throw new Error('Failed to fetch skill roadmaps');
      return res.json();
    },
  });

  const updateMilestoneMutation = useMutation({
    mutationFn: async ({
      milestoneId,
      status,
    }: {
      milestoneId: string;
      status: MilestoneStatus;
    }) => {
      const res = await fetch('/api/skills/milestones', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ milestoneId, status }),
      });
      if (!res.ok) throw new Error('Failed to update milestone');
      return res.json();
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['skills'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });

  return {
    skills: skillsQuery.data?.skills || [],
    isLoading: skillsQuery.isLoading,
    isError: skillsQuery.isError,
    updateMilestone: updateMilestoneMutation.mutate,
    isUpdating: updateMilestoneMutation.isPending,
  };
}
