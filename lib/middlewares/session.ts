import { createSessionClient } from "../appwrite";
import { base } from "./base";

export const sessionMiddleware = base
  .$context<{ request: Request }>()
  .middleware(async ({ next, errors }) => {
    const { account, storage, tablesDB, databases } =
      await createSessionClient();

    let user;

    try {
      user = await account.get();
    } catch {
      throw errors.UNAUTHORIZED({ message: "Session expired." });
    }

    return next({
      context: {
        account,
        tablesDB,
        storage,
        databases,
        user,
      },
    });
  });
