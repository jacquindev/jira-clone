"use client";

import { ResponsiveDialog } from "@/components/global/responsive-dialog";

import { useCreateTaskModal } from "@/modules/tasks/hooks/use-create-task-modal";
import { CreateTaskForm } from "./form";

export const CreateTaskModal = () => {
  const { isOpen, setIsOpen, close } = useCreateTaskModal();

  return (
    <ResponsiveDialog open={isOpen} onOpenChange={setIsOpen}>
      <CreateTaskForm onCancel={close} />
    </ResponsiveDialog>
  );
};
