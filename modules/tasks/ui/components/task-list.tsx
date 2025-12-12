"use client";

import { formatDistanceToNowStrict } from "date-fns";
import { ClockIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

import type { Task } from "@/config/types";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Item, ItemContent, ItemTitle } from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";

import { useCreateTaskModal } from "../../hooks/use-create-task-modal";

interface TaskListProps {
  data: Task[];
  total: number;
}

export const TaskList = ({ data, total }: TaskListProps) => {
  const { open } = useCreateTaskModal();
  const { workspaceId } = useParams<{ workspaceId: string }>();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold tracking-tight flex items-center gap-2">
          Tasks
          <span className="text-muted-foreground font-normal">({total})</span>
        </CardTitle>
        <CardDescription>Overview of all your tasks.</CardDescription>
        <CardAction>
          <Button variant="muted" size="icon-xs" onClick={open}>
            <PlusIcon className="size-4" />
          </Button>
        </CardAction>
      </CardHeader>

      <div className="px-6">
        <Separator />
      </div>

      <CardContent className="flex flex-col gap-6">
        <ul className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {data.slice(0, 2).map((task) => (
            <li key={task.$id}>
              <Link
                href={`/workspaces/${workspaceId}/tasks/${task.$id}`}
                className="block"
              >
                <Item
                  variant="outline"
                  className="bg-background border hover:border-foreground/20 transition rounded-md"
                >
                  <ItemContent>
                    <ItemTitle className="font-medium">{task.name}</ItemTitle>

                    <div className="flex items-center gap-x-2 text-xs text-muted-foreground">
                      <span className="text-sm">{task.project?.name}</span>

                      <span className="size-1 rounded-full bg-neutral-300 dark:bg-neutral-600" />

                      <div className="flex items-center gap-x-1">
                        <ClockIcon className="size-3 opacity-70" />
                        <span className="truncate">
                          {formatDistanceToNowStrict(new Date(task.dueDate), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                    </div>
                  </ItemContent>
                </Item>
              </Link>
            </li>
          ))}
        </ul>

        <p className="text-sm text-muted-foreground text-center hidden first-of-type:block mx-auto w-full">
          No tasks found
        </p>

        {data.length > 1 && (
          <Button
            variant="muted"
            asChild
            className="w-full rounded-md hover:bg-muted transition"
          >
            <Link href={`/workspaces/${workspaceId}/tasks`}>
              Show All Tasks
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
