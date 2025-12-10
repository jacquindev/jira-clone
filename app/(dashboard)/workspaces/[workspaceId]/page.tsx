import { protect } from "@/modules/auth/utils";

const Page = async () => {
  await protect();

  return <div>Workspace ID Page</div>;
};

export default Page;
