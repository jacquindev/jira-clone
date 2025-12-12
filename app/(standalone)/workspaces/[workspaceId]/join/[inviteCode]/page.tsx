import { protect } from "@/modules/auth/utils";
import { getWorkspaceInfo } from "@/modules/workspaces/queries";
import { JoinWorkspaceView } from "@/modules/workspaces/ui/views/join-workspace-view";

type Props = {
  params: Promise<{
    workspaceId: string;
    inviteCode: string;
  }>;
};

const Page = async ({ params }: Props) => {
  await protect();

  const { workspaceId, inviteCode } = await params;

  const workspace = await getWorkspaceInfo(workspaceId);

  return (
    <JoinWorkspaceView
      workspaceId={workspaceId}
      inviteCode={inviteCode}
      workspaceName={workspace.name}
      workspaceImage={workspace.imageUrl}
    />
  );
};

export default Page;
