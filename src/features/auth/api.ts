import type { User } from '@supabase/supabase-js';

import { getSupabase } from '@/lib/supabase/client';

type AuthErrorLike = {
  code?: string;
  message?: string;
};

export function getAuthErrorMessage(error: unknown) {
  const authError = (error ?? {}) as AuthErrorLike;

  switch (authError.code) {
    case 'over_email_send_rate_limit':
      return 'Supabase đang giới hạn số email xác thực. Hãy đợi vài phút rồi thử lại, hoặc tắt Confirm email trong Supabase nếu bạn đang test nội bộ.';
    case 'email_not_confirmed':
      return 'Email này chưa xác thực. Hãy mở email xác thực từ Supabase rồi đăng nhập lại.';
    case 'invalid_credentials':
    case 'invalid_login_credentials':
      return 'Email hoặc mật khẩu chưa đúng.';
    case 'user_already_exists':
      return 'Email này đã có tài khoản. Bạn hãy quay lại màn hình đăng nhập.';
    default:
      return authError.message || 'Vui lòng thử lại.';
  }
}

export async function signInWithPassword(email: string, password: string) {
  const { error } = await getSupabase().auth.signInWithPassword({ email, password });

  if (error) {
    throw error;
  }
}

export async function signUpWithPassword(
  email: string,
  password: string,
  fullName: string,
) {
  const { error } = await getSupabase().auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    throw error;
  }
}

export async function signOut() {
  const { error } = await getSupabase().auth.signOut();

  if (error) {
    throw error;
  }
}

export async function ensureProfile(user: User) {
  const { error } = await getSupabase().from('profiles').upsert({
    id: user.id,
    email: user.email ?? null,
    full_name:
      typeof user.user_metadata.full_name === 'string'
        ? user.user_metadata.full_name
        : null,
  });

  if (error) {
    throw error;
  }

  if (error) {
    console.log("Aaascasc");
  }
}
