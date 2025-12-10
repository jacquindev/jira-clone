import { protect } from "@/modules/auth/utils";
import { UpdateProjectForm } from "@/modules/projects/ui/components/update-project/form";

type Props = {
  params: Promise<{ projectId: string }>;
};

const Page = async ({ params }: Props) => {
  await protect();

  const { projectId } = await params;

  return <UpdateProjectForm projectId={projectId} />;
};

export default Page;
