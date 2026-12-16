import { z } from 'zod';

// The same rules and wording as apps/web/src/lib/schemas.js.
const email = z
  .string()
  .trim()
  .pipe(z.email({ error: (issue) => (issue.input ? 'Enter a valid email address' : 'Enter your email') }));

export const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password') });

export const emailSchema = loginSchema.pick({ email: true });

// Clerk caps passwords at 72 characters; 15 is our minimum.
export const signupSchema = z.object({
  email,
  password: z.string().min(15, 'Use at least 15 characters').max(72, 'Use 72 characters or fewer'),
});

export const nameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter your full name, at least 2 letters')
    .max(100, 'Use 100 characters or fewer'),
});
