import { Models } from "node-appwrite";

import arcjet, { detectBot, shield } from "@/lib/arcjet";
import { base } from "../base";

const aj = arcjet.withRule(shield({ mode: "LIVE" })).withRule(
  detectBot({
    mode: "LIVE",
    allow: ["CATEGORY:MONITOR", "CATEGORY:PREVIEW", "CATEGORY:SEARCH_ENGINE"],
  })
);

export const standardSecurityMiddleware = base
  .$context<{ request: Request; user: Models.User }>()
  .middleware(async ({ context, next, errors }) => {
    const decision = await aj.protect(context.request, {
      userId: context.user.$id,
    });

    if (decision.isDenied()) {
      if (decision.reason.isShield()) {
        throw errors.FORBIDDEN({
          message: "Request blocked by security policy (WAF).",
        });
      }

      if (decision.reason.isBot()) {
        throw errors.FORBIDDEN({ message: "Automated traffic blocked." });
      }

      throw errors.FORBIDDEN();
    }

    return next();
  });
