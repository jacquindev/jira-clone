"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { orpc } from "@/lib/orpc";

import { ErrorState } from "@/components/global/error-state";
import { LoadingState } from "@/components/global/loading-state";
import { Separator } from "@/components/ui/separator";

import { TaskBreadcrumbs } from "../components/task-breadcrumbs";
import { TaskDescription } from "../components/task-description";
import { TaskOverview } from "../components/task-overview";

interface TaskViewProps {
  workspaceId: string;
  taskId: string;
}

export const TaskView = ({ workspaceId, taskId }: TaskViewProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery(
    orpc.tasks.get.queryOptions({ input: { taskId } })
  );

  if (isLoading) {
    return <LoadingState />;
  }

  if (!data) {
    return <ErrorState />;
  }

  return (
    <div className="flex flex-col gap-6">
      <TaskBreadcrumbs
        workspaceId={workspaceId}
        project={data.project}
        task={data}
      />
      <Separator />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TaskOverview task={data} />
        <TaskDescription task={data} />
      </div>
    </div>
  );
};
