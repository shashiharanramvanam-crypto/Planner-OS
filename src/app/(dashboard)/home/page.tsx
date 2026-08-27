'use client';

import React, { useState } from 'react';
import { CompletionGraph } from '@/components/home/CompletionGraph';
import { MacroGoalsGrid } from '@/components/home/MacroGoalsGrid';
import { DailyTaskList } from '@/components/home/DailyTaskList';
import { useTasks } from '@/hooks/useTasks';

export default function HomePage() {
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    // Default to mock seed date 2026-08-15 or today
    return '2026-08-15';
  });

  const {
    tasks,
    telemetry,
    isLoading,
    updateStatus,
    deleteTask,
    createTask,
  } = useTasks(selectedDate);

  return (
    <div className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-8">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Command Center
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Real-time execution telemetry, macro goal rollups, and urgent daily queues.
          </p>
        </div>
      </div>

      {/* Split Pane Layout (Wireframe Alignment) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Top Telemetry Radial + Bottom Macro Goals Matrix */}
        <div className="lg:col-span-5 space-y-6">
          <CompletionGraph
            telemetry={telemetry}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
          />
          <MacroGoalsGrid />
        </div>

        {/* Right Column: Vertical Daily Task Execution Queue */}
        <div className="lg:col-span-7 p-6 rounded-2xl border border-border bg-card/70 backdrop-blur-xl shadow-xl min-h-[600px]">
          <DailyTaskList
            tasks={tasks}
            isLoading={isLoading}
            selectedDate={selectedDate}
            onStatusToggle={(id, status) => updateStatus({ taskId: id, status })}
            onDeleteTask={(id) => deleteTask(id)}
            onCreateTask={(newTask) => createTask(newTask)}
          />
        </div>
      </div>
    </div>
  );
}
