import {
  getUser,
  loginUser,
  logoutUser,
  registerUser,
} from "@/modules/auth/server/router";
import {
  listMembers,
  removeMember,
  updateMember,
} from "@/modules/members/server/router";
import {
  createProject,
  getProject,
  getProjectAnalytics,
  listProjects,
  removeProject,
  updateProject,
} from "@/modules/projects/server/router";
import {
  bulkUpdateTasks,
  createTask,
  getTask,
  listTasks,
  removeTask,
  updateTask,
} from "@/modules/tasks/server/router";
import {
  createWorkspace,
  getWorkspace,
  getWorkspaceAnalytics,
  joinWorkspace,
  listWorkspaces,
  removeWorkspace,
  resetInviteCode,
  updateWorkspace,
} from "@/modules/workspaces/server/router";

export const router = {
  auth: {
    register: registerUser,
    login: loginUser,
    logout: logoutUser,
    get: getUser,
  },

  workspaces: {
    list: listWorkspaces,
    create: createWorkspace,
    update: updateWorkspace,
    get: getWorkspace,
    reset: resetInviteCode,
    remove: removeWorkspace,
    join: joinWorkspace,
    analytics: getWorkspaceAnalytics,
  },

  members: {
    list: listMembers,
    remove: removeMember,
    update: updateMember,
  },

  projects: {
    list: listProjects,
    create: createProject,
    get: getProject,
    update: updateProject,
    remove: removeProject,
    analytics: getProjectAnalytics,
  },

  tasks: {
    list: listTasks,
    create: createTask,
    remove: removeTask,
    get: getTask,
    update: updateTask,
    bulkUpdate: bulkUpdateTasks,
  },
};
