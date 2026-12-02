'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import Loader from '@/components/reuseableComponents/Loader';

export default function PublicRoute({ children }) {
  const { isLoggedIn, loading, user } = useSelector((state) => state.auth);
  const router = useRouter();
  useEffect(() => {
    if (!loading && isLoggedIn) {
      const redirectTo = user?.userData?.UserType || user?.userData?.user?.UserType === 'Admin' ? '/superAdmin' : '/dashboard';
      router.replace(redirectTo);
    }
  }, [loading, isLoggedIn, user, router]);

  if (loading || isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Loader/>
      </div>
    );
  }

  return <>{children}</>;
}
