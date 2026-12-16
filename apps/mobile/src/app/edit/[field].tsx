import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Option, Options, Screen } from '@/components';
import { Flag } from '@/flag';
import { api } from '@/lib/api';
import { COUNTRIES, LANGUAGES, PILLARS } from '@/lib/civic';
import { useMe, useSetMe } from '@/lib/me';
import { notify } from '@/lib/notify';

type Update = Parameters<typeof api.updateMe>[0];

const TITLES = { country: 'Country', language: 'Language', topic: 'Topic' } as const;
type Field = keyof typeof TITLES;

// One screen for each multiple-choice answer on the Account tab. Picking an option saves it straight away.
export default function EditField() {
  const { field } = useLocalSearchParams<{ field: Field }>();
  const { data: me } = useMe();
  const setMe = useSetMe();
  const [saving, setSaving] = useState(false);

  const save = async (update: Update) => {
    if (saving) return;
    setSaving(true);
    try {
      setMe(await api.updateMe(update));
      void Haptics.selectionAsync();
      router.back();
    } catch (e) {
      setSaving(false);
      notify.error(
        e instanceof Error && e.message
          ? e.message
          : 'We couldn’t save that. Check your connection and try again.',
      );
    }
  };

  if (!me || !(field in TITLES)) return null;

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: TITLES[field] }} />
      <Options label={TITLES[field]}>
        {field === 'country' &&
          COUNTRIES.map((x) => (
            <Option
              key={x}
              label={x}
              on={me.country === x}
              lead={<Flag country={x} />}
              onPress={() => save({ country: x })}
            />
          ))}
        {field === 'language' &&
          LANGUAGES.map((x) => (
            <Option
              key={x}
              label={x}
              on={me.preferred_language === x}
              onPress={() => save({ preferred_language: x })}
            />
          ))}
        {field === 'topic' &&
          Object.entries(PILLARS).map(([k, p]) => (
            // Tapping the chosen topic again clears it, as in onboarding.
            <Option
              key={k}
              label={p.label}
              on={me.pillar === k}
              onPress={() => save({ pillar: me.pillar === k ? null : k })}
            />
          ))}
      </Options>
    </Screen>
  );
}
