import { findIp } from "@arcjet/ip";
import { cookies } from "next/headers";
import { ID, Models } from "node-appwrite";
import { z } from "zod";

import { AUTH_COOKIE } from "@/config/constants";
import { createAdminClient } from "@/lib/appwrite";
import arcjet, { protectSignup, shield } from "@/lib/arcjet";
import { base } from "@/lib/middlewares/base";
import { sessionMiddleware } from "@/lib/middlewares/session";

import { loginSchema, registerSchema } from "../schema";

const aj = arcjet
  .withRule(
    protectSignup({
      email: {
        mode: "LIVE",
        block: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"],
      },
      bots: {
        mode: "LIVE",
        allow: [],
      },
      rateLimit: {
        mode: "LIVE",
        interval: "2m",
        max: 5,
      },
    })
  )
  .withRule(shield({ mode: "LIVE" }));

const authMiddleware = base.use(async ({ next }) =>
  next({
    context: { cookies: await cookies() },
  })
);

export const registerUser = authMiddleware
  .route({
    method: "POST",
    path: "/auth/register",
    summary: "Register a user",
    tags: ["auth"],
  })
  .input(registerSchema)
  .output(z.void())
  .handler(async ({ input, context, errors }) => {
    const decision = await aj.protect(context.request, {
      userId: findIp(context.request) ?? "127.0.0.1",
      email: input.email,
    });

    if (decision.isDenied()) {
      if (decision.reason.isEmail()) {
        let message: string;

        if (decision.reason.emailTypes.includes("INVALID")) {
          message = `Email address format is invalid. Is there a typo?`;
        } else if (decision.reason.emailTypes.includes("DISPOSABLE")) {
          message = `We do not allow disposable email addresses.`;
        } else if (decision.reason.emailTypes.includes("NO_MX_RECORDS")) {
          message = `Your email domain does not have an MX record. Is there a typo?`;
        } else {
          message = `Invalid email address.`;
        }
        throw errors.FORBIDDEN({ message });
      }

      if (decision.reason.isRateLimit()) {
        throw errors.RATE_LIMITED();
      }
      throw errors.FORBIDDEN();
    }

    const { account } = await createAdminClient();

    try {
      await account.create({
        userId: ID.unique(),
        email: input.email,
        password: input.password,
        name: input.name,
      });
    } catch {
      throw errors.INTERNAL_SERVER_ERROR();
    }

    let session;
    try {
      session = await account.createEmailPasswordSession({
        email: input.email,
        password: input.password,
      });
    } catch {
      throw errors.INTERNAL_SERVER_ERROR({
        message: "Account created but session failed.",
      });
    }

    context.cookies.set(AUTH_COOKIE, session.secret, {
      path: "/",
      httpOnly: true,
      sameSite: "strict",
      secure: true,
    });
  });

export const loginUser = authMiddleware
  .route({
    method: "POST",
    path: "/auth/login",
    summary: "Login user",
    tags: ["auth"],
  })
  .input(loginSchema)
  .output(z.void())
  .handler(async ({ input, context, errors }) => {
    const decision = await aj.protect(context.request, {
      userId: findIp(context.request) ?? "127.0.0.1",
      email: input.email,
    });

    if (decision.isDenied()) {
      if (decision.reason.isEmail()) {
        let message: string;

        if (decision.reason.emailTypes.includes("INVALID")) {
          message = `Email address format is invalid. Is there a typo?`;
        } else if (decision.reason.emailTypes.includes("DISPOSABLE")) {
          message = `We do not allow disposable email addresses.`;
        } else if (decision.reason.emailTypes.includes("NO_MX_RECORDS")) {
          message = `Your email domain does not have an MX record. Is there a typo?`;
        } else {
          message = `Invalid email address.`;
        }
        throw errors.FORBIDDEN({ message });
      }

      if (decision.reason.isRateLimit()) {
        throw errors.RATE_LIMITED();
      }
      throw errors.FORBIDDEN();
    }

    const { account } = await createAdminClient();

    let session;
    try {
      session = await account.createEmailPasswordSession({
        email: input.email,
        password: input.password,
      });
    } catch {
      throw errors.INTERNAL_SERVER_ERROR({
        message: "Account created but session failed.",
      });
    }

    context.cookies.set(AUTH_COOKIE, session.secret, {
      path: "/",
      httpOnly: true,
      sameSite: "strict",
      secure: true,
    });
  });

export const logoutUser = authMiddleware
  .use(sessionMiddleware)
  .route({
    method: "POST",
    path: "/auth/logout",
    summary: "Logout user",
    tags: ["auth"],
  })
  .input(z.void())
  .output(z.void())
  .handler(async ({ context, errors }) => {
    try {
      await context.account.deleteSession({ sessionId: "current" });
    } catch {
      throw errors.INTERNAL_SERVER_ERROR();
    } finally {
      context.cookies.delete(AUTH_COOKIE);
    }
  });

export const getUser = base
  .use(sessionMiddleware)
  .route({
    method: "GET",
    path: "/auth",
    summary: "Get current user",
    tags: ["auth"],
  })
  .input(z.void())
  .output(z.custom<Models.User>())
  .handler(async ({ context }) => {
    const user = context.user ?? (await context.account.get());

    return user;
  });
