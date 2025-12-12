"use client";

import { cn } from "@/lib/utils";

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

import { AnalyticsCard } from "./analytics-card";

interface AnalyticsProps {
  data?: {
    taskCount: number;
    taskDifference: number;
    projectCount?: number;
    projectDifference?: number;
    incompleteTaskCount?: number;
    incompleteTaskDifference?: number;
    assignedTaskCount: number;
    assignedTaskDifference: number;
    completeTaskCount: number;
    completeTaskDifference: number;
    overdueTaskCount: number;
    overdueTaskDifference: number;
  };
}

export const Analytics = ({ data }: AnalyticsProps) => {
  if (!data) return null;

  return (
    <ScrollArea className="border rounded-lg w-full p-3 shadow-xs">
      <div
        className={cn(
          "flex gap-2",
          "*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:shadow-xs"
        )}
      >
        <AnalyticsCard
          title="Total Tasks"
          value={data.taskCount}
          variant={data.taskDifference > 0 ? "up" : "down"}
          increaseValue={data.taskDifference}
        />

        <AnalyticsCard
          title="Assigned Tasks"
          value={data.assignedTaskCount}
          variant={data.assignedTaskDifference > 0 ? "up" : "down"}
          increaseValue={data.assignedTaskDifference}
        />

        <AnalyticsCard
          title="Completed Tasks"
          value={data.completeTaskCount}
          variant={data.completeTaskDifference > 0 ? "up" : "down"}
          increaseValue={data.completeTaskDifference}
        />

        <AnalyticsCard
          title="Overdue Tasks"
          value={data.overdueTaskCount}
          variant={data.overdueTaskCount > 0 ? "up" : "down"}
          increaseValue={data.overdueTaskDifference}
        />

        <AnalyticsCard
          title="Incomplete Tasks"
          value={data.incompleteTaskCount!}
          variant={data.incompleteTaskDifference! > 0 ? "up" : "down"}
          increaseValue={data.incompleteTaskDifference!}
        />
      </div>

      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
};
