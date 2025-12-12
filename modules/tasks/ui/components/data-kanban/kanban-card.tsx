"use client";

import { MoreHorizontalIcon } from "lucide-react";

import { Task } from "@/config/types";

import { GeneratedAvatar } from "@/components/global/generated-avatar";
import { Separator } from "@/components/ui/separator";

import { TaskActions } from "../task-actions";
import { TaskDate } from "../task-date";

interface KanbanCardProps {
  task: Task;
}

export const KanbanCard = ({ task }: KanbanCardProps) => {
  return (
    <div className="bg-background/80 backdrop-blur-lg p-2.5 mb-1.5 rounded shadow-sm space-y-3">
      <div className="flex items-start justify-between gap-x-2">
        <p className="text-sm line-clamp-2 font-medium">{task.name}</p>
        <TaskActions id={task.$id} projectId={task.projectId}>
          <MoreHorizontalIcon className="size-[18px] stroke-1 shrink-0 text-muted-foreground hover:opacity-75 transition" />
        </TaskActions>
      </div>

      <Separator />

      <div className="flex justify-start items-center gap-1.5">
        <GeneratedAvatar
          seed={task.assignee.name}
          variant="initials"
          className="size-6"
        />
        <div className="size-1 rounded-full bg-neutral-300 dark:bg-neutral-600" />
        <TaskDate value={task.dueDate} className="text-xs" />
      </div>

      <div className="flex justify-start items-center gap-1.5">
        <GeneratedAvatar
          seed={task.project.name}
          imageUrl={task.project.imageUrl}
          variant="glass"
          className="size-6 rounded-md"
        />

        <span className="text-xs font-medium">{task.project.name}</span>
      </div>
    </div>
  );
};
