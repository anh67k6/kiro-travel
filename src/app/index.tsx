import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SectionCard } from '@/components/section-card';
import { useSession } from '@/features/auth/session-provider';
import { env } from '@/lib/env';

export default function HomeScreen() {
  const { isLoading, session } = useSession();

  if (!env.isConfigured) {
    return (
      <Screen
        title="Kiro Travel"
        subtitle="Connect Supabase first so your group workspace can load trips, members, photos, and shared expenses."
        variant="light"
      >
        <SectionCard
          description="Copy .env.example to .env.local and add your project URL and anon key."
          eyebrow="Setup"
          title="Supabase connection required"
          variant="light"
        >
          <View style={styles.notice}>
            <Text style={styles.noticeText}>{env.errorMessage}</Text>
          </View>
        </SectionCard>
      </Screen>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingCard}>
          <ActivityIndicator color="#6f9b7d" size="large" />
          <Text style={styles.loadingTitle}>Preparing your travel space</Text>
          <Text style={styles.loadingText}>Restoring session, trips, and group context.</Text>
        </View>
      </View>
    );
  }

  if (session) {
    return <Redirect href="/home" />;
  }

  return <Redirect href="/(auth)/sign-in" />;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f6f3ec',
    padding: 20,
  },
  loadingCard: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#ffffff',
    borderColor: '#e5e8df',
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingVertical: 28,
    shadowColor: '#7f9f88',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 3,
  },
  loadingTitle: {
    color: '#233028',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  loadingText: {
    color: '#6f7c74',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  notice: {
    backgroundColor: '#eef4ec',
    borderColor: '#d9e2d7',
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
  },
  noticeText: {
    color: '#435148',
    fontSize: 14,
    lineHeight: 21,
  },
});
