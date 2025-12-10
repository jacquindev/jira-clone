import { protect } from "@/modules/auth/utils";
import { UpdateWorkspaceForm } from "@/modules/workspaces/ui/components/update-workspace/form";

type Props = {};

const Page = async (props: Props) => {
  await protect();

  return <UpdateWorkspaceForm />;
};

export default Page;
