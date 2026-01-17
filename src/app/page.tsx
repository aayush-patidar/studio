'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const { user, userProfile, loading, isFirstLogin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (isFirstLogin) {
        router.replace('/role-selection');
      } else if (userProfile?.role === 'Teacher') {
        router.replace('/teacher');
      } else if (userProfile?.role === 'Child') {
        router.replace('/child');
      }
    }
  }, [user, userProfile, loading, isFirstLogin, router]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
    </div>
  );
}
