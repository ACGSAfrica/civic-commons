"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignUp } from "@clerk/nextjs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AuthLinks,
  AuthShell,
  TEXT_BUTTON,
  clerkField,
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
import { signupSchema } from "@/lib/schemas";

export default function SignUp() {
  const { signUp, fetchStatus } = useSignUp();
  const router = useRouter();
  const [step, setStep] = useState("details");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const form = useZodForm(signupSchema, async (data) => {
    setError("");
    setFieldErrors({});
    const { error: err } = await signUp.password({ emailAddress: data.email, password: data.password });
    if (err) {
      const field = clerkField(err);
      return field ? setFieldErrors({ [field]: clerkMessage(err) }) : setError(clerkMessage(err));
    }
    const { error: sendErr } = await signUp.verifications.sendEmailCode();
    if (sendErr) return setError(clerkMessage(sendErr));
    setStep("verify");
  });
  const busy = form.submitting || fetchStatus === "fetching";
  const emailError = form.errors.email?.[0] ?? fieldErrors.email;
  const passwordError = form.errors.password?.[0] ?? fieldErrors.password;
  const confirmError = form.errors.confirmPassword?.[0];

  const sso = async (strategy) => {
    setError("");
    const { error: err } = await signUp.sso({
      strategy,
      redirectCallbackUrl: "/sso-callback",
      redirectUrl: "/onboarding",
    });
    if (err) setError(clerkMessage(err));
  };

  const verify = async (value = code) => {
    setError("");
    const { error: err } = await signUp.verifications.verifyEmailCode({ code: value });
    if (err) return setError(clerkMessage(err));
    if (signUp.status !== "complete")
      return setError("We couldn't finish creating your account. Please try again.");
    await signUp.finalize({
      navigate: ({ session, decorateUrl }) => {
        if (session?.currentTask) return;
        const url = decorateUrl("/onboarding");
        if (url.startsWith("http")) window.location.href = url;
        else router.push(url);
      },
    });
  };

  const changeEmail = () => {
    setCode("");
    setError("");
    setFieldErrors({});
    setStep("details");
  };

  if (step === "verify") {
    return (
      <AuthShell
        journey={1}
        title="Check your email"
        description={
          <>
            We sent a 6-digit code to <strong className="font-medium text-foreground">{email}</strong>.
          </>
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
            Verify and continue
          </SubmitButton>
        </form>
        <AuthLinks>
          <ResendCode send={() => signUp.verifications.sendEmailCode()} onError={setError} />
          <button type="button" className={TEXT_BUTTON} onClick={changeEmail}>
            Use a different email
          </button>
          <p>Not there? Check your spam folder.</p>
        </AuthLinks>
      </AuthShell>
    );
  }

  return (
    <AuthShell journey={0} title="Join the commons" description="Free forever. Takes about a minute.">
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={form.onSubmit}
        onInput={(e) => {
          setFieldErrors({});
          form.onInput(e);
        }}
      >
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
            aria-invalid={!!emailError}
          />
          <FormError>{emailError}</FormError>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            required
            maxLength={72}
            placeholder="At least 15 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!passwordError}
          />
          {passwordError ? (
            <FormError>{passwordError}</FormError>
          ) : (
            <p className="text-sm text-muted-foreground">A short phrase is easiest to remember.</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm-password">Confirm password</Label>
          <PasswordInput
            id="confirm-password"
            name="confirmPassword"
            autoComplete="new-password"
            required
            maxLength={72}
            placeholder="Type it again"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            aria-invalid={!!confirmError}
          />
          <FormError>{confirmError}</FormError>
        </div>
        <SubmitButton busy={busy}>Create account</SubmitButton>
        <div id="clerk-captcha" />
        <FormError>{error}</FormError>
      </form>
      <OrDivider />
      <div className="flex flex-col gap-3">
        <GoogleButton onClick={() => sso("oauth_google")} disabled={busy}>
          Sign up with Google
        </GoogleButton>
        <AppleButton onClick={() => sso("oauth_apple")} disabled={busy}>
          Sign up with Apple
        </AppleButton>
      </div>
      <AuthLinks>
        <p>
          Already a member?{" "}
          <Link href="/login" className={TEXT_BUTTON}>
            Sign in
          </Link>
        </p>
      </AuthLinks>
    </AuthShell>
  );
}
