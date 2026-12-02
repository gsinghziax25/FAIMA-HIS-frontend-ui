"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSelector } from "react-redux";

export default function ProtectedRoute({ children }) {
  const { isLoggedIn, user, loading } = useSelector((state) => state.auth);
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);

  const role =
    user?.userData?.UserType || user?.userData?.user?.UserType === "Admin"
      ? "admin"
      : "user";
  const crmRole = user?.userData?.user?.role === "CRM";

  useEffect(() => {
    if (loading) return;

    if (!isLoggedIn) {
      router.replace("/login");
      return;
    }

    if (role === "admin" && !pathname.startsWith("/superAdmin")) {
      router.replace("/superAdmin");
      return;
    }
    // crm redirect logic
    if (crmRole) {
      router.replace("/crm/dashboard");
      return;
    }

    if (role === "user" && !pathname.startsWith("/dashboard")) {
      router.replace("/dashboard");
      return;
    }

    setChecking(false);
  }, [loading, isLoggedIn, role, crmRole, pathname, router]);

  if (loading || checking || !isLoggedIn) {
    return (
      // <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      //   <Loader />
      // </div>
      <></>
    );
  }

  return <>{children}</>;
}
