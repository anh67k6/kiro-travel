import { Redirect, Tabs } from 'expo-router';

import { useSession } from '@/features/auth/session-provider';

export default function TabsLayout() {
  const { isLoading, session } = useSession();

  if (!isLoading && !session) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          backgroundColor: '#f6f3ec',
        },
        tabBarStyle: {
          display: 'none',
        },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="trips" options={{ href: null, title: 'Trips' }} />
      <Tabs.Screen name="account" options={{ title: 'Account' }} />
    </Tabs>
  );
}
