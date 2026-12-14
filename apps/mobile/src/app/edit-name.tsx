import { router } from 'expo-router';
import { useState } from 'react';

import { Body, Button, Input, Screen } from '@/components';
import { api, type User } from '@/lib/api';
import { useMe, useSetMe } from '@/lib/me';
import { notify } from '@/lib/notify';
import { nameSchema } from '@/lib/schemas';
import { useZodForm } from '@/lib/use-zod-form';

// Its own screen, like VerseHunt's username editor, so the keyboard never fights a sheet.
export default function EditName() {
  const { data: me } = useMe();
  return me ? <NameForm user={me} /> : null;
}

function NameForm({ user }: { user: User }) {
  const setMe = useSetMe();
  const form = useZodForm(nameSchema, { name: user.full_name ?? '' });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const valid = form.validate();
    if (!valid || saving) return;
    if (valid.name === user.full_name) return router.back();
    setSaving(true);
    try {
      setMe(await api.updateMe({ full_name: valid.name }));
      notify.success('Name updated');
      router.back();
    } catch (e) {
      setSaving(false);
      notify.error(
        e instanceof Error && e.message
          ? e.message
          : 'We couldn’t save your name. Check your connection and try again.',
      );
    }
  };

  return (
    <Screen underHeader footer={<Button title="Save" loading={saving} onPress={save} />}>
      <Body muted>This is the name printed on your certificates.</Body>
      <Input
        accessibilityLabel="Full name"
        placeholder="e.g. Ama Serwaa Mensah"
        {...form.field('name')}
        autoFocus
        autoCapitalize="words"
        autoCorrect={false}
        autoComplete="name"
        textContentType="name"
        maxLength={100}
        returnKeyType="done"
        onSubmitEditing={save}
      />
    </Screen>
  );
}
