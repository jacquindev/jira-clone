import { z } from "zod";

const MIN_LENGTH = 8;
const MAX_LENGTH = 256;

const message = {
  MIN_LEN: `Password must have at least ${MIN_LENGTH} characters.`,
  MAX_LEN: `Password must not exceed ${MAX_LENGTH} characters.`,
  SPECIAL_CHAR: `Password must contain at least 1 special character.`,
  LOWERCASE: `Password must contain at least 1 lowercase letter.`,
  UPPERCASE: `Password must contain at least 1 uppercase letter.`,
  NUMBER: `Password must contain at least 1 number.`,
  MATCH: `Passwords do not match.`,
};

const test = {
  SPECIAL_CHAR: (value: string) =>
    /[-._!"`'#%&,:;<>=@{}~\$\(\)\*\+\/\\\?\[\]\^\|]+/.test(value),
  LOWERCASE: (value: string) => /[a-z]/.test(value),
  UPPERCASE: (value: string) => /[A-Z]/.test(value),
  NUMBER: (value: string) => /.*[0-9].*/.test(value),
};

const passwordPattern = z
  .string()
  .min(MIN_LENGTH, message.MIN_LEN)
  .max(MAX_LENGTH, message.MAX_LEN)
  .refine(test.SPECIAL_CHAR, message.SPECIAL_CHAR)
  .refine(test.LOWERCASE, message.LOWERCASE)
  .refine(test.UPPERCASE, message.UPPERCASE)
  .refine(test.NUMBER, message.NUMBER);

/* Helper function for passwords match */
function addFieldIssue(field: string, ctx: z.RefinementCtx) {
  ctx.addIssue({
    code: "custom",
    message: message.MATCH,
    path: [field],
    fatal: true,
  });
}

export const registerSchema = z
  .object({
    name: z.string().min(1, "Name is required."),
    email: z.email("Invalid email address."),
    password: passwordPattern,
    confirmPassword: passwordPattern,
  })
  .superRefine(({ confirmPassword, password }, ctx) => {
    if (confirmPassword !== password) {
      addFieldIssue("password", ctx);
      addFieldIssue("confirmPassword", ctx);
    }
  });

export const loginSchema = z.object({
  email: z.email("Invalid email address."),
  password: z
    .string()
    .min(MIN_LENGTH, message.MIN_LEN)
    .max(MAX_LENGTH, message.MAX_LEN),
});

export type RegisterSchema = z.infer<typeof registerSchema>;
export type LoginSchema = z.infer<typeof loginSchema>;
