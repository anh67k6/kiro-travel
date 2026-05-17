import type { PropsWithChildren, ReactNode } from 'react';

import { BottomTaskbar } from '@/components/bottom-taskbar';
import { Screen } from '@/components/screen';

type AuthenticatedScreenProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  taskbarActiveKey?: 'home' | 'new' | 'user';
  headerRight?: ReactNode;
}>;

export function AuthenticatedScreen({
  children,
  subtitle,
  taskbarActiveKey,
  title,
}: AuthenticatedScreenProps) {
  return (
    <Screen
      title={title}
      subtitle={subtitle}
      variant="light"
      footer={<BottomTaskbar activeKey={taskbarActiveKey} />}
    >
      {children}
    </Screen>
  );
}
