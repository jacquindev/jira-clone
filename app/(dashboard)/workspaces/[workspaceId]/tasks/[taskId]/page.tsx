import { protect } from "@/modules/auth/utils";
import { TaskView } from "@/modules/tasks/ui/views/task-view";

type Props = {
  params: Promise<{
    workspaceId: string;
    taskId: string;
  }>;
};

const Page = async ({ params }: Props) => {
  await protect();

  const { workspaceId, taskId } = await params;

  return <TaskView workspaceId={workspaceId} taskId={taskId} />;
};

export default Page;
