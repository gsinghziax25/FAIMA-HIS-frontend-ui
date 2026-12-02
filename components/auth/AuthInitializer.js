'use client';

import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setUser, setLoading } from '@/features/slices/authSlice';
import { getStoredUser, isTokenExpired } from '@/utils/jwt';

export default function AuthInitializer() {
  const dispatch = useDispatch();

  useEffect(() => {
    const stored = getStoredUser();
    if (stored?.userData?.access && !isTokenExpired(stored.userData.access)) {
      dispatch(setUser(stored));
    } else {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  return null;
}
