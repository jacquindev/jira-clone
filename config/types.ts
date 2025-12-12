import { Models } from "node-appwrite";

export enum MemberRole {
  ADMIN = "ADMIN",
  MEMBER = "MEMBER",
}

export enum TaskStatus {
  BACKLOG = "BACKLOG",
  TODO = "TODO",
  IN_PROGRESS = "IN_PROGRESS",
  IN_REVIEW = "IN_REVIEW",
  DONE = "DONE",
}

export type Workspace = Models.DefaultRow & {
  name: string;
  inviteCode: string;
  imageUrl?: string;
  userId: string;
};

export type Member = Models.DefaultRow & {
  workspaceId: string;
  userId: string;
  role: MemberRole;
};

export type Project = Models.DefaultRow & {
  workspaceId: string;
  imageUrl?: string;
  name: string;
};

export type Task = Models.DefaultRow & {
  workspaceId: string;
  name: string;
  projectId: string;
  assigneeId: string;
  position: number;
  description?: string;
  status: TaskStatus;
  dueDate: Date;
};

export type DateNavigationAction = "PREV" | "NEXT" | "TODAY";
