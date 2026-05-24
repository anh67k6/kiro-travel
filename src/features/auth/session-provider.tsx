import type { Session } from '@supabase/supabase-js';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { ensureProfile, signOut } from '@/features/auth/api';
import { env } from '@/lib/env';
import { getSupabase } from '@/lib/supabase/client';

type SessionContextValue = {
  session: Session | null;
  isLoading: boolean;
  isConfigured: boolean;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!env.isConfigured) {
      setIsLoading(false);
      return;
    }

    const supabase = getSupabase();

    console.log("ABC")

    supabase.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (error) {
          throw error;
        }

        setSession(data.session);

        if (data.session?.user) {
          await ensureProfile(data.session.user);
        }
      })
      .finally(() => setIsLoading(false));

    const subscription = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);

      if (nextSession?.user) {
        ensureProfile(nextSession.user).catch(console.error);
      }
    });

    return () => {
      subscription.data.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      isLoading,
      isConfigured: env.isConfigured,
      signOut,
    }),
    [isLoading, session],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);

  if (!value) {
    throw new Error('useSession must be used inside SessionProvider');
  }

  return value;
}
