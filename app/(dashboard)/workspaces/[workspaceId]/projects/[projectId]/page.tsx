import { protect } from "@/modules/auth/utils";
import { ProjectView } from "@/modules/projects/ui/views/project-view";

type Props = {
  params: Promise<{ projectId: string }>;
};

const Page = async ({ params }: Props) => {
  await protect();

  const { projectId } = await params;

  return <ProjectView projectId={projectId} />;
};

export default Page;
