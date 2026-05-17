import { Redirect, Tabs } from 'expo-router';

import { BottomTaskbar } from '@/components/bottom-taskbar';
import { useSession } from '@/features/auth/session-provider';

export default function TabsLayout() {
  const { isLoading, session } = useSession();

  if (!isLoading && !session) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <Tabs
      tabBar={({ navigation, state }) => {
        const activeRoute = state.routes[state.index]?.name;
        const activeKey = activeRoute === 'account' ? 'user' : 'home';

        return (
          <BottomTaskbar
            activeKey={activeKey}
            onHomePress={() => navigation.navigate('home')}
            onUserPress={() => navigation.navigate('account')}
          />
        );
      }}
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          backgroundColor: '#f6f3ec',
        },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="trips" options={{ href: null, title: 'Trips' }} />
      <Tabs.Screen name="account" options={{ title: 'Account' }} />
    </Tabs>
  );
}
