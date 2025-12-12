"use client";

import { isDefinedError } from "@orpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronRightIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import type { Project, Task } from "@/config/types";
import { useConfirm } from "@/hooks/use-confirm";
import { orpc } from "@/lib/orpc";

import { GeneratedAvatar } from "@/components/global/generated-avatar";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface TaskBreadcrumbsProps {
  workspaceId: string;
  project: Project;
  task: Task;
}

export const TaskBreadcrumbs = ({
  workspaceId,
  project,
  task,
}: TaskBreadcrumbsProps) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { mutate, isPending } = useMutation(
    orpc.tasks.remove.mutationOptions({
      onSuccess: () => {
        toast.success("Task removed successfully!");
        queryClient.invalidateQueries(
          orpc.tasks.list.queryOptions({ input: { workspaceId } })
        );
        router.push(`/workspaces/${workspaceId}/tasks`);
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Failed to delete task. Please try again.");
        }
      },
    })
  );

  const [ConfirmDialog, confirm] = useConfirm(
    "Delete Task",
    "This action cannot be undone. This will completely remove this task from our servers.",
    "destructive"
  );

  const handleRemoveTask = async () => {
    const ok = await confirm();
    if (!ok) return;

    mutate({ taskId: task.$id });
  };

  return (
    <>
      <ConfirmDialog />
      <header className="flex items-center w-full">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-x-2 md:gap-x-3"
        >
          <ol className="flex items-center gap-x-2 md:gap-x-3">
            <li className="flex items-center gap-x-2 md:gap-x-3">
              <GeneratedAvatar
                seed={project.name}
                imageUrl={project.imageUrl}
                variant="glass"
                className="rounded-md size-6 lg:size-8 shrink-0"
              />
              <Link
                href={`/workspaces/${workspaceId}/projects/${project.$id}`}
                prefetch
                className="text-sm md:text-base lg:text-lg font-semibold text-muted-foreground hover:text-foreground transition"
              >
                {project.name}
              </Link>
            </li>

            <ChevronRightIcon className="size-4 lg:size-5 text-muted-foreground shrink-0" />

            <li aria-current="page">
              <span className="text-sm md:text-base lg:text-lg font-semibold text-foreground">
                {task.name}
              </span>
            </li>
          </ol>
        </nav>

        <Button
          className="ml-auto flex items-center gap-x-1"
          variant="destructive"
          size="sm"
          disabled={isPending}
          onClick={handleRemoveTask}
        >
          {isPending ? (
            <>
              <Spinner className="size-4" />
              <span className="hidden sm:inline">Deleting task...</span>
            </>
          ) : (
            <>
              <Trash2Icon className="size-4" />
              <span className="hidden sm:inline">Delete Task</span>
            </>
          )}
        </Button>
      </header>
    </>
  );
};
