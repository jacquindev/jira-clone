import { endOfMonth, startOfMonth, subMonths } from "date-fns";
import { ID, Models, Query } from "node-appwrite";
import { z } from "zod";

import {
  BUCKET_ID,
  DATABASE_ID,
  MEMBERS,
  TASKS,
  WORKSPACES,
} from "@/config/constants";
import {
  Member,
  MemberRole,
  Task,
  TaskStatus,
  type Workspace,
} from "@/config/types";
import { base } from "@/lib/middlewares/base";
import { heavyWriteSecurityMiddleware } from "@/lib/middlewares/security/heavy-write";
import { readSecurityMiddleware } from "@/lib/middlewares/security/read";
import { standardSecurityMiddleware } from "@/lib/middlewares/security/standard";
import { writeSecurityMiddleware } from "@/lib/middlewares/security/write";
import { sessionMiddleware } from "@/lib/middlewares/session";
import { generateInviteCode } from "@/lib/utils";

import { getMember } from "@/modules/members/queries";

import { createWorkspaceSchema, updateWorkspaceSchema } from "../schema";

export const listWorkspaces = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(readSecurityMiddleware)
  .route({
    method: "GET",
    path: "/workspaces",
    summary: "List all workspaces",
    tags: ["workspaces"],
  })
  .input(z.void())
  .output(z.custom<Models.RowList<Workspace>>())
  .handler(async ({ context }) => {
    const members = await context.tablesDB.listRows({
      databaseId: DATABASE_ID,
      tableId: MEMBERS,
      queries: [Query.equal("userId", context.user.$id)],
    });

    if (!members.rows.length || members.total === 0) {
      return { rows: [], total: 0 };
    }

    const workspaceIds = members.rows.map((member) => member.workspaceId);

    const workspaces = await context.tablesDB.listRows<Workspace>({
      databaseId: DATABASE_ID,
      tableId: WORKSPACES,
      queries: [
        Query.orderDesc("$createdAt"),
        Query.contains("$id", workspaceIds),
      ],
    });

    return workspaces;
  });

export const createWorkspace = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(heavyWriteSecurityMiddleware)
  .route({
    method: "POST",
    path: "/workspaces",
    summary: "Create new workspace",
    tags: ["workspaces"],
  })
  .input(createWorkspaceSchema)
  .output(z.custom<Workspace>())
  .handler(async ({ input, context, errors }) => {
    let uploadedImageUrl: string | undefined;

    if (input.image instanceof File) {
      const file = await context.storage.createFile({
        bucketId: BUCKET_ID,
        fileId: ID.unique(),
        file: input.image,
      });

      const arrayBuffer = await context.storage.getFileView({
        bucketId: BUCKET_ID,
        fileId: file.$id,
      });

      const mimeType = input.image.type || "image/png";

      uploadedImageUrl = `data:${mimeType};base64,${Buffer.from(
        arrayBuffer
      ).toString("base64")}`;
    }

    const workspace = await context.tablesDB.createRow<Workspace>({
      databaseId: DATABASE_ID,
      tableId: WORKSPACES,
      rowId: ID.unique(),
      data: {
        name: input.name,
        userId: context.user.$id,
        imageUrl: uploadedImageUrl,
        inviteCode: generateInviteCode(),
      },
    });

    if (!workspace) {
      throw errors.INTERNAL_SERVER_ERROR({
        message: "Failed to create workspace.",
      });
    }

    await context.tablesDB.createRow({
      databaseId: DATABASE_ID,
      tableId: MEMBERS,
      rowId: ID.unique(),
      data: {
        userId: context.user.$id,
        workspaceId: workspace.$id,
        role: MemberRole.ADMIN,
      },
    });

    return workspace;
  });

export const updateWorkspace = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(heavyWriteSecurityMiddleware)
  .route({
    method: "PATCH",
    path: "/workspaces/:workspaceId",
    summary: "Update a workspace",
    tags: ["workspaces"],
  })
  .input(updateWorkspaceSchema)
  .output(z.custom<Workspace>())
  .handler(async ({ input, context, errors }) => {
    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: input.workspaceId,
    });

    if (!member || member.role !== MemberRole.ADMIN) {
      throw errors.UNAUTHORIZED();
    }

    let uploadedImageUrl: string | undefined;

    if (input.image instanceof File) {
      const file = await context.storage.createFile({
        bucketId: BUCKET_ID,
        fileId: ID.unique(),
        file: input.image,
      });

      const arrayBuffer = await context.storage.getFileView({
        bucketId: BUCKET_ID,
        fileId: file.$id,
      });

      const mimeType = input.image.type || "image/png";

      uploadedImageUrl = `data:${mimeType};base64,${Buffer.from(
        arrayBuffer
      ).toString("base64")}`;
    } else {
      uploadedImageUrl = input.image;
    }

    const workspace = await context.tablesDB.updateRow<Workspace>({
      databaseId: DATABASE_ID,
      tableId: WORKSPACES,
      rowId: input.workspaceId,
      data: {
        name: input.name,
        imageUrl: uploadedImageUrl,
      },
    });

    if (!workspace) {
      throw errors.INTERNAL_SERVER_ERROR({
        message: "Failed to update workspace.",
      });
    }

    return workspace;
  });

export const getWorkspace = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(readSecurityMiddleware)
  .route({
    method: "GET",
    path: "/workspaces/:workspaceId",
    summary: "Get a workspace",
    tags: ["workspaces"],
  })
  .input(z.object({ workspaceId: z.string() }))
  .output(z.custom<Workspace>())
  .handler(async ({ input, context, errors }) => {
    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: input.workspaceId,
    });

    if (!member) {
      throw errors.UNAUTHORIZED();
    }

    const workspace = await context.tablesDB.getRow<Workspace>({
      databaseId: DATABASE_ID,
      tableId: WORKSPACES,
      rowId: input.workspaceId,
    });

    if (!workspace) {
      throw errors.INTERNAL_SERVER_ERROR();
    }

    return workspace;
  });

export const resetInviteCode = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(writeSecurityMiddleware)
  .route({
    method: "POST",
    path: "/workspaces/:workspaceId",
    summary: "Reset invite code",
    tags: ["workspaces"],
  })
  .input(z.object({ workspaceId: z.string() }))
  .output(z.custom<Workspace>())
  .handler(async ({ input, context, errors }) => {
    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: input.workspaceId,
    });

    if (!member || member.role !== MemberRole.ADMIN) {
      throw errors.UNAUTHORIZED();
    }

    const workspace = await context.tablesDB.updateRow<Workspace>({
      databaseId: DATABASE_ID,
      tableId: WORKSPACES,
      rowId: input.workspaceId,
      data: {
        inviteCode: generateInviteCode(),
      },
    });

    if (!workspace) {
      throw errors.NOT_FOUND({ message: "Workspace not found" });
    }

    return workspace;
  });

export const removeWorkspace = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(heavyWriteSecurityMiddleware)
  .route({
    method: "DELETE",
    path: "/workspaces/:workspaceId",
    summary: "Remove a workspace",
    tags: ["workspace"],
  })
  .input(z.object({ workspaceId: z.string() }))
  .output(z.void())
  .handler(async ({ input, context, errors }) => {
    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: input.workspaceId,
    });

    if (!member || member.role !== MemberRole.ADMIN) {
      throw errors.UNAUTHORIZED();
    }

    // TODO: Delete members, projects, and tasks

    await context.tablesDB.deleteRow({
      databaseId: DATABASE_ID,
      tableId: WORKSPACES,
      rowId: input.workspaceId,
    });
  });

export const joinWorkspace = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(writeSecurityMiddleware)
  .route({
    method: "POST",
    path: "/workspace/:workspaceId/join",
    summary: "Join a workspace",
    tags: ["workspaces"],
  })
  .input(
    z.object({
      workspaceId: z.string(),
      inviteCode: z.string(),
    })
  )
  .output(
    z.object({
      workspace: z.custom<Workspace>(),
      member: z.custom<Member>(),
    })
  )
  .handler(async ({ input, context, errors }) => {
    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: input.workspaceId,
    });

    if (member) {
      throw errors.FORBIDDEN({
        message: "You are already a member of this workspace.",
      });
    }

    const workspace = await context.tablesDB.getRow<Workspace>({
      databaseId: DATABASE_ID,
      tableId: WORKSPACES,
      rowId: input.workspaceId,
    });

    if (!workspace) {
      throw errors.NOT_FOUND({ message: "Workspace not found" });
    }

    if (workspace.inviteCode !== input.inviteCode) {
      throw errors.FORBIDDEN({ message: "Invalid invite code." });
    }

    const createMember = await context.tablesDB.createRow<Member>({
      databaseId: DATABASE_ID,
      tableId: MEMBERS,
      rowId: ID.unique(),
      data: {
        workspaceId: input.workspaceId,
        userId: context.user.$id,
        member: MemberRole.MEMBER,
      },
    });

    if (!createMember) {
      throw errors.INTERNAL_SERVER_ERROR();
    }

    return {
      workspace,
      member: createMember,
    };
  });

export const getWorkspaceAnalytics = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(readSecurityMiddleware)
  .route({
    method: "GET",
    path: "/workspaces/:workspaceId/analytics",
    summary: "Workspace analytics",
    tags: ["workspaces"],
  })
  .input(z.object({ workspaceId: z.string() }))
  .output(
    z.object({
      taskCount: z.number(),
      taskDifference: z.number(),
      assignedTaskCount: z.number(),
      assignedTaskDifference: z.number(),
      completeTaskCount: z.number(),
      completeTaskDifference: z.number(),
      incompleteTaskCount: z.number(),
      incompleteTaskDifference: z.number(),
      overdueTaskCount: z.number(),
      overdueTaskDifference: z.number(),
    })
  )
  .handler(async ({ input, context, errors }) => {
    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: input.workspaceId,
    });

    if (!member) {
      throw errors.UNAUTHORIZED();
    }

    const now = new Date();
    const thisMonthStart = startOfMonth(now);
    const thisMonthEnd = endOfMonth(now);
    const lastMonthStart = startOfMonth(subMonths(now, 1));
    const lastMonthEnd = endOfMonth(subMonths(now, 1));

    const thisMonthTasks = await context.tablesDB.listRows<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      queries: [
        Query.equal("workspaceId", input.workspaceId),
        Query.greaterThanEqual("$createdAt", thisMonthStart.toISOString()),
        Query.lessThanEqual("$createdAt", thisMonthEnd.toISOString()),
      ],
    });

    const lastMonthTasks = await context.tablesDB.listRows<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      queries: [
        Query.equal("workspaceId", input.workspaceId),
        Query.greaterThanEqual("$createdAt", lastMonthStart.toISOString()),
        Query.lessThanEqual("$createdAt", lastMonthEnd.toISOString()),
      ],
    });

    const taskCount = thisMonthTasks.total;
    const taskDifference = taskCount - lastMonthTasks.total;

    const thisMonthAssignedTasks = await context.tablesDB.listRows<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      queries: [
        Query.equal("workspaceId", input.workspaceId),
        Query.equal("assigneeId", member.$id),
        Query.greaterThanEqual("$createdAt", thisMonthStart.toISOString()),
        Query.lessThanEqual("$createdAt", thisMonthEnd.toISOString()),
      ],
    });

    const lastMonthAssignedTasks = await context.tablesDB.listRows<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      queries: [
        Query.equal("workspaceId", input.workspaceId),
        Query.equal("assigneeId", member.$id),
        Query.greaterThanEqual("$createdAt", lastMonthStart.toISOString()),
        Query.lessThanEqual("$createdAt", lastMonthEnd.toISOString()),
      ],
    });

    const assignedTaskCount = thisMonthAssignedTasks.total;
    const assignedTaskDifference =
      assignedTaskCount - lastMonthAssignedTasks.total;

    const thisMonthIncompleteTasks = await context.tablesDB.listRows<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      queries: [
        Query.equal("workspaceId", input.workspaceId),
        Query.notEqual("status", TaskStatus.DONE),
        Query.greaterThanEqual("$createdAt", thisMonthStart.toISOString()),
        Query.lessThanEqual("$createdAt", thisMonthEnd.toISOString()),
      ],
    });

    const lastMonthIncompleteTasks = await context.tablesDB.listRows<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      queries: [
        Query.equal("workspaceId", input.workspaceId),
        Query.notEqual("status", TaskStatus.DONE),
        Query.greaterThanEqual("$createdAt", lastMonthStart.toISOString()),
        Query.lessThanEqual("$createdAt", lastMonthEnd.toISOString()),
      ],
    });

    const incompleteTaskCount = thisMonthIncompleteTasks.total;
    const incompleteTaskDifference =
      incompleteTaskCount - lastMonthIncompleteTasks.total;

    const thisMonthCompleteTasks = await context.tablesDB.listRows<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      queries: [
        Query.equal("workspaceId", input.workspaceId),
        Query.equal("status", TaskStatus.DONE),
        Query.greaterThanEqual("$createdAt", thisMonthStart.toISOString()),
        Query.lessThanEqual("$createdAt", thisMonthEnd.toISOString()),
      ],
    });

    const lastMonthCompleteTasks = await context.tablesDB.listRows<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      queries: [
        Query.equal("workspaceId", input.workspaceId),
        Query.equal("status", TaskStatus.DONE),
        Query.greaterThanEqual("$createdAt", lastMonthStart.toISOString()),
        Query.lessThanEqual("$createdAt", lastMonthEnd.toISOString()),
      ],
    });

    const completeTaskCount = thisMonthCompleteTasks.total;
    const completeTaskDifference =
      completeTaskCount - lastMonthCompleteTasks.total;

    const thisMonthOverdueTasks = await context.tablesDB.listRows<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      queries: [
        Query.equal("workspaceId", input.workspaceId),
        Query.notEqual("status", TaskStatus.DONE),
        Query.lessThan("dueDate", now.toISOString()),
        Query.greaterThanEqual("$createdAt", thisMonthStart.toISOString()),
        Query.lessThanEqual("$createdAt", thisMonthEnd.toISOString()),
      ],
    });

    const lastMonthOverdueTasks = await context.tablesDB.listRows<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      queries: [
        Query.equal("workspaceId", input.workspaceId),
        Query.notEqual("status", TaskStatus.DONE),
        Query.lessThan("dueDate", now.toISOString()),
        Query.greaterThanEqual("$createdAt", lastMonthStart.toISOString()),
        Query.lessThanEqual("$createdAt", lastMonthEnd.toISOString()),
      ],
    });

    const overdueTaskCount = thisMonthOverdueTasks.total;
    const overdueTaskDifference =
      overdueTaskCount - lastMonthOverdueTasks.total;

    return {
      taskCount,
      taskDifference,
      assignedTaskCount,
      assignedTaskDifference,
      completeTaskCount,
      completeTaskDifference,
      incompleteTaskCount,
      incompleteTaskDifference,
      overdueTaskCount,
      overdueTaskDifference,
    };
  });
