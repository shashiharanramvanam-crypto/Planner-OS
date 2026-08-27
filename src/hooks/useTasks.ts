'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DailyTaskEntity, DailyTelemetry, TaskStatus, Priority } from '@/types';
import { calculateDailyScore } from '@/lib/scoring';

interface TasksResponse {
  telemetry: DailyTelemetry;
  tasks: DailyTaskEntity[];
}

export function useTasks(date: string) {
  const queryClient = useQueryClient();
  const queryKey = ['tasks', date];

  const tasksQuery = useQuery<TasksResponse>({
    queryKey,
    queryFn: async () => {
      const res = await fetch(`/api/tasks?date=${date}`);
      if (!res.ok) {
        throw new Error('Failed to fetch daily tasks');
      }
      return res.json();
    },
  });

  const updateTaskStatusMutation = useMutation({
    mutationFn: async ({
      taskId,
      status,
    }: {
      taskId: string;
      status: TaskStatus;
    }) => {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        throw new Error('Failed to update task status');
      }
      return res.json();
    },
    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({ queryKey });
      const previousData = queryClient.getQueryData<TasksResponse>(queryKey);

      if (previousData) {
        const updatedTasks = previousData.tasks.map((t) =>
          t.id === taskId ? { ...t, status } : t
        );

        let completedCount = 0;
        let inProgressCount = 0;
        let notStartedCount = 0;

        for (const t of updatedTasks) {
          if (t.status === 'COMPLETED') completedCount++;
          else if (t.status === 'IN_PROGRESS') inProgressCount++;
          else notStartedCount++;
        }

        const completionScore = calculateDailyScore(updatedTasks);

        queryClient.setQueryData<TasksResponse>(queryKey, {
          telemetry: {
            ...previousData.telemetry,
            completionScore,
            completedCount,
            inProgressCount,
            notStartedCount,
          },
          tasks: updatedTasks,
        });
      }

      return { previousData };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(queryKey, context.previousData);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      queryClient.invalidateQueries({ queryKey: ['skills'] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete task');
      return res.json();
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (newTask: {
      title: string;
      description?: string;
      priority: Priority;
      quantitativeHrs: number;
      timeBlockStart?: string;
      timeBlockEnd?: string;
      scheduledDate: string;
      linkedCourseId?: string;
    }) => {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask),
      });
      if (!res.ok) throw new Error('Failed to create task');
      return res.json();
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ['goals'] });
    },
  });

  return {
    tasks: tasksQuery.data?.tasks || [],
    telemetry: tasksQuery.data?.telemetry || {
      date,
      completionScore: 0,
      totalTasks: 0,
      notStartedCount: 0,
      inProgressCount: 0,
      completedCount: 0,
    },
    isLoading: tasksQuery.isLoading,
    isError: tasksQuery.isError,
    updateStatus: updateTaskStatusMutation.mutate,
    deleteTask: deleteTaskMutation.mutate,
    createTask: createTaskMutation.mutate,
  };
}
