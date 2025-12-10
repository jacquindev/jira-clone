"use server";

import { cookies } from "next/headers";
import {
  Account,
  Client,
  Databases,
  Storage,
  TablesDB,
  Users,
} from "node-appwrite";

import { AUTH_COOKIE } from "@/config/constants";

import { env } from "./env";
import { env as envServer } from "./env.server";

export async function createAdminClient() {
  const client = new Client()
    .setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
    .setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT)
    .setKey(envServer.NEXT_APPWRITE_KEY);

  return {
    get account() {
      return new Account(client);
    },
    get users() {
      return new Users(client);
    },
  };
}

export async function createSessionClient() {
  const session = (await cookies()).get(AUTH_COOKIE);

  if (!session || !session.value) {
    throw new Error("Unauthorized.");
  }

  const client = new Client()
    .setEndpoint(env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
    .setProject(env.NEXT_PUBLIC_APPWRITE_PROJECT)
    .setSession(session.value);

  return {
    get account() {
      return new Account(client);
    },
    get storage() {
      return new Storage(client);
    },
    get tablesDB() {
      return new TablesDB(client);
    },
    get databases() {
      return new Databases(client);
    },
  };
}
