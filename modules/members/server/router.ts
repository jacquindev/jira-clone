import { Models, Query } from "node-appwrite";
import { z } from "zod";

import { DATABASE_ID, MEMBERS } from "@/config/constants";
import { MemberRole, type Member } from "@/config/types";
import { createAdminClient } from "@/lib/appwrite";
import { base } from "@/lib/middlewares/base";
import { readSecurityMiddleware } from "@/lib/middlewares/security/read";
import { standardSecurityMiddleware } from "@/lib/middlewares/security/standard";
import { sessionMiddleware } from "@/lib/middlewares/session";

import { heavyWriteSecurityMiddleware } from "@/lib/middlewares/security/heavy-write";
import { writeSecurityMiddleware } from "@/lib/middlewares/security/write";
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

export const removeMember = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(heavyWriteSecurityMiddleware)
  .route({
    method: "DELETE",
    path: "/members/:memberId",
    summary: "Remove a member",
    tags: ["members"],
  })
  .input(z.object({ memberId: z.string() }))
  .output(z.void())
  .handler(async ({ input, context, errors }) => {
    const memberToDelete = await context.tablesDB.getRow<Member>({
      databaseId: DATABASE_ID,
      tableId: MEMBERS,
      rowId: input.memberId,
    });

    const allMembersInWorkspace = await context.tablesDB.listRows<Member>({
      databaseId: DATABASE_ID,
      tableId: MEMBERS,
      queries: [Query.equal("workspaceId", memberToDelete.workspaceId)],
    });

    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: memberToDelete.workspaceId,
    });

    if (!member) {
      throw errors.UNAUTHORIZED();
    }

    if (member.id !== memberToDelete.$id && member.role !== MemberRole.ADMIN) {
      throw errors.UNAUTHORIZED();
    }

    if (allMembersInWorkspace.total === 1) {
      throw errors.FORBIDDEN({
        message: "Cannot delete the only member in workspace.",
      });
    }

    await context.tablesDB.deleteRow({
      databaseId: DATABASE_ID,
      tableId: MEMBERS,
      rowId: input.memberId,
    });
  });

export const updateMember = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(writeSecurityMiddleware)
  .route({
    method: "PATCH",
    path: "/members/:memberId",
    summary: "Update a member",
    tags: ["members"],
  })
  .input(
    z.object({
      memberId: z.string(),
      role: z.enum(MemberRole),
    })
  )
  .output(z.custom<Member>())
  .handler(async ({ input, context, errors }) => {
    const memberToUpdate = await context.tablesDB.getRow<Member>({
      databaseId: DATABASE_ID,
      tableId: MEMBERS,
      rowId: input.memberId,
    });

    const allMembersInWorkspace = await context.tablesDB.listRows<Member>({
      databaseId: DATABASE_ID,
      tableId: MEMBERS,
      queries: [Query.equal("workspaceId", memberToUpdate.workspaceId)],
    });

    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: memberToUpdate.workspaceId,
    });

    if (!member) {
      throw errors.UNAUTHORIZED();
    }

    if (member.role !== MemberRole.ADMIN) {
      throw errors.UNAUTHORIZED();
    }

    if (allMembersInWorkspace.total === 1) {
      throw errors.FORBIDDEN({
        message: "Cannot downgrade the only member in workspace.",
      });
    }

    const updatedMember = await context.tablesDB.updateRow<Member>({
      databaseId: DATABASE_ID,
      tableId: MEMBERS,
      rowId: input.memberId,
      data: { role: input.role },
    });

    if (!updateMember) {
      throw errors.INTERNAL_SERVER_ERROR();
    }

    return updatedMember;
  });
