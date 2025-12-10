import "server-only";

import { createSessionClient } from "@/lib/appwrite";
import { redirect } from "next/navigation";
import { cache } from "react";

async function getCurrentUser() {
  try {
    const { account } = await createSessionClient();
    return await account.get();
  } catch {
    return null;
  }
}

async function protectedSession() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  return;
}

async function unprotectedSession() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/workspaces");
  }
  return;
}

export const protect = cache(protectedSession);
export const unprotect = cache(unprotectedSession);
