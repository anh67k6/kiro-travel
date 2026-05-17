import { Redirect } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SectionCard } from '@/components/section-card';
import { useSession } from '@/features/auth/session-provider';

export default function AccountScreen() {
  const { session, signOut } = useSession();

  if (!session) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <Screen
      title="Account"
      subtitle="A calm control panel for the session that ties you to your shared travel workspace."
      variant="light"
    >
      <SectionCard
        description="This account is what your group uses to add you into trips, assign work, and split expenses."
        eyebrow="Profile"
        title="Signed-in details"
        variant="light"
      >
        <View style={styles.row}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{session.user.email}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>User ID</Text>
          <Text style={styles.value}>{session.user.id}</Text>
        </View>
      </SectionCard>

      <SectionCard
        description="Use sign out when switching test accounts or leaving the device for another teammate."
        eyebrow="Session"
        title="Access control"
        variant="light"
      >
        <PrimaryButton
          label="Đăng xuất"
          onPress={async () => {
            try {
              await signOut();
            } catch (error) {
              Alert.alert('Đăng xuất thất bại', error instanceof Error ? error.message : 'Vui lòng thử lại.');
            }
          }}
          variant="secondary"
        />
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 6,
    paddingVertical: 6,
  },
  label: {
    color: '#8b998f',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  value: {
    color: '#1f2a24',
    fontSize: 15,
    lineHeight: 22,
  },
});
