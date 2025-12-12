import { Models, Query } from "node-appwrite";
import { z } from "zod";

import { DATABASE_ID, MEMBERS } from "@/config/constants";
import { Member } from "@/config/types";
import { createAdminClient } from "@/lib/appwrite";
import { base } from "@/lib/middlewares/base";
import { readSecurityMiddleware } from "@/lib/middlewares/security/read";
import { standardSecurityMiddleware } from "@/lib/middlewares/security/standard";
import { sessionMiddleware } from "@/lib/middlewares/session";

import { getMember } from "../queries";

export const listMembers = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(readSecurityMiddleware)
  .route({
    method: "GET",
    path: "/members",
    summary: "List members",
    tags: ["members"],
  })
  .input(z.object({ workspaceId: z.string() }))
  .output(z.custom<Models.RowList<Member>>())
  .handler(async ({ input, context, errors }) => {
    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: input.workspaceId,
    });

    if (!member) {
      throw errors.UNAUTHORIZED();
    }

    const members = await context.tablesDB.listRows<Member>({
      databaseId: DATABASE_ID,
      tableId: MEMBERS,
      queries: [Query.equal("workspaceId", input.workspaceId)],
    });

    const { users } = await createAdminClient();

    const populatedMembers = await Promise.all(
      members.rows.map(async (member) => {
        const user = await users.get({ userId: member.userId });

        return { ...member, name: user.name, email: user.email };
      })
    );

    return { ...members, rows: populatedMembers };
  });
