"use client";

import {
  CircleCheckIcon,
  CircleDashedIcon,
  CircleDotDashedIcon,
  CircleDotIcon,
  CircleIcon,
  PlusIcon,
} from "lucide-react";
import { type ReactNode } from "react";

import { TaskStatus } from "@/config/types";
import { snakeCaseToTitleCase } from "@/lib/utils";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useCreateTaskModal } from "@/modules/tasks/hooks/use-create-task-modal";

interface ColumnHeaderProps {
  board: TaskStatus;
  taskCount: number;
}

const statusIconMap: Record<TaskStatus, ReactNode> = {
  [TaskStatus.BACKLOG]: (
    <CircleDashedIcon className="size-[18px] text-pink-400" />
  ),
  [TaskStatus.TODO]: <CircleIcon className="size-[18px] text-orange-400" />,
  [TaskStatus.IN_PROGRESS]: (
    <CircleDotDashedIcon className="size-[18px] text-yellow-400" />
  ),
  [TaskStatus.IN_REVIEW]: (
    <CircleDotIcon className="size-[18px] text-sky-400" />
  ),
  [TaskStatus.DONE]: (
    <CircleCheckIcon className="size-[18px] text-emerald-400" />
  ),
};

export const ColumnHeader = ({ board, taskCount }: ColumnHeaderProps) => {
  const { open } = useCreateTaskModal();

  const Icon = statusIconMap[board];

  return (
    <div className="px-2 py-1.5 items-center flex justify-between">
      <div className="flex items-center gap-x-2">
        {Icon}
        <Label className="font-medium text-sm">
          {snakeCaseToTitleCase(board)}
        </Label>
      </div>
      <div className="flex items-center gap-x-2">
        <Badge className="font-mono size-5 text-xs">{taskCount}</Badge>
        <Button
          className="size-5 shadow-none"
          size="icon-xs"
          variant="outline"
          onClick={open}
        >
          <PlusIcon className="size-3.5 shrink-0" />
        </Button>
      </div>
    </div>
  );
};
