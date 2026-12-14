"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignIn } from "@clerk/nextjs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AuthLinks,
  AuthShell,
  TEXT_BUTTON,
  clerkMessage,
  CodeInput,
  FormError,
  AppleButton,
  GoogleButton,
  OrDivider,
  PasswordInput,
  ResendCode,
  SubmitButton,
} from "@/components/auth/AuthShell";
import { useZodForm } from "@/hooks/use-zod-form";
import { forgotPasswordSchema, loginSchema, resetPasswordSchema } from "@/lib/schemas";

export default function SignIn() {
  const { signIn, fetchStatus } = useSignIn();
  const router = useRouter();
  const [step, setStep] = useState("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const go = (next) => {
    setError("");
    setCode("");
    setPassword("");
    setConfirmPassword("");
    setStep(next);
  };

  const finish = () =>
    signIn.finalize({
      navigate: ({ session, decorateUrl }) => {
        if (session?.currentTask) return;
        const url = decorateUrl("/dashboard");
        if (url.startsWith("http")) window.location.href = url;
        else router.push(url);
      },
    });

  const after = async ({ error: err }) => {
    if (err) return setError(clerkMessage(err));
    if (signIn.status === "complete") return finish();
    if (signIn.status === "needs_client_trust" || signIn.status === "needs_second_factor") {
      const { error: sendErr } = await signIn.mfa.sendEmailCode();
      if (sendErr) return setError(clerkMessage(sendErr));
      return go("trust");
    }
    if (signIn.status === "needs_new_password") return;
    setError("We couldn't finish signing you in. Please try again.");
  };

  const sso = async (strategy) => {
    setError("");
    const { error: err } = await signIn.sso({
      strategy,
      redirectCallbackUrl: "/sso-callback",
      redirectUrl: "/dashboard",
    });
    if (err) setError(clerkMessage(err));
  };

  const login = useZodForm(loginSchema, async (data) => {
    setError("");
    await after(await signIn.password({ emailAddress: data.email, password: data.password }));
  });

  const forgot = useZodForm(forgotPasswordSchema, async (data) => {
    setError("");
    const { error: createErr } = await signIn.create({ identifier: data.email });
    if (createErr) return setError(clerkMessage(createErr));
    const { error: err } = await signIn.resetPasswordEmailCode.sendCode();
    if (err) return setError(clerkMessage(err));
    go("reset");
  });

  const reset = useZodForm(resetPasswordSchema, async (data) => {
    setError("");
    const { error: codeErr } = await signIn.resetPasswordEmailCode.verifyCode({ code });
    if (codeErr) return setError(clerkMessage(codeErr));
    await after(
      await signIn.resetPasswordEmailCode.submitPassword({
        password: data.password,
        signOutOfOtherSessions: true,
      }),
    );
  });

  const busy = login.submitting || forgot.submitting || reset.submitting || fetchStatus === "fetching";

  const backToSignIn = () => {
    signIn.reset();
    go("password");
  };
  const back = (
    <AuthLinks>
      <button type="button" className={TEXT_BUTTON} onClick={backToSignIn}>
        Back to sign in
      </button>
    </AuthLinks>
  );
  const notYou = (
    <>
      {email ? `Signing in as ${email} · ` : null}
      <button type="button" className={TEXT_BUTTON} onClick={backToSignIn}>
        Not you?
      </button>
    </>
  );

  if (step === "code" || step === "trust") {
    const verify = (value = code) => {
      setError("");
      return (
        step === "code"
          ? signIn.emailCode.verifyCode({ code: value })
          : signIn.mfa.verifyEmailCode({ code: value })
      ).then(after);
    };
    return (
      <AuthShell
        aside={notYou}
        title="Check your email"
        description={
          step === "trust"
            ? `You're signing in on a new device. Enter the 6-digit code we sent to ${email}.`
            : `Enter the 6-digit code we sent to ${email}.`
        }
      >
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            verify();
          }}
        >
          <CodeInput value={code} onChange={setCode} onComplete={verify} invalid={!!error} />
          <FormError>{error}</FormError>
          <SubmitButton busy={busy} disabled={code.length < 6 || busy}>
            Verify and sign in
          </SubmitButton>
        </form>
        <AuthLinks>
          <ResendCode
            send={() => (step === "code" ? signIn.emailCode.sendCode() : signIn.mfa.sendEmailCode())}
            onError={setError}
          />
          <p>Not there? Check your spam folder.</p>
        </AuthLinks>
      </AuthShell>
    );
  }

  if (step === "forgot") {
    return (
      <AuthShell title="Reset your password" description="We'll email you a code to set a new password.">
        <form noValidate className="flex flex-col gap-5" onSubmit={forgot.onSubmit} onInput={forgot.onInput}>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              aria-invalid={!!forgot.errors.email}
            />
            <FormError>{forgot.errors.email?.[0]}</FormError>
          </div>
          <SubmitButton busy={busy}>Send reset code</SubmitButton>
          <FormError>{error}</FormError>
        </form>
        {back}
      </AuthShell>
    );
  }

  if (step === "reset") {
    return (
      <AuthShell
        title="Choose a new password"
        description={`Enter the code we sent to ${email} and your new password.`}
      >
        <form noValidate className="flex flex-col gap-5" onSubmit={reset.onSubmit} onInput={reset.onInput}>
          <CodeInput value={code} onChange={setCode} />
          <div className="space-y-2">
            <Label htmlFor="password">New password</Label>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              required
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!reset.errors.password}
            />
            {reset.errors.password ? (
              <FormError>{reset.errors.password[0]}</FormError>
            ) : (
              <p className="text-sm text-muted-foreground">
                At least 15 characters. A short phrase is easiest to remember.
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm new password</Label>
            <PasswordInput
              id="confirm-password"
              name="confirmPassword"
              autoComplete="new-password"
              required
              maxLength={72}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              aria-invalid={!!reset.errors.confirmPassword}
            />
            <FormError>{reset.errors.confirmPassword?.[0]}</FormError>
          </div>
          <SubmitButton busy={busy} disabled={code.length < 6 || busy}>
            Reset password and sign in
          </SubmitButton>
          <FormError>{error}</FormError>
        </form>
        {back}
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Sign in to Africa Civic Commons">
      <form noValidate className="flex flex-col gap-5" onSubmit={login.onSubmit} onInput={login.onInput}>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            aria-invalid={!!login.errors.email}
          />
          <FormError>{login.errors.email?.[0]}</FormError>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            required
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!login.errors.password}
          />
          <FormError>{login.errors.password?.[0]}</FormError>
          <div className="flex justify-end">
            <button type="button" className={`${TEXT_BUTTON} text-sm`} onClick={() => go("forgot")}>
              Forgot password?
            </button>
          </div>
        </div>
        <SubmitButton busy={busy}>Sign in</SubmitButton>
        <FormError>{error}</FormError>
      </form>
      <OrDivider />
      <div className="flex flex-col gap-3">
        <GoogleButton onClick={() => sso("oauth_google")} disabled={busy} />
        <AppleButton onClick={() => sso("oauth_apple")} disabled={busy} />
      </div>
      <AuthLinks>
        <p>
          New here?{" "}
          <Link href="/register" className={TEXT_BUTTON}>
            Create an account
          </Link>
        </p>
      </AuthLinks>
    </AuthShell>
  );
}
