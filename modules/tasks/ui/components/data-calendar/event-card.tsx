"use client";

import { useParams, useRouter } from "next/navigation";

import { type Member, type Project, TaskStatus } from "@/config/types";
import { cn } from "@/lib/utils";

import { GeneratedAvatar } from "@/components/global/generated-avatar";
import React from "react";

interface EventCardProps {
  id: string;
  title: string;
  project: Project;
  assignee: Member;
  status: TaskStatus;
}

const statusColorMap: Record<TaskStatus, string> = {
  [TaskStatus.BACKLOG]:
    "border-l-pink-500 bg-pink-500/10 dark:bg-pink-500/20 text-pink-800 dark:text-pink-400",
  [TaskStatus.DONE]:
    "border-l-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400",
  [TaskStatus.IN_PROGRESS]:
    "border-l-yellow-500 bg-yellow-500/10 dark:bg-yellow-500/20 text-yellow-800 dark:text-yellow-400",
  [TaskStatus.IN_REVIEW]:
    "border-l-sky-500 bg-sky-500/10 dark:bg-sky-500/20 text-sky-800 dark:text-sky-400",
  [TaskStatus.TODO]:
    "border-l-orange-500 bg-orange-500/10 dark:bg-orange-500/20 text-orange-800 dark:text-orange-400",
};

export const EventCard = ({
  id,
  title,
  project,
  assignee,
  status,
}: EventCardProps) => {
  const router = useRouter();

  const { workspaceId } = useParams<{ workspaceId: string }>();

  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();

    router.push(`/workspaces/${workspaceId}/tasks/${id}`);
  };

  return (
    <div className="px-2 py-1 overflow-hidden">
      <div
        onClick={onClick}
        className={cn(
          "p-1.5 text-xs text-primary rounded-r-sm border-l-3 border-l-primary flex flex-col bg-primary/10 backdrop-blur-lg gap-y-1.5 hover:opacity-75 transition shadow-sm cursor-pointer",
          statusColorMap[status]
        )}
      >
        <p className="text-xs font-medium">{title}</p>
        <div className="flex items-center gap-x-1">
          <GeneratedAvatar
            seed={assignee.name}
            variant="initials"
            className="size-5"
          />
          <div className="size-1 rounded-full bg-neutral-300 dark:bg-neutral-600" />
          <GeneratedAvatar
            seed={project.name}
            imageUrl={project.imageUrl}
            variant="glass"
            className="size-5 rounded-md"
          />
        </div>
      </div>
    </div>
  );
};
