import { Models } from "node-appwrite";

import arcjet, { sensitiveInfo, slidingWindow } from "@/lib/arcjet";
import { base } from "../base";

const aj = arcjet
  .withRule(
    sensitiveInfo({
      mode: "LIVE",
      deny: ["CREDIT_CARD_NUMBER", "PHONE_NUMBER"],
    })
  )
  .withRule(
    slidingWindow({
      mode: "LIVE",
      interval: "1m",
      max: 2,
    })
  );

export const heavyWriteSecurityMiddleware = base
  .$context<{ request: Request; user: Models.User }>()
  .middleware(async ({ context, next, errors }) => {
    const decision = await aj.protect(context.request, {
      userId: context.user.$id,
    });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        throw errors.RATE_LIMITED();
      }

      if (decision.reason.isSensitiveInfo()) {
        throw errors.BAD_REQUEST({
          message:
            "Sensitive information detected. Please remove PII (e.g., credit card, phone number).",
        });
      }
      throw errors.FORBIDDEN();
    }

    return next();
  });
