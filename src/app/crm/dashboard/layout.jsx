"use client";

import { useDirection } from "@/context/DirectionContext";
import {
  SidebarProvider,
  SidebarInset,
  HeaderInset,
} from "../components/Sidebar";
import CRMNavbar from "../components/CRMNavbar";
import CRMSidebar from "../components/CRMSidebar";
import GoogleAdsTokenRefresh from "@/components/social/GoogleAdsTokenRefresh";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function CRMDashboardLayout({ children }) {
  const { direction } = useDirection();
  const router = useRouter();
  const { isLoggedIn, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!loading && !isLoggedIn) {
      router.replace("/login");
    }
  }, [isLoggedIn, loading, router]);

  if (loading || !isLoggedIn) return null;

  return (
    <SidebarProvider direction={direction}>
      <GoogleAdsTokenRefresh />
      <div className="min-h-dvh w-full flex flex-row" dir={direction}>
        {/* Sidebar */}
        <CRMSidebar />

        {/* Main Area */}
        <SidebarInset>
          {/* Navbar */}
          <HeaderInset>
            <CRMNavbar />
          </HeaderInset>

          {/* Page content */}
          <main className="flex-1 overflow-y-auto p-4 mt-20 bg-gray-50">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
