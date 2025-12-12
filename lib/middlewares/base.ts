import { os } from "@orpc/server";

export const base = os
  .$context<{ request: Request; headers: Headers }>()
  .errors({
    BAD_REQUEST: {
      message: "Invalid request. Please check your input and try again.",
    },
    NOT_FOUND: {
      message: "The requested resource could not be found.",
    },
    UNAUTHORIZED: {
      message: "You must be authenticated to access this resource.",
    },
    RATE_LIMITED: {
      message: "Too many requests. Please wait a moment and try again.",
    },
    INTERNAL_SERVER_ERROR: {
      message: "Something went wrong on our end. Please try again later.",
    },
    FORBIDDEN: {
      message: "You don’t have permission to perform this action.",
    },
  });
