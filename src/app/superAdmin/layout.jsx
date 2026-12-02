'use client';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import DirectionApplier from '@/components/auth/DirectionApplier';
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/sidebars/app-sidebar";
import { useDirection } from "@/context/DirectionContext";


export default function SuperAdminLayout({ children }) {
  const { direction } = useDirection();
  const isRtl = direction === "rtl";
  return (
    <DirectionApplier>
      <ProtectedRoute allowedRoles={['admin']}>
        <SidebarProvider>
          {/* Sidebar now dynamically follows direction from DirectionContext */}
          <AppSidebar />

          <main className='w-full'>
            <SidebarTrigger className={`${isRtl ? 'rtletoleftrotate' : ''}`} />
            {children}
          </main>
        </SidebarProvider>
      </ProtectedRoute>
    </DirectionApplier>
  );
}
