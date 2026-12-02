'use client';

import DirectionApplier from '@/components/auth/DirectionApplier';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function ClientWrapper({ children }) {
  return (
    <DirectionApplier>
      <ProtectedRoute allowedRoles={['user']} redirectTo="/login">
        {children}
      </ProtectedRoute>
    </DirectionApplier>
  );
}


