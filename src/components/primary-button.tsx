import type { PressableProps, PressableStateCallbackType } from 'react-native';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

type PrimaryButtonProps = PressableProps & {
  label: string;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
};

export function PrimaryButton({
  disabled,
  label,
  loading,
  style,
  variant = 'primary',
  ...props
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      style={({ hovered, pressed }) => {
        const state: PressableStateCallbackType = { hovered, pressed };

        return [
          styles.button,
          variant === 'secondary' ? styles.buttonSecondary : styles.buttonPrimary,
          pressed && !isDisabled ? styles.buttonPressed : null,
          isDisabled ? styles.buttonDisabled : null,
          typeof style === 'function' ? style(state) : style,
        ];
      }}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'secondary' ? '#6f9b7d' : '#ffffff'} />
      ) : (
        <Text
          style={[
            styles.label,
            variant === 'secondary' ? styles.labelSecondary : styles.labelPrimary,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 18,
    justifyContent: 'center',
    minHeight: 58,
    paddingHorizontal: 18,
  },
  buttonPrimary: {
    backgroundColor: '#7f9f88',
    shadowColor: '#6f9b7d',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  buttonSecondary: {
    backgroundColor: '#f8f8f3',
    borderColor: '#d6ddd2',
    borderWidth: 1,
  },
  buttonPressed: {
    transform: [{ translateY: 1 }],
    opacity: 0.94,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  labelPrimary: {
    color: '#ffffff',
  },
  labelSecondary: {
    color: '#51655a',
  },
});
