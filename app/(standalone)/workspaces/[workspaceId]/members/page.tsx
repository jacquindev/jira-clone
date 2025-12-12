import { protect } from "@/modules/auth/utils";
import { MembersView } from "@/modules/members/ui/views/members-view";

type Props = {
  params: Promise<{ workspaceId: string }>;
};

const Page = async ({ params }: Props) => {
  await protect();

  const { workspaceId } = await params;

  return <MembersView workspaceId={workspaceId} />;
};

export default Page;
