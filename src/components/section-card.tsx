import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type SectionCardProps = PropsWithChildren<{
  title?: string;
  description?: string;
  eyebrow?: string;
  action?: ReactNode;
  variant?: 'dark' | 'light';
}>;

export function SectionCard({
  action,
  children,
  description,
  eyebrow,
  title,
  variant = 'dark',
}: SectionCardProps) {
  const isLight = variant === 'light';

  return (
    <View style={[styles.card, isLight ? styles.cardLight : styles.cardDark]}>
      {title || description || eyebrow ? (
        <View style={styles.headerBlock}>
          {eyebrow ? (
            <Text style={[styles.eyebrow, isLight ? styles.eyebrowLight : styles.eyebrowDark]}>
              {eyebrow}
            </Text>
          ) : null}
          <View style={styles.headerRow}>
            <View style={styles.headerTextBlock}>
              {title ? (
                <Text style={[styles.title, isLight ? styles.titleLight : styles.titleDark]}>
                  {title}
                </Text>
              ) : null}
              {description ? (
                <Text
                  style={[
                    styles.description,
                    isLight ? styles.descriptionLight : styles.descriptionDark,
                  ]}
                >
                  {description}
                </Text>
              ) : null}
            </View>
            {action}
          </View>
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    gap: 14,
    padding: 18,
  },
  cardDark: {
    backgroundColor: '#111827',
    borderColor: '#1f2937',
    borderWidth: 1,
  },
  cardLight: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e8df',
    borderWidth: 1,
    shadowColor: '#6f9b7d',
    shadowOpacity: 0.1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 3,
  },
  headerBlock: {
    gap: 8,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  eyebrowDark: {
    color: '#38bdf8',
  },
  eyebrowLight: {
    color: '#6f9b7d',
  },
  headerRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTextBlock: {
    flex: 1,
    gap: 6,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  titleDark: {
    color: '#f8fafc',
  },
  titleLight: {
    color: '#1f2a24',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  descriptionDark: {
    color: '#94a3b8',
  },
  descriptionLight: {
    color: '#6f7c74',
  },
});
