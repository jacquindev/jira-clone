import arcjet, { protectSignup, shield } from "@/lib/arcjet";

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
