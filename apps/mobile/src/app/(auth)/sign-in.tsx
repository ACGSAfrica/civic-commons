import { useAuth, useSignIn } from '@clerk/expo';
import { useState } from 'react';

import { AuthScreen } from '@/auth-screen';
import { CodeVerification } from '@/code-verification';
import { Button, Input } from '@/components';
import { clerkField, clerkMessage } from '@/lib/clerk-errors';
import { notify } from '@/lib/notify';
import { emailSchema, loginSchema } from '@/lib/schemas';
import { useZodForm } from '@/lib/use-zod-form';
import { SocialButtons } from '@/social';

type Mode = 'password' | 'email_code' | 'client_trust';

export default function SignIn() {
  const { signIn, fetchStatus } = useSignIn();
  const form = useZodForm(loginSchema, { email: '', password: '' });
  const [mode, setMode] = useState<Mode>('password');
  // Stays busy after signing in, until the root layout has loaded the profile and moves on.
  const { isSignedIn } = useAuth();
  const busy = fetchStatus === 'fetching' || !!isSignedIn;

  const fail = (error: unknown) => {
    const field = clerkField(error);
    if (field) form.setError(field, clerkMessage(error));
    else notify.error(clerkMessage(error));
  };

  // Returns what went wrong, if anything.
  const finish = async () => {
    if (signIn.status === 'complete') {
      await signIn.finalize();
    } else if (signIn.status === 'needs_client_trust') {
      const { error } = await signIn.mfa.sendEmailCode();
      if (error) return clerkMessage(error);
      setMode('client_trust');
    } else {
      return 'This account needs another sign-in step. Use the website to finish setting it up.';
    }
  };

  const submitPassword = async () => {
    const data = form.validate();
    if (!data) return;
    const { error } = await signIn.password({ emailAddress: data.email, password: data.password });
    if (error) return fail(error);
    const message = await finish();
    if (message) notify.error(message);
  };

  const sendCode = async () => {
    const data = form.validate(emailSchema);
    if (!data) return;
    const { error } = await signIn.emailCode.sendCode({ emailAddress: data.email });
    if (error) return fail(error);
    setMode('email_code');
  };

  const verifyCode = async (code: string) => {
    const { error } =
      mode === 'client_trust'
        ? await signIn.mfa.verifyEmailCode({ code })
        : await signIn.emailCode.verifyCode({ code });
    return error ? clerkMessage(error) : finish();
  };

  const resend = async () => {
    const { error } =
      mode === 'client_trust' ? await signIn.mfa.sendEmailCode() : await signIn.emailCode.sendCode();
    if (error) return clerkMessage(error);
  };

  const startOver = () => {
    signIn.reset();
    setMode('password');
  };

  if (mode !== 'password') {
    return (
      <AuthScreen
        title="Check your email"
        subtitle={`We sent a 6-digit code to ${form.values.email.trim()}.`}
      >
        <CodeVerification key={mode} busy={busy} verify={verifyCode} resend={resend} />
        <Button title="Start over" variant="text" onPress={startOver} disabled={busy} />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Welcome back"
      subtitle="Log in to keep learning."
      below={<SocialButtons />}
      actions={
        <>
          <Button title="Sign in" onPress={submitPassword} loading={busy} />
          <Button title="Email me a code instead" variant="text" onPress={sendCode} disabled={busy} />
        </>
      }
    >
      <Input
        {...form.field('email')}
        placeholder="Email"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <Input
        {...form.field('password')}
        placeholder="Password"
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
      />
    </AuthScreen>
  );
}
