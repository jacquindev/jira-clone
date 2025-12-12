import {
  CircleCheckIcon,
  CircleDashedIcon,
  CircleDotDashedIcon,
  CircleDotIcon,
  CircleIcon,
} from "lucide-react";

import { TaskStatus } from "@/config/types";
import { cn, snakeCaseToTitleCase } from "@/lib/utils";

import { Badge } from "@/components/ui/badge";

interface TaskStatusBadgeProps {
  status: TaskStatus;
}

const taskConfig = {
  [TaskStatus.BACKLOG]: {
    icon: CircleDashedIcon,
    bgColor:
      "bg-linear-to-br from-pink-500 to-pink-800 text-white hover:from-pink-500/80 hover:to-pink-800/80",
  },
  [TaskStatus.DONE]: {
    icon: CircleCheckIcon,
    bgColor:
      "bg-linear-to-br from-emerald-500 to-emerald-800 text-white hover:from-emerald-500/80 hover:to-emerald-800/80",
  },
  [TaskStatus.IN_PROGRESS]: {
    icon: CircleDotDashedIcon,
    bgColor:
      "bg-linear-to-br from-yellow-500 to-yellow-800 text-white hover:from-yellow-500/80 hover:to-yellow-800/80",
  },
  [TaskStatus.IN_REVIEW]: {
    icon: CircleDotIcon,
    bgColor:
      "bg-linear-to-br from-sky-500 to-sky-800 text-white hover:from-sky-500/80 hover:to-sky-800/80",
  },
  [TaskStatus.TODO]: {
    icon: CircleIcon,
    bgColor:
      "bg-linear-to-br from-orange-500 to-orange-800 text-white hover:from-orange-500/80 hover:to-orange-800/80",
  },
};

export const TaskStatusBadge = ({ status }: TaskStatusBadgeProps) => {
  const Icon = taskConfig[status].icon;
  const bgColor = taskConfig[status].bgColor;

  return (
    <Badge variant={null} className={cn("border-transparent text-xs", bgColor)}>
      <Icon className={cn("size-3 shrink-0")} />
      {snakeCaseToTitleCase(status)}
    </Badge>
  );
};
