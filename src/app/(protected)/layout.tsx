'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useEffect } from 'react';
import { AppHeader } from '@/components/app-header';

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isFirstLogin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (isFirstLogin) {
        router.replace('/role-selection');
      }
    }
  }, [user, loading, isFirstLogin, router]);

  if (loading || !user || isFirstLogin) {
    return null; // Or a loading spinner
  }

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main className="flex-1">{children}</main>
    </div>
  );
}
