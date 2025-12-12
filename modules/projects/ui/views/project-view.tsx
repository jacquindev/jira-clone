"use client";

import { useQuery } from "@tanstack/react-query";
import { PencilIcon } from "lucide-react";
import Link from "next/link";

import { orpc } from "@/lib/orpc";

import { ErrorState } from "@/components/global/error-state";
import { GeneratedAvatar } from "@/components/global/generated-avatar";
import { LoadingState } from "@/components/global/loading-state";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import { Analytics } from "@/components/global/analytics";
import { TaskViewSwitcher } from "@/modules/tasks/ui/components/task-view-switcher";

interface ProjectViewProps {
  projectId: string;
}

export const ProjectView = ({ projectId }: ProjectViewProps) => {
  const { data: project, isLoading: isLoadingProject } = useQuery(
    orpc.projects.get.queryOptions({ input: { projectId } })
  );

  const { data: analytics, isLoading: isLoadingAnalytics } = useQuery(
    orpc.projects.analytics.queryOptions({ input: { projectId } })
  );

  if (isLoadingProject || isLoadingAnalytics) {
    return <LoadingState />;
  }

  if (!project || !analytics) {
    return <ErrorState />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <GeneratedAvatar
            seed={project.name}
            imageUrl={project.imageUrl}
            variant="glass"
            className="size-8 rounded-md"
          />
          <p className="text-xl font-semibold">{project.name}</p>
        </div>

        <Button variant="outline" asChild>
          <Link
            href={`/workspaces/${project.workspaceId}/projects/${project.$id}/settings`}
          >
            <PencilIcon className="size-4" />
            <span>Edit Project</span>
          </Link>
        </Button>
      </div>

      <Separator />

      <Analytics data={analytics} />
      <TaskViewSwitcher hideProjectFilter />
    </div>
  );
};
