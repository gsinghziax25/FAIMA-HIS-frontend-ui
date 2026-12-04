"use client";

import { createContext, useContext, useMemo } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useGetAllUserMenuAccessByRoleAndUserQuery } from "@/features/api/authApi";

const MenuPermissionContext = createContext(null);

const NO_PERMISSION = Object.freeze({ canRead: false, canWrite: false, canDelete: false });

// "dashboard/labBilling" → "/dashboard/labBilling"
export const normalizeUrl = (url) => {
  const u = url?.trim();
  if (!u) return null;
  return (u.startsWith("/") ? u : `/${u}`).replace(/\/+$/, "");
};

export function MenuPermissionProvider({ children }) {
  const { user } = useAuth();
  const RoleId = user?.userData?.user?.selectedRoleId;
  const UserId = user?.userData?.user?.id;

  const { data, isLoading } = useGetAllUserMenuAccessByRoleAndUserQuery(
    { RoleId, UserId },
    { skip: !RoleId || !UserId }
  );

  const userMenus = useMemo(
    () => (Array.isArray(data) ? data : data?.data ?? []),
    [data]
  );

  // url → { canRead, canWrite, canDelete }
  const permMap = useMemo(() => {
    const map = new Map();
    userMenus.forEach((m) => {
      const url = normalizeUrl(m.url);
      if (url) {
        map.set(url.toLowerCase(), {
          canRead: !!m.canRead,
          canWrite: !!m.canWrite,
          canDelete: !!m.canDelete,
        });
      }
    });
    return map;
  }, [userMenus]);

  const value = useMemo(
    () => ({ userMenus, permMap, isLoading }),
    [userMenus, permMap, isLoading]
  );

  return (
    <MenuPermissionContext.Provider value={value}>
      {children}
    </MenuPermissionContext.Provider>
  );
}

export function useMenuData() {
  const ctx = useContext(MenuPermissionContext);
  if (!ctx) throw new Error("useMenuData must be used within MenuPermissionProvider");
  return ctx;
}

// Permissions for the current URL (or a given path)
export function usePagePermission(path) {
  const pathname = usePathname();
  const { permMap, isLoading } = useMenuData();
  const target = ((path ?? pathname) || "/").replace(/\/+$/, "").toLowerCase();

  const permissions = useMemo(() => {
    if (permMap.has(target)) return permMap.get(target);
    // /dashboard/labBilling/123 → inherits /dashboard/labBilling
    let best = null, bestLen = 0;
    for (const [url, perm] of permMap) {
      if (target.startsWith(url + "/") && url.length > bestLen) {
        best = perm;
        bestLen = url.length;
      }
    }
    return best ?? NO_PERMISSION;
  }, [permMap, target]);

  return { ...permissions, isLoading };
}