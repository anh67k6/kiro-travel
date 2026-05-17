import { useState } from 'react';
import type { TextInputProps } from 'react-native';
import { StyleSheet, Text, TextInput, View } from 'react-native';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  hint?: string;
  variant?: 'dark' | 'light';
};

export function TextField({
  error,
  hint,
  label,
  onBlur,
  variant = 'dark',
  ...props
}: TextFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const isLight = variant === 'light';

  return (
    <View style={styles.container}>
      <Text style={[styles.label, isLight ? styles.labelLight : styles.labelDark]}>
        {label}
      </Text>
      <TextInput
        autoCapitalize="none"
        onBlur={(event) => {
          setIsFocused(false);
          onBlur?.(event);
        }}
        onFocus={() => setIsFocused(true)}
        placeholderTextColor={isLight ? '#92a096' : '#64748b'}
        selectionColor={isLight ? '#6f9b7d' : '#38bdf8'}
        style={[
          styles.input,
          isLight ? styles.inputLight : styles.inputDark,
          isFocused ? (isLight ? styles.inputFocusLight : styles.inputFocusDark) : null,
          error ? styles.inputError : null,
        ]}
        {...props}
      />
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={[styles.hint, isLight ? styles.hintLight : styles.hintDark]}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  labelDark: {
    color: '#e2e8f0',
  },
  labelLight: {
    color: '#415146',
  },
  input: {
    borderRadius: 18,
    borderWidth: 1,
    fontSize: 15,
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  inputDark: {
    backgroundColor: '#111827',
    borderColor: '#1e293b',
    color: '#f8fafc',
  },
  inputLight: {
    backgroundColor: '#f8f8f3',
    borderColor: '#d9dfd3',
    color: '#1f2a24',
  },
  inputFocusDark: {
    borderColor: '#38bdf8',
  },
  inputFocusLight: {
    borderColor: '#8fb59a',
    backgroundColor: '#ffffff',
  },
  inputError: {
    borderColor: '#c96b6b',
  },
  error: {
    color: '#c96b6b',
    fontSize: 12,
    lineHeight: 18,
  },
  hint: {
    fontSize: 12,
    lineHeight: 18,
  },
  hintDark: {
    color: '#94a3b8',
  },
  hintLight: {
    color: '#7e8c83',
  },
});
