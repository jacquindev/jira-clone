import { ID, Models, Query } from "node-appwrite";
import { z } from "zod";

import { DATABASE_ID, MEMBERS, PROJECTS, TASKS } from "@/config/constants";
import {
  TaskStatus,
  type Member,
  type Project,
  type Task,
} from "@/config/types";
import { createAdminClient } from "@/lib/appwrite";
import { base } from "@/lib/middlewares/base";
import { readSecurityMiddleware } from "@/lib/middlewares/security/read";
import { standardSecurityMiddleware } from "@/lib/middlewares/security/standard";
import { writeSecurityMiddleware } from "@/lib/middlewares/security/write";
import { sessionMiddleware } from "@/lib/middlewares/session";

import { getMember } from "@/modules/members/queries";

import { createTaskSchema, updateTaskSchema } from "../schema";

export const createTask = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(writeSecurityMiddleware)
  .route({
    method: "POST",
    path: "/tasks",
    summary: "Create a task",
    tags: ["tasks"],
  })
  .input(createTaskSchema)
  .output(z.custom<Task>())
  .handler(async ({ input, context, errors }) => {
    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: input.workspaceId,
    });

    if (!member) {
      throw errors.UNAUTHORIZED();
    }

    const highestPositionTask = await context.tablesDB.listRows<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      queries: [
        Query.equal("workspaceId", input.workspaceId),
        Query.equal("status", input.status),
        Query.orderAsc("position"),
        Query.limit(1),
      ],
    });

    const newPosition =
      highestPositionTask.rows.length > 0
        ? highestPositionTask.rows[0].position + 1000
        : 1000;

    const task = await context.tablesDB.createRow<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      rowId: ID.unique(),
      data: {
        name: input.name,
        status: input.status,
        workspaceId: input.workspaceId,
        projectId: input.projectId,
        dueDate: input.dueDate,
        assigneeId: input.assigneeId,
        position: newPosition,
      },
    });

    return task;
  });

export const listTasks = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(readSecurityMiddleware)
  .route({
    method: "GET",
    path: "/tasks",
    summary: "List tasks",
    tags: ["tasks"],
  })
  .input(
    z.object({
      workspaceId: z.string(),
      projectId: z.string().nullish(),
      assigneeId: z.string().nullish(),
      status: z.enum(TaskStatus).nullish(),
      search: z.string().nullish(),
      dueDate: z.string().nullish(),
    })
  )
  .output(z.custom<Models.RowList<Task>>())
  .handler(async ({ input, context, errors }) => {
    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: input.workspaceId,
    });

    if (!member) {
      throw errors.UNAUTHORIZED();
    }

    const { users } = await createAdminClient();

    const queries = [
      Query.equal("workspaceId", input.workspaceId),
      Query.orderDesc("$createdAt"),
    ];

    if (input.projectId) {
      queries.push(Query.equal("projectId", input.projectId));
    }
    if (input.assigneeId) {
      queries.push(Query.equal("assigneeId", input.assigneeId));
    }
    if (input.status) {
      queries.push(Query.equal("status", input.status));
    }
    if (input.dueDate) {
      queries.push(Query.equal("dueDate", input.dueDate));
    }
    if (input.search) {
      queries.push(Query.search("name", input.search));
    }

    const tasks = await context.tablesDB.listRows<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      queries,
    });

    const projectIds = tasks.rows.map((task) => task.projectId);
    const assigneeIds = tasks.rows.map((task) => task.assigneeId);

    const projects = await context.tablesDB.listRows<Project>({
      databaseId: DATABASE_ID,
      tableId: PROJECTS,
      queries: projectIds.length > 0 ? [Query.contains("$id", projectIds)] : [],
    });

    const members = await context.tablesDB.listRows<Member>({
      databaseId: DATABASE_ID,
      tableId: MEMBERS,
      queries:
        assigneeIds.length > 0 ? [Query.contains("$id", assigneeIds)] : [],
    });

    const assignees = await Promise.all(
      members.rows.map(async (member) => {
        const user = await users.get(member.userId);

        return { ...member, name: user.name, email: user.email };
      })
    );

    const populatedTasks = tasks.rows.map((task) => {
      const project = projects.rows.find(
        (project) => project.$id === task.projectId
      );
      const assignee = assignees.find(
        (assignee) => assignee.$id === task.assigneeId
      );

      return { ...task, project, assignee };
    });

    return { ...tasks, rows: populatedTasks };
  });

export const removeTask = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(writeSecurityMiddleware)
  .route({
    method: "DELETE",
    path: "/tasks/:taskId",
    summary: "Remove a task",
    tags: ["tasks"],
  })
  .input(z.object({ taskId: z.string() }))
  .output(z.void())
  .handler(async ({ input, context, errors }) => {
    const task = await context.tablesDB.getRow<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      rowId: input.taskId,
    });

    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: task.workspaceId,
    });

    if (!member) {
      throw errors.UNAUTHORIZED();
    }

    await context.tablesDB.deleteRow({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      rowId: input.taskId,
    });
  });

export const getTask = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(readSecurityMiddleware)
  .route({
    method: "GET",
    path: "/tasks/:taskId",
    summary: "Get a task",
    tags: ["tasks"],
  })
  .input(z.object({ taskId: z.string() }))
  .output(z.custom<Task>())
  .handler(async ({ input, context, errors }) => {
    const task = await context.tablesDB.getRow<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      rowId: input.taskId,
    });

    const currentMember = await getMember({
      tablesDB: context.tablesDB,
      workspaceId: task.workspaceId,
      userId: context.user.$id,
    });

    if (!currentMember) {
      throw errors.UNAUTHORIZED();
    }

    const { users } = await createAdminClient();

    const project = await context.tablesDB.getRow<Project>({
      databaseId: DATABASE_ID,
      tableId: PROJECTS,
      rowId: task.projectId,
    });

    const member = await context.tablesDB.getRow<Member>({
      databaseId: DATABASE_ID,
      tableId: MEMBERS,
      rowId: task.assigneeId,
    });

    const user = await users.get({ userId: member.userId });

    const assignee = { ...member, name: user.name, email: user.email };

    return { ...task, project, assignee };
  });

export const updateTask = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(writeSecurityMiddleware)
  .route({
    method: "PATCH",
    path: "/tasks/:taskId",
    summary: "Update task",
    tags: ["tasks"],
  })
  .input(updateTaskSchema)
  .output(z.custom<Task>())
  .handler(async ({ input, context, errors }) => {
    const existingTask = await context.tablesDB.getRow<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      rowId: input.taskId,
    });

    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: existingTask.workspaceId,
    });

    if (!member) {
      throw errors.UNAUTHORIZED();
    }

    const task = await context.tablesDB.updateRow<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      rowId: input.taskId,
      data: {
        name: input.name,
        status: input.status,
        projectId: input.projectId,
        assigneeId: input.assigneeId,
        dueDate: input.dueDate,
        description: input.description,
      },
    });

    return task;
  });

export const bulkUpdateTasks = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(writeSecurityMiddleware)
  .route({
    method: "POST",
    path: "/tasks/bulk-update",
    summary: "Bulk update tasks",
    tags: ["tasks"],
  })
  .input(
    z.object({
      tasks: z.array(
        z.object({
          $id: z.string(),
          status: z.enum(TaskStatus),
          position: z.number().int().positive().min(1000).max(1_000_000),
        })
      ),
    })
  )
  .output(z.array(z.custom<Task>()))
  .handler(async ({ input, context, errors }) => {
    const tasksToUpdate = await context.tablesDB.listRows<Task>({
      databaseId: DATABASE_ID,
      tableId: TASKS,
      queries: [
        Query.contains(
          "$id",
          input.tasks.map((task) => task.$id)
        ),
      ],
    });

    const workspaceIds = new Set(
      tasksToUpdate.rows.map((task) => task.workspaceId)
    );

    if (workspaceIds.size !== 1) {
      throw errors.FORBIDDEN({
        message: "All tasks must belong to the same workspace.",
      });
    }

    const workspaceId = workspaceIds.values().next().value;

    if (!workspaceId) {
      throw errors.NOT_FOUND({ message: "Workspace ID is required." });
    }

    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId,
    });

    if (!member) {
      throw errors.UNAUTHORIZED();
    }

    const updatedTasks = await Promise.all(
      input.tasks.map(async (task) => {
        const { $id, status, position } = task;

        return context.tablesDB.updateRow<Task>({
          databaseId: DATABASE_ID,
          tableId: TASKS,
          rowId: $id,
          data: { status, position },
        });
      })
    );

    return updatedTasks;
  });
