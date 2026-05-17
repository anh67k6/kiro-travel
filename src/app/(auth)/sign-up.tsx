import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';

import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SectionCard } from '@/components/section-card';
import { TextField } from '@/components/text-field';
import { getAuthErrorMessage, signUpWithPassword } from '@/features/auth/api';

const signUpSchema = z.object({
  fullName: z.string().min(2, 'Nhập tên hiển thị.'),
  email: z.email('Email không hợp lệ.'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự.'),
});

type SignUpValues = z.infer<typeof signUpSchema>;

export default function SignUpScreen() {
  const router = useRouter();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
    },
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await signUpWithPassword(values.email, values.password, values.fullName);
      Alert.alert(
        'Tạo tài khoản thành công',
        'Bạn có thể đăng nhập ngay nếu project không bật email confirmation.',
      );
      router.replace('/(auth)/sign-in');
    } catch (error) {
      Alert.alert('Đăng ký thất bại', getAuthErrorMessage(error));
    }
  });

  return (
    <Screen
      title="Create your travel space"
      subtitle="Thiết lập tài khoản để nhóm có thể thêm bạn vào chuyến đi, chia việc và theo dõi chi phí chung."
      variant="light"
    >
      <View style={styles.heroPanel}>
        <View style={styles.statusRow}>
          <View style={styles.statusChip}>
            <View style={[styles.statusDot, styles.statusDotGreen]} />
            <Text style={styles.statusChipText}>Shared gallery</Text>
          </View>
          <View style={styles.statusChip}>
            <View style={[styles.statusDot, styles.statusDotSoft]} />
            <Text style={styles.statusChipText}>Split bills</Text>
          </View>
        </View>
        <View style={styles.previewRow}>
          <View style={styles.previewMiniCard}>
            <Text style={styles.previewMiniLabel}>Ready</Text>
            <Text style={styles.previewMiniTitle}>Trips</Text>
            <Text style={styles.previewMiniMeta}>Create, invite, coordinate</Text>
          </View>
          <View style={styles.previewMiniCardAlt}>
            <Text style={styles.previewMiniLabel}>Today</Text>
            <Text style={styles.previewMiniTitle}>Everyone in sync</Text>
            <View style={styles.barRow}>
              <View style={[styles.bar, { height: 10 }]} />
              <View style={[styles.bar, { height: 18 }]} />
              <View style={[styles.bar, { height: 26 }]} />
              <View style={[styles.bar, { height: 34 }]} />
            </View>
          </View>
        </View>
      </View>

      <SectionCard
        description="Tạo tài khoản một lần để đăng nhập nhanh hơn trong các chuyến đi sau."
        eyebrow="Sign up"
        title="Set up your profile"
        variant="light"
      >
        <Controller
          control={control}
          name="fullName"
          render={({ field: { onBlur, onChange, value } }) => (
            <TextField
              autoCorrect={false}
              error={errors.fullName?.message}
              label="Tên hiển thị"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="Nguyễn Văn A"
              value={value}
              variant="light"
            />
          )}
        />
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
              autoComplete="password-new"
              autoCorrect={false}
              error={errors.password?.message}
              hint="Tối thiểu 6 ký tự để bắt đầu nhanh trong môi trường MVP."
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
          <PrimaryButton label="Đăng ký" loading={isSubmitting} onPress={onSubmit} />
          <PrimaryButton
            label="Quay lại đăng nhập"
            onPress={() => router.replace('/(auth)/sign-in')}
            variant="secondary"
          />
        </View>
      </SectionCard>

      <View style={styles.helperCard}>
        <Text style={styles.helperTitle}>Already invited by your group?</Text>
        <Text style={styles.helperText}>
          Dùng đúng email mà chủ trip đã biết để việc thêm bạn vào nhóm diễn ra ngay sau khi đăng ký.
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
  previewRow: {
    flexDirection: 'row',
    gap: 12,
  },
  previewMiniCard: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e8df',
    borderRadius: 24,
    borderWidth: 1,
    flex: 1,
    gap: 8,
    padding: 18,
    shadowColor: '#7f9f88',
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 2,
  },
  previewMiniCardAlt: {
    backgroundColor: '#eef4ec',
    borderColor: '#d9e2d7',
    borderRadius: 24,
    borderWidth: 1,
    flex: 1,
    gap: 10,
    justifyContent: 'space-between',
    padding: 18,
  },
  previewMiniLabel: {
    color: '#90a097',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  previewMiniTitle: {
    color: '#1f2a24',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  previewMiniMeta: {
    color: '#6f7c74',
    fontSize: 13,
    lineHeight: 20,
  },
  barRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  bar: {
    backgroundColor: '#9bc4a8',
    borderRadius: 999,
    width: 16,
  },
  buttonGroup: {
    gap: 12,
    marginTop: 6,
  },
  helperCard: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e8df',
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
