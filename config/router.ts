import {
  getUser,
  loginUser,
  logoutUser,
  registerUser,
} from "@/modules/auth/server/router";
import {
  createWorkspace,
  getWorkspace,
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
  },
};
