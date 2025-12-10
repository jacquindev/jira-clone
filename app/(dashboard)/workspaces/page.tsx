import { protect } from "@/modules/auth/utils";
import { getWorkspaces } from "@/modules/workspaces/queries";
import { redirect } from "next/navigation";

const Page = async () => {
  await protect();

  const workspaces = await getWorkspaces();
  const workspaceId = workspaces?.rows?.[0]?.$id;

  if (!workspaceId) {
    redirect("/workspaces/create");
  }

  redirect(`/workspaces/${workspaceId}`);
};

export default Page;
