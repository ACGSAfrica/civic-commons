"use client";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Loader2 } from "@/components/icons";
import { cn } from "@/lib/utils";

const JOURNEY = ["Account", "Verify email", "Profile"];

const credentials = "Incorrect email or password.";
const tooManyAttempts = "Too many attempts. Request a new code and try again.";

// Friendly copy for the Clerk error codes people actually hit; anything else falls back to Clerk's own text.
const MESSAGES = {
  form_identifier_not_found: credentials,
  form_password_incorrect: credentials,
  form_password_or_identifier_incorrect: credentials,
  strategy_for_user_invalid: credentials,
  form_password_compromised: "For your security, reset your password before signing in.",
  user_locked: "Your account is locked after too many attempts. Try again later, or reset your password.",
  account_lockout_warning:
    "One attempt left before your account is locked. Reset your password if you're unsure.",
  too_many_requests: "Too many attempts. Wait a few minutes and try again.",
  form_identifier_exists: "An account with this email may already exist. Try signing in instead.",
  sign_up_mode_restricted: "New sign-ups are closed right now.",
  form_password_pwned: "This password has appeared in a data breach. Choose a different one.",
  form_password_not_strong_enough: "This password is too easy to guess. Choose a stronger one.",
  form_password_size_in_bytes_exceeded: "This password is too long. Use a shorter one.",
  form_password_length_too_short: "Use at least 15 characters.",
  form_password_validation_failed: "Incorrect password. Try again.",
  form_new_password_matches_current: "Choose a password that's different from your current one.",
  form_code_incorrect: "That code is incorrect. Check it and try again.",
  verification_expired: "That code has expired. Request a new one.",
  verification_failed: tooManyAttempts,
  verification_code_too_many_attempts: tooManyAttempts,
  verification_code_too_many_requests: "Wait 30 seconds before requesting another code.",
  verification_code_rate_limit_exceeded: "Too many code requests. Try again later.",
  verification_not_sent: "Request a new code to continue.",
  session_exists: "You're already signed in.",
  identifier_already_signed_in: "You're already signed in.",
};

export const clerkMessage = (error) => {
  const e = error?.errors?.[0] ?? error;
  return MESSAGES[e?.code] || e?.longMessage || e?.message || "Something went wrong. Please try again.";
};

// Which form field a Clerk error belongs to ("email" | "password"), if any.
export const clerkField = (error) =>
  ({ email_address: "email", identifier: "email", password: "password" })[
    error?.errors?.[0]?.meta?.paramName
  ];

export const TEXT_BUTTON =
  "relative rounded-xs font-medium text-brand underline underline-offset-4 outline-none after:absolute after:inset-x-0 after:-inset-y-1.5 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:text-muted-foreground disabled:no-underline";

function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2 leading-none">
      <img
        loading="lazy"
        decoding="async"
        src="/media/logo-square.png"
        alt=""
        width={1080}
        height={1080}
        className="size-6 rounded-xs object-contain"
      />
      <span className="text-sm font-semibold">Africa Civic Commons</span>
    </span>
  );
}

export function LogoMark({ className = "" }) {
  return (
    <span className={`flex size-12 items-center justify-center rounded-full bg-brand ${className}`}>
      <img
        loading="lazy"
        decoding="async"
        src="/media/logo-square.png"
        alt=""
        width={1080}
        height={1080}
        className="size-7 rounded-full object-contain"
      />
    </span>
  );
}

export function AuthShell({ title, description, aside, children, footer, journey }) {
  return (
    <div className="flex min-h-svh flex-col bg-background text-sm text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 py-5 sm:px-10">
        <Link
          href="/"
          aria-label="Africa Civic Commons home"
          className="-m-2 rounded-xs p-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Wordmark />
        </Link>
        {aside && (
          <div className="min-w-0 text-right text-sm text-muted-foreground [overflow-wrap:anywhere]">
            {aside}
          </div>
        )}
      </header>
      <main
        id="main"
        className="animate-rise mx-auto flex w-full flex-1 flex-col px-6 pb-12 pt-8 sm:w-[340px] sm:px-0 sm:pt-[max(3rem,12svh)]"
      >
        {typeof journey === "number" && (
          <p className="mb-2 text-sm text-muted-foreground" aria-label="Sign-up progress">
            Step {journey + 1} of {JOURNEY.length} · {JOURNEY[journey]}
          </p>
        )}
        <h1 className="type-title">{title}</h1>
        {description && (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
            {description}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-5">{children}</div>
      </main>
      {footer !== "" && (
        <footer className="px-6 pb-6 text-center text-xs text-muted-foreground">
          {footer ?? "By continuing, you agree to learn respectfully and keep the commons open to everyone."}
        </footer>
      )}
    </div>
  );
}

export function AuthLinks({ children }) {
  return <div className="flex flex-col items-start gap-3 text-sm text-muted-foreground">{children}</div>;
}

export function GoogleButton({ onClick, disabled, children = "Continue with Google" }) {
  return (
    <Button type="button" variant="outline" className="w-full" onClick={onClick} disabled={disabled}>
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.57-5.17 3.57-8.81Z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.96-1.07 7.94-2.92l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
        />
        <path fill="#FBBC05" d="M5.29 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.28a12 12 0 0 0 0 10.76l4.01-3.1Z" />
        <path
          fill="#EA4335"
          d="M12 4.77c1.76 0 3.34.6 4.59 1.8l3.44-3.44A11.97 11.97 0 0 0 1.28 6.62l4.01 3.1C6.23 6.88 8.88 4.77 12 4.77Z"
        />
      </svg>
      {children}
    </Button>
  );
}

export function AppleButton({ onClick, disabled, children = "Continue with Apple" }) {
  return (
    <Button type="button" variant="outline" className="w-full" onClick={onClick} disabled={disabled}>
      <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
        <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.1.1 2.3-.6 3-1.5z" />
      </svg>
      {children}
    </Button>
  );
}

export function OrDivider({ children = "or" }) {
  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      {children}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function PasswordInput(props) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input type={show ? "text" : "password"} className="pr-16" {...props} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-1.5 top-1/2 h-7 -translate-y-1/2 rounded-xs px-2 text-sm font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}

const SLOT = "h-10 w-10 text-base font-medium tabular-nums";

export function CodeInput({ value, onChange, onComplete, invalid }) {
  return (
    <div className={cn("w-fit", invalid && "motion-safe:animate-shake")}>
      <InputOTP
        maxLength={6}
        value={value}
        onChange={onChange}
        onComplete={onComplete}
        autoFocus
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="6-digit code"
        aria-invalid={invalid || undefined}
        containerClassName="gap-3"
      >
        {[0, 3].map((start) => (
          <InputOTPGroup key={start}>
            {[start, start + 1, start + 2].map((i) => (
              <InputOTPSlot key={i} index={i} className={cn(SLOT, invalid && "border-destructive")} />
            ))}
          </InputOTPGroup>
        ))}
      </InputOTP>
    </div>
  );
}

export function FormError({ children, className }) {
  if (!children) return null;
  return (
    <div role="alert" className={cn("text-sm text-destructive motion-safe:animate-fade-up", className)}>
      {children}
    </div>
  );
}

export function ResendCode({ send, onError }) {
  const [sending, setSending] = useState(false);
  return (
    <button
      type="button"
      className={TEXT_BUTTON}
      disabled={sending}
      onClick={async () => {
        setSending(true);
        onError("");
        const { error } = await send();
        setSending(false);
        if (error) onError(clerkMessage(error));
        else toast.success("We've sent you a new code");
      }}
    >
      Send a new code
    </button>
  );
}

export function SubmitButton({ busy, children, ...props }) {
  return (
    <Button type="submit" className="w-full" disabled={busy} {...props}>
      {busy && <Loader2 className="animate-spin" />}
      {children}
    </Button>
  );
}
