import { env } from "@/lib/env";

export const AUTH_COOKIE = "jira_clone_session";

export const DATABASE_ID = env.NEXT_PUBLIC_APPWRITE_DATABASE;
export const BUCKET_ID = env.NEXT_PUBLIC_APPWRITE_BUCKET;

export const WORKSPACES = env.NEXT_PUBLIC_APPWRITE_WORKSPACES_TABLE;
export const MEMBERS = env.NEXT_PUBLIC_APPWRITE_MEMBERS_TABLE;
export const PROJECTS = env.NEXT_PUBLIC_APPWRITE_PROJECTS_TABLE;
export const TASKS = env.NEXT_PUBLIC_APPWRITE_TASKS_TABLE;
