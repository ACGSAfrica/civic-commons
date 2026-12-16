import { useAuth, useSignUp } from '@clerk/expo';
import { useState } from 'react';

import { AuthScreen } from '@/auth-screen';
import { CodeVerification } from '@/code-verification';
import { Button, Input } from '@/components';
import { clerkField, clerkMessage } from '@/lib/clerk-errors';
import { notify } from '@/lib/notify';
import { signupSchema } from '@/lib/schemas';
import { useZodForm } from '@/lib/use-zod-form';
import { SocialButtons } from '@/social';

export default function SignUp() {
  const { signUp, fetchStatus } = useSignUp();
  const form = useZodForm(signupSchema, { email: '', password: '' });
  const [codeSent, setCodeSent] = useState(false);
  // Stays busy after signing in, until the root layout has loaded the profile and moves on.
  const { isSignedIn } = useAuth();
  const busy = fetchStatus === 'fetching' || !!isSignedIn;

  const create = async () => {
    const data = form.validate();
    if (!data) return;
    const { error } = await signUp.password({ emailAddress: data.email, password: data.password });
    if (error) {
      const field = clerkField(error);
      return field ? form.setError(field, clerkMessage(error)) : notify.error(clerkMessage(error));
    }
    const { error: sendError } = await signUp.verifications.sendEmailCode();
    if (sendError) return notify.error(clerkMessage(sendError));
    setCodeSent(true);
  };

  const verify = async (code: string) => {
    const { error } = await signUp.verifications.verifyEmailCode({ code });
    if (error) return clerkMessage(error);
    if (signUp.status !== 'complete') return 'We couldn’t finish creating your account. Please try again.';
    await signUp.finalize();
  };

  const resend = async () => {
    const { error } = await signUp.verifications.sendEmailCode();
    if (error) return clerkMessage(error);
  };

  if (codeSent) {
    return (
      <AuthScreen
        title="Check your email"
        subtitle={`We sent a 6-digit code to ${form.values.email.trim()}.`}
      >
        <CodeVerification busy={busy} verify={verify} resend={resend} />
        <Button
          title="Use a different email"
          variant="text"
          onPress={() => setCodeSent(false)}
          disabled={busy}
        />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Create your account"
      subtitle="Start learning for free."
      below={<SocialButtons />}
      actions={<Button title="Sign up" onPress={create} loading={busy} />}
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
        placeholder="Password (15+ characters)"
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
      />
    </AuthScreen>
  );
}
