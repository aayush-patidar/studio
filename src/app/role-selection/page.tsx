'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import type { UserProfile, UserRole } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { User, BookUser, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/logo';
import { useFirestore } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';

export default function RoleSelectionPage() {
  const { user, isFirstLogin } = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  if (!isFirstLogin) {
    if (typeof window !== 'undefined') {
        router.replace('/');
    }
    return null;
  }

  const handleRoleSelect = async (role: UserRole) => {
    if (!user) {
        toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to select a role.'});
        return;
    }
    setLoading(true);
    setSelectedRole(role);

    const userProfile: UserProfile = {
        uid: user.uid,
        email: user.email,
        name: user.displayName,
        role,
    };

    try {
      await setDoc(doc(firestore, 'users', user.uid), userProfile);
      toast({
        title: 'Role selected!',
        description: `You are now registered as a ${role}.`,
      });
      // The auth provider will automatically redirect on profile update.
      // Forcing a reload to ensure context is updated.
      window.location.href = '/';
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save your role. Please try again.',
      });
      setLoading(false);
      setSelectedRole(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mb-8">
        <Logo />
      </div>
      <Card className="w-full max-w-lg">
        <CardContent className="p-8">
          <h2 className="mb-2 text-center text-2xl font-bold font-headline">Welcome, {user?.displayName}!</h2>
          <p className="mb-8 text-center text-muted-foreground">Please select your role to continue.</p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <RoleCard
              role="Teacher"
              icon={<User className="h-10 w-10" />}
              description="Manage students and view progress."
              onSelect={() => handleRoleSelect('Teacher')}
              isLoading={loading && selectedRole === 'Teacher'}
              disabled={loading}
            />
            <RoleCard
              role="Child"
              icon={<BookUser className="h-10 w-10" />}
              description="Start your learning session."
              onSelect={() => handleRoleSelect('Child')}
              isLoading={loading && selectedRole === 'Child'}
              disabled={loading}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface RoleCardProps {
  role: UserRole;
  icon: React.ReactNode;
  description: string;
  onSelect: () => void;
  isLoading: boolean;
  disabled: boolean;
}

function RoleCard({ role, icon, description, onSelect, isLoading, disabled }: RoleCardProps) {
  return (
    <Button
      variant="outline"
      className={cn(
        'h-auto w-full p-6 text-left flex flex-col items-center justify-center gap-4 transition-all duration-300',
        'hover:bg-primary/10 hover:border-primary'
      )}
      onClick={onSelect}
      disabled={disabled}
    >
        {isLoading ? (
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        ) : (
            <div className="text-primary">{icon}</div>
        )}
      
      <div className='text-center'>
        <h3 className="text-xl font-bold text-foreground">{role}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </Button>
  );
}
