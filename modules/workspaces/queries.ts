import "server-only";

import { Query } from "node-appwrite";

import { DATABASE_ID, MEMBERS, WORKSPACES } from "@/config/constants";
import { Member, Workspace } from "@/config/types";
import { createSessionClient } from "@/lib/appwrite";

export async function getWorkspaces() {
  try {
    const { account, tablesDB } = await createSessionClient();

    const user = await account.get();

    const members = await tablesDB.listRows<Member>({
      databaseId: DATABASE_ID,
      tableId: MEMBERS,
      queries: [Query.equal("userId", user.$id)],
    });

    if (!members.rows.length || members.total === 0) {
      return { rows: [], total: 0 };
    }

    const workspaceIds = members.rows.map((member) => member.workspaceId);

    const workspaces = await tablesDB.listRows<Workspace>({
      databaseId: DATABASE_ID,
      tableId: WORKSPACES,
      queries: [
        Query.orderDesc("$createdAt"),
        Query.contains("$id", workspaceIds),
      ],
    });

    return workspaces;
  } catch {
    return { rows: [], total: 0 };
  }
}

export async function getWorkspaceName(workspaceId: string) {
  try {
    const { tablesDB } = await createSessionClient();

    const workspace = await tablesDB.getRow<Workspace>({
      databaseId: DATABASE_ID,
      tableId: WORKSPACES,
      rowId: workspaceId,
    });

    return {
      name: workspace.name,
      imageUrl: workspace.imageUrl,
    };
  } catch {
    return { name: null, imageUrl: null };
  }
}
