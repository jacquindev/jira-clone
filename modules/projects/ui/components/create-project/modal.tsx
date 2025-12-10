import { ResponsiveDialog } from "@/components/global/responsive-dialog";

import { useCreateProjectModal } from "@/modules/projects/hooks/use-create-project-modal";

import { CreateProjectForm } from "./form";

export const CreateProjectModal = () => {
  const { isOpen, setIsOpen, close } = useCreateProjectModal();

  return (
    <ResponsiveDialog open={isOpen} onOpenChange={setIsOpen}>
      <CreateProjectForm onCancel={close} />
    </ResponsiveDialog>
  );
};
