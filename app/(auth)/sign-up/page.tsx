import { SignUpView } from "@/modules/auth/ui/views/sign-up-view";
import { unprotect } from "@/modules/auth/utils";

const Page = async () => {
  await unprotect();

  return <SignUpView />;
};

export default Page;
