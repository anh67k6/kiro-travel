import { Redirect, Stack } from 'expo-router';

import { useSession } from '@/features/auth/session-provider';

export default function TripLayout() {
  const { isLoading, session } = useSession();

  if (!isLoading && !session) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
