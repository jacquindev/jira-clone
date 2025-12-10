import { UserButton } from "@/modules/auth/ui/components/user-button";
import { protect } from "@/modules/auth/utils";

const Page = async () => {
  await protect();

  return (
    <div>
      <UserButton />
    </div>
  );
};

export default Page;
