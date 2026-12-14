import { useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { z } from 'zod';

type Values = Record<string, string>;

// Validates with a zod schema on submit, then re-checks a field on every keystroke while its error is showing.
export function useZodForm<T extends Values>(schema: z.ZodType<T>, initial: T) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});

  const check = <S extends Values>(using: z.ZodType<S>, input: T) => {
    const result = using.safeParse(input);
    const found: Partial<Record<keyof T, string>> = {};
    for (const issue of result.error?.issues ?? []) found[issue.path[0] as keyof T] ??= issue.message;
    return { data: result.data, found };
  };

  const setError = (name: keyof T, message: string) => {
    setErrors((e) => ({ ...e, [name]: message }));
    AccessibilityInfo.announceForAccessibility(message);
  };

  return {
    values,
    setError,
    // Spread onto an <Input>.
    field: (name: keyof T) => ({
      value: values[name],
      error: errors[name],
      onChangeText: (text: string) => {
        const next = { ...values, [name]: text };
        setValues(next);
        if (errors[name]) setErrors({ ...errors, [name]: check(schema, next).found[name] });
      },
    }),
    // The parsed values, or null after showing what is wrong. Pass part of the schema to check only those fields.
    validate: <S extends Values = T>(using: z.ZodType<S> = schema as unknown as z.ZodType<S>) => {
      const { data, found } = check(using, values);
      setErrors(found);
      const first = Object.values(found)[0];
      if (first) AccessibilityInfo.announceForAccessibility(first);
      return data ?? null;
    },
  };
}
