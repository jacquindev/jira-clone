import { SignInView } from "@/modules/auth/ui/views/sign-in-view";
import { unprotect } from "@/modules/auth/utils";

const Page = async () => {
  await unprotect();

  return <SignInView />;
};

export default Page;
