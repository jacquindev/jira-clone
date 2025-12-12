import type { Task } from "@/config/types";
import { PencilIcon } from "lucide-react";

import { GeneratedAvatar } from "@/components/global/generated-avatar";
import { OverviewProperty } from "@/components/global/overview-property";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { useUpdateTaskModal } from "../../hooks/use-update-task-modal";
import { TaskDate } from "./task-date";
import { TaskStatusBadge } from "./task-status-badge";
import { UpdateTaskModal } from "./update-task/modal";

interface TaskOverviewProps {
  task: Task;
}

export const TaskOverview = ({ task }: TaskOverviewProps) => {
  const { open } = useUpdateTaskModal();

  return (
    <>
      <UpdateTaskModal />
      <Card>
        <CardHeader>
          <CardTitle className="lg:text-lg">Overview</CardTitle>
          <CardDescription>An overview of your task details.</CardDescription>
          <CardAction>
            <Button size="sm" variant="outline" onClick={() => open(task.$id)}>
              <PencilIcon />
              <span>Edit</span>
            </Button>
          </CardAction>
        </CardHeader>

        <div className="px-6">
          <Separator />
        </div>

        <CardContent>
          <div className="flex flex-col gap-y-4">
            <OverviewProperty label="Assignee">
              <GeneratedAvatar
                seed={task.assignee.name}
                variant="initials"
                className="size-6"
              />
              <p className="text-sm font-medium">{task.assignee.name}</p>
            </OverviewProperty>

            <OverviewProperty label="Due Date">
              <TaskDate value={task.dueDate} className="text-sm font-medium" />
            </OverviewProperty>

            <OverviewProperty label="Status">
              <TaskStatusBadge status={task.status} />
            </OverviewProperty>
          </div>
        </CardContent>
      </Card>
    </>
  );
};
