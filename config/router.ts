import {
  getUser,
  loginUser,
  logoutUser,
  registerUser,
} from "@/modules/auth/server/router";

export const router = {
  auth: {
    register: registerUser,
    login: loginUser,
    logout: logoutUser,
    get: getUser,
  },
};
