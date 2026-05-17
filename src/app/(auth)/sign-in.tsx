import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';

import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SectionCard } from '@/components/section-card';
import { TextField } from '@/components/text-field';
import { getAuthErrorMessage, signInWithPassword } from '@/features/auth/api';

const signInSchema = z.object({
  email: z.email('Email không hợp lệ.'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự.'),
});

type SignInValues = z.infer<typeof signInSchema>;

export default function SignInScreen() {
  const router = useRouter();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    defaultValues: {
      email: '',
      password: '',
    },
    resolver: zodResolver(signInSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await signInWithPassword(values.email, values.password);
    } catch (error) {
      Alert.alert('Đăng nhập thất bại', getAuthErrorMessage(error));
    }
  });

  return (
    <Screen
      title="Welcome back"
      subtitle="Một không gian nhẹ nhàng để nhóm của bạn lên lịch, chia sẻ ảnh và chốt chi phí sau mỗi chuyến đi."
      variant="light"
    >
      <View style={styles.heroPanel}>
        <View style={styles.statusRow}>
          <View style={styles.statusChip}>
            <View style={[styles.statusDot, styles.statusDotGreen]} />
            <Text style={styles.statusChipText}>Group-ready</Text>
          </View>
          <View style={styles.statusChip}>
            <View style={[styles.statusDot, styles.statusDotSoft]} />
            <Text style={styles.statusChipText}>Private trips</Text>
          </View>
        </View>
        <View style={styles.previewCard}>
          <View style={styles.previewMap}>
            <View style={styles.previewGlow} />
            <View style={styles.previewMarker}>
              <Text style={styles.previewMarkerText}>KT</Text>
            </View>
            <View style={styles.previewPill}>
              <Text style={styles.previewPillText}>Da Lat retreat • 12 min</Text>
            </View>
          </View>
          <View style={styles.previewFooter}>
            <View>
              <Text style={styles.previewLabel}>Today</Text>
              <Text style={styles.previewTitle}>Shared plan, calm updates</Text>
            </View>
            <Text style={styles.previewMeta}>2 members online</Text>
          </View>
        </View>
      </View>

      <SectionCard
        description="Đăng nhập để mở lại trip của bạn và tiếp tục từ đúng nơi cả nhóm đang dừng."
        eyebrow="Sign in"
        title="Trip access"
        variant="light"
      >
        <Controller
          control={control}
          name="email"
          render={({ field: { onBlur, onChange, value } }) => (
            <TextField
              autoComplete="email"
              autoCorrect={false}
              error={errors.email?.message}
              keyboardType="email-address"
              label="Email"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="ban@example.com"
              value={value}
              variant="light"
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onBlur, onChange, value } }) => (
            <TextField
              autoCapitalize="none"
              autoComplete="password"
              autoCorrect={false}
              error={errors.password?.message}
              hint="Dùng cùng tài khoản đã được thêm vào trip."
              label="Mật khẩu"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="••••••••"
              secureTextEntry
              value={value}
              variant="light"
            />
          )}
        />
        <View style={styles.buttonGroup}>
          <PrimaryButton label="Đăng nhập" loading={isSubmitting} onPress={onSubmit} />
          <PrimaryButton
            label="Tạo tài khoản mới"
            onPress={() => router.push('/(auth)/sign-up')}
            variant="secondary"
          />
        </View>
      </SectionCard>

      <View style={styles.helperCard}>
        <Text style={styles.helperTitle}>First time here?</Text>
        <Text style={styles.helperText}>
          Tạo tài khoản trước, sau đó bạn có thể được chủ trip thêm vào nhóm hoặc tự tạo một chuyến đi mới.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroPanel: {
    gap: 16,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statusChip: {
    alignItems: 'center',
    backgroundColor: '#eef4ec',
    borderColor: '#d9e2d7',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  statusDot: {
    borderRadius: 999,
    height: 8,
    width: 8,
  },
  statusDotGreen: {
    backgroundColor: '#78a487',
  },
  statusDotSoft: {
    backgroundColor: '#c4d5c8',
  },
  statusChipText: {
    color: '#51655a',
    fontSize: 12,
    fontWeight: '700',
  },
  previewCard: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e8df',
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#7f9f88',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 3,
  },
  previewMap: {
    backgroundColor: '#ebece6',
    height: 188,
    overflow: 'hidden',
    padding: 18,
    justifyContent: 'space-between',
  },
  previewGlow: {
    position: 'absolute',
    left: -10,
    top: 18,
    width: 210,
    height: 165,
    borderRadius: 26,
    backgroundColor: '#dbead8',
  },
  previewMarker: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 999,
    height: 54,
    justifyContent: 'center',
    width: 54,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  previewMarkerText: {
    color: '#7f9f88',
    fontSize: 15,
    fontWeight: '700',
  },
  previewPill: {
    alignSelf: 'center',
    backgroundColor: '#f6f3ec',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  previewPillText: {
    color: '#314037',
    fontSize: 14,
    fontWeight: '700',
  },
  previewFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  previewLabel: {
    color: '#90a097',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  previewTitle: {
    color: '#1f2a24',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  previewMeta: {
    color: '#6f7c74',
    fontSize: 12,
    fontWeight: '700',
  },
  buttonGroup: {
    gap: 12,
    marginTop: 6,
  },
  helperCard: {
    backgroundColor: '#eef4ec',
    borderColor: '#d9e2d7',
    borderRadius: 24,
    borderWidth: 1,
    gap: 8,
    padding: 18,
  },
  helperTitle: {
    color: '#314037',
    fontSize: 15,
    fontWeight: '700',
  },
  helperText: {
    color: '#617168',
    fontSize: 14,
    lineHeight: 21,
  },
});
