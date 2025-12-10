import { ID, Models, Query } from "node-appwrite";
import { z } from "zod";

import { BUCKET_ID, DATABASE_ID, PROJECTS } from "@/config/constants";
import { type Project } from "@/config/types";
import { base } from "@/lib/middlewares/base";
import { heavyWriteSecurityMiddleware } from "@/lib/middlewares/security/heavy-write";
import { readSecurityMiddleware } from "@/lib/middlewares/security/read";
import { standardSecurityMiddleware } from "@/lib/middlewares/security/standard";
import { sessionMiddleware } from "@/lib/middlewares/session";
import { getMember } from "@/modules/members/queries";

import { createProjectSchema, updateProjectSchema } from "../schema";

export const listProjects = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(readSecurityMiddleware)
  .route({
    method: "GET",
    path: "/projects",
    summary: "List all projects",
    tags: ["projects"],
  })
  .input(z.object({ workspaceId: z.string() }))
  .output(z.custom<Models.RowList<Project>>())
  .handler(async ({ input, context, errors }) => {
    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: input.workspaceId,
    });

    if (!member) {
      throw errors.UNAUTHORIZED();
    }

    const projects = await context.tablesDB.listRows<Project>({
      databaseId: DATABASE_ID,
      tableId: PROJECTS,
      queries: [
        Query.equal("workspaceId", input.workspaceId),
        Query.orderDesc("$createdAt"),
      ],
    });

    return projects;
  });

export const createProject = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(heavyWriteSecurityMiddleware)
  .route({
    method: "POST",
    path: "/projects",
    summary: "Create a project",
    tags: ["projects"],
  })
  .input(createProjectSchema)
  .output(z.custom<Project>())
  .handler(async ({ input, context, errors }) => {
    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: input.workspaceId,
    });

    if (!member) {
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
    }

    const project = await context.tablesDB.createRow<Project>({
      databaseId: DATABASE_ID,
      tableId: PROJECTS,
      rowId: ID.unique(),
      data: {
        name: input.name,
        workspaceId: input.workspaceId,
        imageUrl: uploadedImageUrl,
      },
    });

    return project;
  });

export const getProject = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(readSecurityMiddleware)
  .route({
    method: "GET",
    path: "/projects/:projectId",
    summary: "Get a project",
    tags: ["projects"],
  })
  .input(z.object({ projectId: z.string() }))
  .output(z.custom<Project>())
  .handler(async ({ input, context, errors }) => {
    const project = await context.tablesDB.getRow<Project>({
      databaseId: DATABASE_ID,
      tableId: PROJECTS,
      rowId: input.projectId,
    });

    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: project.workspaceId,
    });

    if (!member) {
      throw errors.UNAUTHORIZED();
    }

    return project;
  });

export const updateProject = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(heavyWriteSecurityMiddleware)
  .route({
    method: "PATCH",
    path: "/projects/:projectId",
    summary: "Update a project",
    tags: ["projects"],
  })
  .input(updateProjectSchema)
  .output(z.custom<Project>())
  .handler(async ({ input, context, errors }) => {
    const existingProject = await context.tablesDB.getRow<Project>({
      databaseId: DATABASE_ID,
      tableId: PROJECTS,
      rowId: input.projectId,
    });

    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: existingProject.workspaceId,
    });

    if (!member) {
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

    const project = await context.tablesDB.updateRow<Project>({
      databaseId: DATABASE_ID,
      tableId: PROJECTS,
      rowId: input.projectId,
      data: {
        name: input.name,
        imageUrl: uploadedImageUrl,
      },
    });

    if (!project) {
      throw errors.INTERNAL_SERVER_ERROR({
        message: "Failed to update project.",
      });
    }

    return project;
  });

export const removeProject = base
  .use(sessionMiddleware)
  .use(standardSecurityMiddleware)
  .use(heavyWriteSecurityMiddleware)
  .route({
    method: "DELETE",
    path: "/projects/:projectId",
    summary: "Remove a project",
    tags: ["projects"],
  })
  .input(z.object({ projectId: z.string() }))
  .output(z.void())
  .handler(async ({ input, context, errors }) => {
    const existingProject = await context.tablesDB.getRow<Project>({
      databaseId: DATABASE_ID,
      tableId: PROJECTS,
      rowId: input.projectId,
    });

    const member = await getMember({
      tablesDB: context.tablesDB,
      userId: context.user.$id,
      workspaceId: existingProject.workspaceId,
    });

    if (!member) {
      throw errors.UNAUTHORIZED();
    }

    // TODO: Delete tasks

    await context.tablesDB.deleteRow({
      databaseId: DATABASE_ID,
      tableId: PROJECTS,
      rowId: input.projectId,
    });
  });
