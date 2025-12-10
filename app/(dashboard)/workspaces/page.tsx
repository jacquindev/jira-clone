import { protect } from "@/modules/auth/utils";

const Page = async () => {
  await protect();

  return <div>Workspaces Page</div>;
};

export default Page;
