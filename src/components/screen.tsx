import type { PropsWithChildren, ReactNode } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type ScreenProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  variant?: 'dark' | 'light';
}>;

export function Screen({
  children,
  title,
  subtitle,
  footer,
  variant = 'dark',
}: ScreenProps) {
  const isLight = variant === 'light';

  return (
    <SafeAreaView style={[styles.safeArea, isLight ? styles.safeAreaLight : styles.safeAreaDark]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          isLight ? styles.contentLight : styles.contentDark,
        ]}
      >
        <View style={[styles.header, isLight ? styles.headerLight : null]}>
          <Text style={[styles.title, isLight ? styles.titleLight : styles.titleDark]}>
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[
                styles.subtitle,
                isLight ? styles.subtitleLight : styles.subtitleDark,
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
        {children}
      </ScrollView>
      {footer ? (
        <View style={[styles.footer, isLight ? styles.footerLight : styles.footerDark]}>
          {footer}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  safeAreaDark: {
    backgroundColor: '#0f172a',
  },
  safeAreaLight: {
    backgroundColor: '#f6f3ec',
  },
  content: {
    paddingHorizontal: 20,
    gap: 18,
  },
  contentDark: {
    paddingTop: 20,
    paddingBottom: 28,
  },
  contentLight: {
    paddingTop: 28,
    paddingBottom: 36,
  },
  header: {
    gap: 10,
  },
  headerLight: {
    paddingTop: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  titleDark: {
    color: '#f8fafc',
  },
  titleLight: {
    color: '#1f2a24',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    maxWidth: 320,
  },
  subtitleDark: {
    color: '#94a3b8',
  },
  subtitleLight: {
    color: '#6f7c74',
  },
  footer: {
    paddingHorizontal: 20,
  },
  footerDark: {
    paddingBottom: 20,
  },
  footerLight: {
    paddingBottom: 24,
  },
});
