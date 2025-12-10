import { protect } from "@/modules/auth/utils";
import { CreateWorkspaceForm } from "@/modules/workspaces/ui/components/create-workspace/form";

const Page = async () => {
  await protect();

  return <CreateWorkspaceForm />;
};

export default Page;
