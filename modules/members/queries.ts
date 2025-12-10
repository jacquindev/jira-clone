import "server-only";

import { Query, TablesDB } from "node-appwrite";

import { DATABASE_ID, MEMBERS } from "@/config/constants";
import { Member } from "@/config/types";

export async function getMember({
  tablesDB,
  userId,
  workspaceId,
}: {
  tablesDB: TablesDB;
  userId: string;
  workspaceId: string;
}) {
  const members = await tablesDB.listRows<Member>({
    databaseId: DATABASE_ID,
    tableId: MEMBERS,
    queries: [
      Query.equal("workspaceId", workspaceId),
      Query.equal("userId", userId),
    ],
  });

  return members.rows[0];
}
