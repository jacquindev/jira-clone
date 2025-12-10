"use client";

import { useQuery } from "@tanstack/react-query";
import { PencilIcon } from "lucide-react";
import Link from "next/link";

import { orpc } from "@/lib/orpc";

import { GeneratedAvatar } from "@/components/global/generated-avatar";
import { LoadingState } from "@/components/global/loading-state";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface ProjectViewProps {
  projectId: string;
}

export const ProjectView = ({ projectId }: ProjectViewProps) => {
  const { data, isLoading } = useQuery(
    orpc.projects.get.queryOptions({ input: { projectId } })
  );

  if (isLoading) {
    return <LoadingState />;
  }

  if (!data) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <GeneratedAvatar
            seed={data.name}
            imageUrl={data.imageUrl}
            variant="glass"
            className="size-8 rounded-md"
          />
          <p className="text-xl font-semibold">{data.name}</p>
        </div>

        <Button variant="outline" asChild>
          <Link
            href={`/workspaces/${data.workspaceId}/projects/${data.$id}/settings`}
          >
            <PencilIcon className="size-4" />
            <span>Edit Project</span>
          </Link>
        </Button>
      </div>

      <Separator />

      {/* TODO: Task View Switcher */}
    </div>
  );
};
