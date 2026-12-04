// "use client";
// import ProtectedRoute from "@/components/auth/ProtectedRoute";
// import DirectionApplier from "@/components/auth/DirectionApplier";
// import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
// import { AppSidebar } from "@/components/sidebars/dashboardSidebar";
// import { useDirection } from "@/context/DirectionContext";
// import useAutoLogout from "@/hooks/useAutoLogout";
// import { useAuth } from "@/hooks/useAuth";
// import Navbar from "@/components/reuseableComponents/Navbar";

// export default function DashboardLayout({ children }) {
//   const { direction } = useDirection();
//   const { isLoggedIn } = useAuth();
//   const isRtl = direction === "rtl";

//   const autoLogout = useAutoLogout(
//     30 * 60 * 1000, // 30 minutes inactivity
//     2 * 60 // 2 minutes warning countdown
//   );
//   return (
//     <DirectionApplier>
//       <ProtectedRoute allowedRoles={["user"]}>
//         <SidebarProvider>
//           {/* Sidebar now dynamically follows direction from DirectionContext */}
//           <div className="print:hidden">
//             <AppSidebar />
//           </div>

//           {isLoggedIn && (
//             <div className="print:hidden z-20">
//               <Navbar autoLogout={autoLogout} />
//             </div>
//           )}

//           <main className="min-w-0 flex-1 has-[>[data-card-payment]]:bg-white">
//             <SidebarTrigger
//               className={`print:hidden ${isRtl ? "rtletoleftrotate" : ""}`}
//             />
//             {children}
//           </main>
//         </SidebarProvider>
//       </ProtectedRoute>
//     </DirectionApplier>
//   );
// }


"use client";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DirectionApplier from "@/components/auth/DirectionApplier";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/sidebars/dashboardSidebar";
import { useDirection } from "@/context/DirectionContext";
import useAutoLogout from "@/hooks/useAutoLogout";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/reuseableComponents/Navbar";
import { MenuPermissionProvider } from "@/context/MenuPermissionContext";

export default function DashboardLayout({ children }) {
  const { direction } = useDirection();
  const { isLoggedIn } = useAuth();
  const isRtl = direction === "rtl";

  const autoLogout = useAutoLogout(
    30 * 60 * 1000, // 30 minutes inactivity
    2 * 60 // 2 minutes warning countdown
  );
  return (
    <MenuPermissionProvider>
      <DirectionApplier>
        <ProtectedRoute allowedRoles={["user"]}>
          <SidebarProvider>
            {/* Sidebar now dynamically follows direction from DirectionContext */}
            <div className="print:hidden">
              <AppSidebar />
            </div>

            {isLoggedIn && (
              <div className="print:hidden z-20">
                <Navbar autoLogout={autoLogout} />
              </div>
            )}

            <main className="min-w-0 flex-1">
              <SidebarTrigger
                className={`print:hidden ${isRtl ? "rtletoleftrotate" : ""}`}
              />
              {children}
            </main>
          </SidebarProvider>
        </ProtectedRoute>
      </DirectionApplier>
    </MenuPermissionProvider>
  );
}
