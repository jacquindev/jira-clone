import { z } from "zod";

import { TaskStatus } from "@/config/types";

export const createTaskSchema = z.object({
  name: z.string().trim().min(1, "Task name is required."),
  status: z.enum(TaskStatus, "Task status is required."),
  workspaceId: z.string().trim().min(1),
  projectId: z.string().trim().min(1),
  assigneeId: z.string().trim().min(1),
  dueDate: z.date(),
  description: z.string().min(1).max(2048).optional(),
});

export const updateTaskSchema = createTaskSchema
  .partial()
  .extend({ taskId: z.string().trim().min(1) });

export type CreateTaskSchema = z.infer<typeof createTaskSchema>;
export type UpdateTaskSchema = z.infer<typeof updateTaskSchema>;
