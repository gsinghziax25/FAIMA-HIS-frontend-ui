'use client';

import PublicRoute from '@/components/auth/PublicRoute';

export default function LoginLayout({ children }) {
  return <PublicRoute>
    {children}
    </PublicRoute>; 
}