"use client";

import { isDefinedError } from "@orpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ExternalLinkIcon,
  FolderOpenIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import React from "react";
import { toast } from "sonner";

import { orpc } from "@/lib/orpc";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useConfirm } from "@/hooks/use-confirm";

import { useUpdateTaskModal } from "../../hooks/use-update-task-modal";
import { UpdateTaskModal } from "./update-task/modal";

interface TaskActionsProps {
  id: string;
  projectId: string;
  children: React.ReactNode;
}

export const TaskActions = ({ id, projectId, children }: TaskActionsProps) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { open } = useUpdateTaskModal();

  const { mutate: remove, isPending: removing } = useMutation(
    orpc.tasks.remove.mutationOptions({
      onSuccess: () => {
        toast.success("Task removed successfully!");
        queryClient.invalidateQueries(
          orpc.tasks.list.queryOptions({ input: { workspaceId } })
        );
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

  const [RemoveDialog, confirmRemove] = useConfirm(
    "Delete Task",
    "This action cannot be undone. This action will permanently remove this task and all its data from our servers.",
    "destructive"
  );

  const handleRemove = async () => {
    const ok = await confirmRemove();
    if (!ok) return;

    remove({ taskId: id });
  };

  const onOpenTask = () => {
    router.push(`/workspaces/${workspaceId}/tasks/${id}`);
  };

  const onOpenProject = () => {
    router.push(`/workspaces/${workspaceId}/projects/${projectId}`);
  };

  return (
    <>
      <RemoveDialog />
      <UpdateTaskModal />
      <div className="flex justify-end">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem
              onClick={onOpenTask}
              disabled={false}
              className="p-[10px]"
            >
              <ExternalLinkIcon className="stroke-2 size-4" />
              <span>Task Details</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={onOpenProject}
              disabled={false}
              className="p-[10px]"
            >
              <FolderOpenIcon className="stroke-2 size-4" />
              <span>Open Project</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => open(id)}
              disabled={false}
              className="p-[10px]"
            >
              <PencilIcon className="stroke-2 size-4" />
              <span>Edit Task</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={handleRemove}
              disabled={removing}
              className="p-[10px]"
              variant="destructive"
            >
              <Trash2Icon className="stroke-2 size-4" />
              <span>Delete Task</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
};
