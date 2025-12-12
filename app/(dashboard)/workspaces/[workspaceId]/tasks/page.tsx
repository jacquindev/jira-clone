import { protect } from "@/modules/auth/utils";
import { TasksView } from "@/modules/tasks/ui/views/tasks-view";

const Page = async () => {
  await protect();

  return <TasksView />;
};

export default Page;
