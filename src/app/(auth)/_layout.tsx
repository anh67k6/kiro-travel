import { Redirect, Stack } from 'expo-router';

import { useSession } from '@/features/auth/session-provider';

export default function AuthLayout() {
  const { isConfigured, isLoading, session } = useSession();

  if (!isConfigured) {
    return <Redirect href="/" />;
  }

  if (!isLoading && session) {
    return <Redirect href="/(tabs)/trips" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
