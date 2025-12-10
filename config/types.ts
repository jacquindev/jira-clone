import { Models } from "node-appwrite";

export enum MemberRole {
  ADMIN = "ADMIN",
  MEMBER = "MEMBER",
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
