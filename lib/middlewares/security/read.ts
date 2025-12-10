import { Models } from "node-appwrite";

import arcjet, { slidingWindow } from "@/lib/arcjet";
import { base } from "../base";

const aj = arcjet.withRule(
  slidingWindow({
    mode: "LIVE",
    interval: "1m",
    max: 180,
  })
);

export const readSecurityMiddleware = base
  .$context<{ request: Request; user: Models.User }>()
  .middleware(async ({ context, next, errors }) => {
    const decision = await aj.protect(context.request, {
      userId: context.user.$id,
    });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        throw errors.RATE_LIMITED();
      }

      throw errors.FORBIDDEN();
    }

    return next();
  });
