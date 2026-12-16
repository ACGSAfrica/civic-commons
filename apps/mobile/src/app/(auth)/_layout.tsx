import { Stack } from 'expo-router';

import { Header } from '@/header';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ title: '', header: (props) => <Header {...props} /> }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}
