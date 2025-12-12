import { protect } from "@/modules/auth/utils";
import { WorkspaceView } from "@/modules/workspaces/ui/views/workspace-view";

type Props = {
  params: Promise<{ workspaceId: string }>;
};

const Page = async ({ params }: Props) => {
  await protect();

  const { workspaceId } = await params;

  return <WorkspaceView workspaceId={workspaceId} />;
};

export default Page;
