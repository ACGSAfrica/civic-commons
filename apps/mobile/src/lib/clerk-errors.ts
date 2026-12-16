const credentials = 'Incorrect email or password.';
const tooManyAttempts = 'Too many attempts. Request a new code and try again.';

// The same wording as apps/web/src/components/auth/AuthShell.jsx; anything else falls back to Clerk's own text.
const MESSAGES: Record<string, string> = {
  form_identifier_not_found: credentials,
  form_password_incorrect: credentials,
  form_password_or_identifier_incorrect: credentials,
  strategy_for_user_invalid: credentials,
  form_password_compromised: 'For your security, reset your password on the website before signing in.',
  user_locked: 'Your account is locked after too many attempts. Try again later.',
  account_lockout_warning: 'One attempt left before your account is locked.',
  too_many_requests: 'Too many attempts. Wait a few minutes and try again.',
  form_identifier_exists: 'An account with this email may already exist. Try signing in instead.',
  sign_up_mode_restricted: 'New sign-ups are closed right now.',
  form_password_pwned: 'This password has appeared in a data breach. Choose a different one.',
  form_password_not_strong_enough: 'This password is too easy to guess. Choose a stronger one.',
  form_password_size_in_bytes_exceeded: 'This password is too long. Use a shorter one.',
  form_password_length_too_short: 'Use at least 15 characters',
  form_code_incorrect: 'That code is incorrect. Check it and try again.',
  verification_expired: 'That code has expired. Request a new one.',
  verification_failed: tooManyAttempts,
  verification_code_too_many_attempts: tooManyAttempts,
  verification_code_too_many_requests: 'Wait 30 seconds before requesting another code.',
  verification_code_rate_limit_exceeded: 'Too many code requests. Try again later.',
  verification_not_sent: 'Request a new code to continue.',
};

type ClerkIssue = { code?: string; message?: string; longMessage?: string; meta?: { paramName?: string } };

const issueOf = (error: unknown) =>
  ((error as { errors?: ClerkIssue[] } | null)?.errors?.[0] ?? error ?? {}) as ClerkIssue;

export const clerkMessage = (error: unknown) => {
  const e = issueOf(error);
  return MESSAGES[e.code ?? ''] || e.longMessage || e.message || 'Something went wrong. Please try again.';
};

// Which form field a Clerk error belongs to, if any.
export const clerkField = (error: unknown) => {
  const name = issueOf(error).meta?.paramName;
  if (name === 'email_address' || name === 'identifier') return 'email';
  return name === 'password' ? 'password' : null;
};
