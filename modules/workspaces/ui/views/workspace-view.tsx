"use client";

import { useQuery } from "@tanstack/react-query";

import { orpc } from "@/lib/orpc";

import { Analytics } from "@/components/global/analytics";
import { ErrorState } from "@/components/global/error-state";
import { LoadingState } from "@/components/global/loading-state";

import { MembersList } from "@/modules/members/ui/components/members-list";
import { ProjectsList } from "@/modules/projects/ui/components/projects-list";
import { TaskList } from "@/modules/tasks/ui/components/task-list";

interface WorkspaceViewProps {
  workspaceId: string;
}

export const WorkspaceView = ({ workspaceId }: WorkspaceViewProps) => {
  const { data: analytics, isLoading: isLoadingAnalytics } = useQuery(
    orpc.workspaces.analytics.queryOptions({ input: { workspaceId } })
  );

  const { data: tasks, isLoading: isLoadingTasks } = useQuery(
    orpc.tasks.list.queryOptions({ input: { workspaceId } })
  );

  const { data: projects, isLoading: isLoadingProjects } = useQuery(
    orpc.projects.list.queryOptions({ input: { workspaceId } })
  );

  const { data: members, isLoading: isLoadingMembers } = useQuery(
    orpc.members.list.queryOptions({ input: { workspaceId } })
  );

  const isLoading =
    isLoadingAnalytics ||
    isLoadingTasks ||
    isLoadingProjects ||
    isLoadingMembers;

  if (isLoading) {
    return <LoadingState />;
  }

  if (!analytics || !tasks || !projects || !members) {
    return <ErrorState />;
  }

  return (
    <div className="flex flex-col gap-6">
      <Analytics data={analytics} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TaskList data={tasks.rows} total={tasks.total} />
        <ProjectsList data={projects.rows} total={projects.total} />
      </div>
      <MembersList data={members.rows} total={members.total} />
    </div>
  );
};
