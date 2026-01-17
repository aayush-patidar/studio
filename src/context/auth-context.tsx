'use client';

import { createContext, useState, useEffect, ReactNode } from 'react';
import { User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useUser, useFirestore } from '@/firebase';
import type { UserProfile } from '@/lib/types';
import { Loader2 } from 'lucide-react';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isFirstLogin: boolean;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  isFirstLogin: false,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isProfileLoading, setProfileLoading] = useState(true);
  const [isFirstLogin, setIsFirstLogin] = useState(false);

  useEffect(() => {
    // Reset profile state when user logs out
    if (!user) {
      setUserProfile(null);
      setIsFirstLogin(false);
      setProfileLoading(false);
      return;
    }

    if (user && firestore) {
      setProfileLoading(true);
      const userDocRef = doc(firestore, 'users', user.uid);
      getDoc(userDocRef).then(userDoc => {
        if (userDoc.exists()) {
          setUserProfile(userDoc.data() as UserProfile);
          setIsFirstLogin(false);
        } else {
          setUserProfile(null);
          setIsFirstLogin(true);
        }
      }).catch((e) => {
          console.error("Error fetching user profile:", e);
          setUserProfile(null);
          setIsFirstLogin(false);
      }).finally(() => {
        setProfileLoading(false);
      });
    }
  }, [user, firestore]);

  const loading = isUserLoading || (!!user && isProfileLoading);
  
  if (isUserLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, isFirstLogin }}>
      {!loading ? children : (
        <div className="flex h-screen w-full items-center justify-center bg-background">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      )}
    </AuthContext.Provider>
  );
};
