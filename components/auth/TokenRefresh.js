'use client';

import { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRefreshTokenMutation } from '@/features/api/authApi';
import { logout } from '@/features/slices/authSlice';
import { isTokenExpired } from '@/utils/jwt';

export default function TokenRefresh() {
  const { access, refresh } = useSelector((state) => state.auth);
  const [refreshToken] = useRefreshTokenMutation();
  const dispatch = useDispatch();
  const isRefreshing = useRef(false);
  const refreshInterval = useRef(null);

  useEffect(() => {
    if (access && refresh) {
      // Clear existing interval
      if (refreshInterval.current) {
        clearInterval(refreshInterval.current);
      }

      // Set new interval to check token expiration
      refreshInterval.current = setInterval(async () => {
        if (isTokenExpired(access) && !isRefreshing.current && !isTokenExpired(refresh)) {
          isRefreshing.current = true;
          try {
            await refreshToken({ refresh }).unwrap();
          } catch (err) {
            dispatch(logout());
          } finally {
            isRefreshing.current = false;
          }
        }
      }, 5 * 60 * 1000); // Check every 5 minutes

      // Cleanup function
      return () => {
        if (refreshInterval.current) {
          clearInterval(refreshInterval.current);
        }
      };
    }
  }, [access, refresh, refreshToken, dispatch]);

  return null;
}