import { ResponsiveDialog } from "@/components/global/responsive-dialog";
import { useCreateWorkspaceModal } from "@/modules/workspaces/hooks/use-create-workspace-modal";

import { CreateWorkspaceForm } from "./form";

export const CreateWorkspaceModal = () => {
  const { isOpen, setIsOpen, close } = useCreateWorkspaceModal();

  return (
    <ResponsiveDialog open={isOpen} onOpenChange={setIsOpen}>
      <CreateWorkspaceForm onCancel={close} />
    </ResponsiveDialog>
  );
};
