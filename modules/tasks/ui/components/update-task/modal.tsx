"use client";

import { ResponsiveDialog } from "@/components/global/responsive-dialog";

import { useUpdateTaskModal } from "@/modules/tasks/hooks/use-update-task-modal";
import { UpdateTaskForm } from "./form";

export const UpdateTaskModal = () => {
  const { taskId, close } = useUpdateTaskModal();

  return (
    <ResponsiveDialog open={!!taskId} onOpenChange={close}>
      {taskId && <UpdateTaskForm onCancel={close} taskId={taskId} />}
    </ResponsiveDialog>
  );
};
