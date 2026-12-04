// "use client";

// import { Command, Inbox, Search, Users } from "lucide-react";
// import { useDirection } from "@/context/DirectionContext";
// import {
//   Sidebar,
//   SidebarContent,
//   SidebarGroup,
//   SidebarGroupContent,
//   SidebarMenu,
//   SidebarMenuItem,
//   SidebarMenuButton,
// } from "@/components/ui/sidebar";
// import Link from "next/link";
// import { useAuth } from "@/hooks/useAuth";
// import { usePathname } from "next/navigation";
// import { AiFillAppstore } from "react-icons/ai";
// import { IoSettingsOutline } from "react-icons/io5";
// import { RiTestTubeLine } from "react-icons/ri";
// import { TbUrgent } from "react-icons/tb";
// import { FaBed, FaRegCalendarCheck } from "react-icons/fa";
// import { MdInventory } from "react-icons/md";
// import { FaClipboardUser } from "react-icons/fa6";
// import { GiMasterOfArms } from "react-icons/gi";
// import {
//   FaFileInvoiceDollar,
//   FaRegCalendarPlus,
//   FaUsers,
// } from "react-icons/fa6";
// import { MdDisabledVisible } from "react-icons/md";
// import { FaCalendarAlt } from "react-icons/fa";
// import { useSidebar } from "@/components/ui/sidebar";
// import { cn } from "@/lib/utils";
// import Image from "next/image";
// import {
//   Accordion,
//   AccordionItem,
//   AccordionTrigger,
//   AccordionContent,
// } from "@/components/ui/accordion";
// import React, { useEffect, useMemo, useState } from "react";
// import { ChevronDown } from "lucide-react";
// import { FaUserTie } from "react-icons/fa6";
// import { RiUserCommunityLine } from "react-icons/ri";
// import { CgMenuGridO } from "react-icons/cg";
// import { BiLocationPlus } from "react-icons/bi";
// import { FaHospitalUser } from "react-icons/fa";
// import { LiaHospitalAltSolid } from "react-icons/lia";
// import { MdOutlineAddLocationAlt } from "react-icons/md";

// import {
//   useGetMenusQuery,
//   useGetAllUserMenuAccessByRoleAndUserQuery,
// } from "@/features/api/authApi";
// import { SidebarMenuSkeleton } from "../reuseableComponents/SidebarMenuSkeleton";
// import { useTranslation } from "react-i18next";
// import { MenuSearchDialog } from "../layout/MenuSearchDialog";

// // ─── Icon map: maps keywords in menuName → icon component ─────────────────────
// // Extend this as your menu names grow
// const ICON_MAP = {
//   dashboard: AiFillAppstore,
//   masters: GiMasterOfArms,
//   transactions: GiMasterOfArms,
//   tools: GiMasterOfArms,
//   "config master": GiMasterOfArms,
//   inventory: MdInventory,
//   invoices: FaFileInvoiceDollar,
//   invoice: FaFileInvoiceDollar,
//   employees: FaUsers,
//   appointments: FaCalendarAlt,
//   appointment: FaCalendarAlt,
//   settings: IoSettingsOutline,
//   patient: Users,
//   users: Users,
//   user: Users,
//   roles: RiUserCommunityLine,
//   role: RiUserCommunityLine,
//   menu: CgMenuGridO,
//   location: MdOutlineAddLocationAlt,
//   geographic: FaCalendarAlt,
//   provider: FaUserTie,
//   service: FaCalendarAlt,
//   pricing: FaFileInvoiceDollar,
//   financial: FaFileInvoiceDollar,
//   clinical: FaHospitalUser,
//   organization: LiaHospitalAltSolid,
//   tenant: FaHospitalUser,
//   entity: BiLocationPlus,
//   opd: FaCalendarAlt,
//   insurance: FaRegCalendarPlus,
//   claims: FaRegCalendarCheck,
//   radiology: FaClipboardUser,
//   visitor: MdDisabledVisible,
//   pathologist: RiTestTubeLine,
//   emergency: TbUrgent,
//   bed: FaBed,
//   icu: FaBed,
//   inbox: Inbox,
//   default: Users,
// };

// function getIcon(menuName) {
//   const key = menuName.toLowerCase();
//   for (const [k, v] of Object.entries(ICON_MAP)) {
//     if (key.includes(k)) return v;
//   }
//   return ICON_MAP.default;
// }

// // Convert "Referral Type" → "/dashboard/referralType"
// const generateUrlFromMenuName = (name) => {
//   if (!name) return null;
//   const slug = name
//     .split(/\s+/)
//     .reduce(
//       (s, w, i) =>
//         s +
//         (i ? w[0]?.toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()),
//       ""
//     );
//   return `/dashboard/${slug}`;
// };

// // ─── Build nested tree from flat user menus list ───────────────────────────────
// // userMenus  = localoUser.userData.menus  (from localStorage)
// // apiMenus   = data.data                  (from useGetMenusQuery)
// function buildTree(userMenus, apiMenus, isArabic) {
//   // Filter to menus the user is allowed to read
//   const allowed = userMenus.filter((m) => m.canRead);

//   // Build a lookup map from API data keyed by menuId (for URL/icon enrichment)
//   const apiMap = new Map((apiMenus?.data ?? []).map((m) => [m.menuId, m]));

//   // Set of allowed menuIds so we can detect orphaned parents
//   const allowedIds = new Set(allowed.map((m) => m.menuId));

//   // Build enriched flat map
//   const map = new Map();
//   allowed.forEach((m) => {
//     const api = apiMap.get(m.menuId);
//     // Treat empty strings as null so items without URLs become accordion parents.
//     const rawUrl =
//       m.url ||
//       m.menuUrl ||
//       m.menuURL ||
//       m.MenuUrl ||
//       api?.menuUrl ||
//       api?.url ||
//       null;
//     const url = rawUrl
//       ? rawUrl.startsWith("/")
//         ? rawUrl
//         : `/${rawUrl}`
//       : generateUrlFromMenuName(m.menuName);

//     map.set(m.menuId, {
//       key: m.menuId,
//       title: isArabic ? m?.menuNameArabic || m?.menuName : m.menuName,
//       url,
//       icon: getIcon(m.menuName),
//       activePaths: url ? [url] : undefined,
//       _parentId: m.parentMenuId,
//       _sortOrder: m.displayOrder ?? m.sortOrder, // API uses displayOrder
//       children: [],
//     });
//   });

//   // Wire up parent → children relationships
//   const roots = [];
//   map.forEach((item) => {
//     if (!item._parentId || !allowedIds.has(item._parentId)) {
//       roots.push(item);
//     } else {
//       const parent = map.get(item._parentId);
//       if (parent) parent.children.push(item);
//     }
//   });

//   // Sort every level by sortOrder
//   const sortNodes = (nodes) => {
//     nodes.sort((a, b) => (a._sortOrder ?? 0) - (b._sortOrder ?? 0));
//     nodes.forEach((n) => sortNodes(n.children));
//   };
//   sortNodes(roots);

//   // Strip empty children arrays so hasChildren check stays clean
//   const clean = (nodes) =>
//     nodes.map((n) => ({
//       ...n,
//       children: n.children.length > 0 ? clean(n.children) : undefined,
//     }));

//   return clean(roots);
// }

// const translations = {
//   en: {
//     dashboard: "Dashboard",
//     application: "Users Dashboard",
//     radiologist: "Radiologist",
//     patient: "Patient",
//     customLogInfo: "Customers Info",
//     doctor: "Patients",
//     nurse: "Nurse",
//     frontDesk: "Device",
//     locked: "Locked",
//     settings: "Settings",
//     labManagement: "Test Orders",
//     emergencyManagemant: "Emergency Cases",
//     IcuManagement: "Bed Monitoring",
//     pharmacist: "Inventory",
//     accountant: "Invoices",
//     receptionist: "Appointments",
//     pathologist: "Pathologist",
//     testQue: "Test Queue",
//     insurance: "Insurance Claims",
//     claims: "All Claims",
//     opd: "Doctors & Schedules",
//     employees: "Employees",
//     radiology: "Assigned Patients",
//     visitor: "Visitor Management",
//     appointment: "Appointments",
//   },
//   ar: {
//     dashboard: "لوحة التحكم",
//     application: "لوحة المستخدمين",
//     radiologist: "المنتجات",
//     patient: "معلومات المكالمة",
//     customLogInfo: "معلومات العملاء",
//     doctor: "تفاصيل تسجيل دخول العميل",
//     nurse: "واجهة برمجة التطبيقات للطلبات",
//     frontDesk: "تحليل المكالمات",
//     locked: "مغلق",
//     settings: "إعداد",
//     labManagement: "طلبات الاختبارات",
//     emergencyManagemant: "حالات الطوارئ",
//     pharmacist: "المخزون",
//     accountant: "المحاسب",
//     receptionist: "المواعيد",
//     testQue: "قائمة انتظار الاختبارات",
//     pathologist: "أخصائي علم الأمراض",
//     insurance: "مطالبات التأمين",
//     claims: "جميع المطالبات",
//     opd: "الأطباء والجداول",
//     employees: "الموظفون",
//     radiology: "المرضى المخصصون",
//     visitor: "إدارة الزوار",
//     appointment: "المواعيد",
//   },
// };

// export function AppSidebar() {
//   const { direction } = useDirection();
//   const { i18n } = useTranslation();
//   const isArabic = i18n.language?.startsWith("ar") ?? false;
//   const { user, logout } = useAuth();
//   const pathname = usePathname();
//   const { state } = useSidebar();
//   const { data } = useGetMenusQuery();

//   const isRtl = direction === "rtl";
//   const language = isRtl ? "ar" : "en";
//   const t = translations[language];

//   const rawData = localStorage.getItem("hisuser");
//   const localoUser = JSON.parse(rawData);

//   const [searchOpen, setSearchOpen] = useState(false);

//   useEffect(() => {
//     const onKey = (e) => {
//       if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
//         e.preventDefault();
//         setSearchOpen((o) => !o);
//       }
//     };
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, []);

//   const role = user?.userData?.user?.role;

//   // ─── NEW: fetch roleId & userId for dynamic menu API ─────────────────────────
//   const RoleId = user?.userData?.user?.selectedRoleId;
//   const UserId = user?.userData?.user?.id;

//   const { data: userMenuAccessData, isLoading: isMenuAccessLoading } =
//     useGetAllUserMenuAccessByRoleAndUserQuery(
//       { RoleId, UserId },
//       { skip: !RoleId || !UserId }
//     );

//   const userMenus = useMemo(() => {
//     if (!userMenuAccessData) return [];
//     // Handle both { data: [...] } and plain array responses
//     return Array.isArray(userMenuAccessData)
//       ? userMenuAccessData
//       : userMenuAccessData?.data ?? [];
//   }, [userMenuAccessData]);

//   const apiMenus = useMemo(() => data?.data ?? [], [data]);

//   const menuTree = useMemo(
//     () => buildTree(userMenus, apiMenus, isArabic),
//     [userMenus, apiMenus, isArabic]
//   );

//   // console.log("menuTree", menuTree);

//   const isActive = (item) => {
//     if (item.activePaths) {
//       return item.activePaths.some((path) => {
//         if (path === "/dashboard") {
//           return pathname === "/dashboard";
//         }
//         return pathname === path || pathname.startsWith(path + "/");
//       });
//     }
//     if (item.url) {
//       if (item.url === "/dashboard") {
//         return pathname === "/dashboard";
//       }
//       return pathname === item.url || pathname.startsWith(item.url + "/");
//     }
//     if (item.children) {
//       return item.children.some(isActive);
//     }
//     return false;
//   };

//   const getActivePath = () => {
//     let activePath = [];

//     const findPath = (items, path = []) => {
//       for (const item of items) {
//         const currentPath = [...path, item.key];
//         if (isActive(item)) {
//           activePath = currentPath;
//           if (item.children) {
//             if (findPath(item.children, currentPath)) {
//               return true;
//             }
//           }
//           return true;
//         }
//         if (item.children && findPath(item.children, currentPath)) {
//           return true;
//         }
//       }
//       return false;
//     };

//     findPath(menuTree);
//     return activePath;
//   };

//   const activePath = getActivePath();

//   const renderMenuItem = (item, depth = 0, activePath = []) => {
//     const hasChildren =
//       Array.isArray(item.children) && item.children.length > 0;
//     const active = isActive(item);

//     const triggerContent = (
//       <div className="flex items-center gap-3 flex-1 min-w-0">
//         {item.icon && <item.icon className="w-4 h-4 shrink-0" />}
//         <span
//           dir="auto"
//           className="text-sm font-medium truncate w-29 text-start"
//           title={item.title}
//         >
//           {item.title}
//         </span>
//       </div>
//     );

//     if (!hasChildren) {
//       return (
//         <SidebarMenuItem key={item.key} className="mb-1">
//           <SidebarMenuButton
//             asChild
//             className={cn(
//               "w-full justify-start gap-3 text-sm font-medium py-3.5 px-4 rounded-[7px] transition-all mb-1",
//               active
//                 ? "bg-[#ED1B24] text-white hover:bg-[#ED1B24] hover:text-white"
//                 : "text-gray-600 hover:bg-[#ED1B24]/10 hover:text-[#ED1B24]",
//               depth > 0 && "ps-3"
//             )}
//           >
//             <Link href={item.url || "#"}>
//               {item.icon && <item.icon className="w-4 h-4 shrink-0" />}
//               <span dir="auto" className="truncate text-start">
//                 {item.title}
//               </span>
//             </Link>
//           </SidebarMenuButton>
//         </SidebarMenuItem>
//       );
//     }

//     const nextOpen = activePath[activePath.indexOf(item.key) + 1];
//     const defaultChildValue = nextOpen || undefined;

//     return (
//       <AccordionItem value={item.key} key={item.key} className="border-b-0">
//         <AccordionTrigger
//           className={cn(
//             "px-4 py-2 hover:no-underline rounded-[7px] transition-all group mb-1",
//             "hover:bg-gray-200",
//             "data-[state=open]:bg-[#ED1B24]/10 data-[state=open]:text-[#ED1B24] data-[state=open]:font-semibold",
//             "data-[state=open]:hover:bg-[#ED1B24]/10 data-[state=open]:hover:text-[#ED1B24]",
//             depth === 0 ? "px-3 " : "px-2"
//           )}
//         >
//           {triggerContent}
//           <ChevronDown className="w-4 h-4 shrink-0 transition-transform duration-200" />
//         </AccordionTrigger>

//         <AccordionContent className="pb-2">
//           <div className="ps-2 border-s border-dotted transition-all duration-300 border-red-600">
//             <Accordion
//               type="single"
//               collapsible
//               defaultValue={defaultChildValue}
//             >
//               {item.children.map((child) => (
//                 <AccordionItem
//                   value={child.key}
//                   key={child.key}
//                   className="border-b-0 px-0"
//                 >
//                   {renderMenuItem(child, depth + 1, activePath)}
//                 </AccordionItem>
//               ))}
//             </Accordion>
//           </div>
//         </AccordionContent>
//       </AccordionItem>
//     );
//   };

//   const allowedIds = useMemo(
//     () => new Set(userMenus.filter((m) => m.canRead).map((m) => m.menuId)),
//     [userMenus]
//   );
//   const parentIds = useMemo(
//     () =>
//       new Set(
//         userMenus
//           .filter((m) => m.canRead && m.parentMenuId)
//           .map((m) => m.parentMenuId)
//       ),
//     [userMenus]
//   );

//   if (!user) return null;

//   const resolveUrl = (m) => {
//     const raw = m.menuUrl || m.url;
//     return raw ? (raw.startsWith("/") ? raw : `/${raw}`) : generateUrlFromMenuName(m.menuName);
//   };

//   return (
//     <>
//       <Sidebar
//         className="p-0 rounded-0"
//         style={{ zIndex: "50" }}
//         collapsible="icon"
//         variant="floating"
//         side={isRtl ? "right" : "left"}
//         dir={direction}
//       >
//         <SidebarContent>
//           <SidebarGroup>
//             <SidebarGroupContent>
//               <SidebarMenu>
//                 <div className="flex justify-center mb-5">
//                   <h2
//                     style={{ fontSize: "1.5rem", color: "#162B40" }}
//                     className="mb-5"
//                   >
//                     <div className="text-lg font-bold">
//                       <Link href="/dashboard">
//                         <Image
//                           src="/images/logo.png"
//                           alt="Logo"
//                           width={104}
//                           height={40}
//                           className="object-contain"
//                         />
//                       </Link>
//                     </div>
//                   </h2>
//                 </div>
//                 <div className="px-2.5 w-full">
//                   <button
//                     type="button"
//                     onClick={() => setSearchOpen(true)}
//                     className="flex w-full items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 transition hover:bg-gray-50 hover:text-gray-900"
//                   >
//                     <span className="flex align-items gap-2">
//                       <Search size={18} />
//                       <span>Search</span>
//                     </span>

//                     <span className="flex items-center gap-1 rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-xs text-gray-500">
//                       <Command size={12} />
//                       K
//                     </span>
//                   </button>
//                 </div>
//                 <SidebarMenu className="px-3 space-y-1 h-full max-h-[calc(100vh-150px)] overflow-y-auto scrollbarstyle">
//                   {isMenuAccessLoading ? (
//                     <SidebarMenuSkeleton />
//                   ) : (
//                     <Accordion
//                       type="single"
//                       collapsible
//                       defaultValue={activePath[0] || undefined}
//                       className="w-full"
//                     >
//                       {menuTree.map((item) => (
//                         <div key={item.key}>
//                           {renderMenuItem(item, 0, activePath)}
//                         </div>
//                       ))}
//                     </Accordion>
//                   )}
//                 </SidebarMenu>
//               </SidebarMenu>
//             </SidebarGroupContent>
//           </SidebarGroup>
//         </SidebarContent>
//       </Sidebar>

//       <MenuSearchDialog
//         open={searchOpen}
//         onOpenChange={setSearchOpen}
//         allowedIds={allowedIds}
//         parentIds={parentIds}
//         getIcon={getIcon}
//         resolveUrl={resolveUrl}
//       />
//     </>
//   );
// }



"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";
import { ChevronDown, Command, Inbox, Search, Users } from "lucide-react";
import { AiFillAppstore } from "react-icons/ai";
import { IoSettingsOutline } from "react-icons/io5";
import { RiTestTubeLine, RiUserCommunityLine } from "react-icons/ri";
import { TbUrgent } from "react-icons/tb";
import {
  FaBed,
  FaRegCalendarCheck,
  FaCalendarAlt,
  FaHospitalUser,
} from "react-icons/fa";
import {
  MdInventory,
  MdDisabledVisible,
  MdOutlineAddLocationAlt,
} from "react-icons/md";
import {
  FaClipboardUser,
  FaFileInvoiceDollar,
  FaRegCalendarPlus,
  FaUsers,
  FaUserTie,
} from "react-icons/fa6";
import { GiMasterOfArms } from "react-icons/gi";
import { CgMenuGridO } from "react-icons/cg";
import { BiLocationPlus } from "react-icons/bi";
import { LiaHospitalAltSolid } from "react-icons/lia";

import { useDirection } from "@/context/DirectionContext";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { SidebarMenuSkeleton } from "../reuseableComponents/SidebarMenuSkeleton";
import { MenuSearchDialog } from "../layout/MenuSearchDialog";
import { normalizeUrl, useMenuData } from "@/context/MenuPermissionContext";

// ─── Icon map: keyword in menuName → icon component ───────────────────────────
const ICON_MAP = {
  dashboard: AiFillAppstore,
  masters: GiMasterOfArms,
  transactions: GiMasterOfArms,
  tools: GiMasterOfArms,
  "config master": GiMasterOfArms,
  inventory: MdInventory,
  invoices: FaFileInvoiceDollar,
  invoice: FaFileInvoiceDollar,
  employees: FaUsers,
  appointments: FaCalendarAlt,
  appointment: FaCalendarAlt,
  settings: IoSettingsOutline,
  patient: Users,
  users: Users,
  user: Users,
  roles: RiUserCommunityLine,
  role: RiUserCommunityLine,
  menu: CgMenuGridO,
  location: MdOutlineAddLocationAlt,
  geographic: FaCalendarAlt,
  provider: FaUserTie,
  service: FaCalendarAlt,
  pricing: FaFileInvoiceDollar,
  financial: FaFileInvoiceDollar,
  clinical: FaHospitalUser,
  organization: LiaHospitalAltSolid,
  tenant: FaHospitalUser,
  entity: BiLocationPlus,
  opd: FaCalendarAlt,
  insurance: FaRegCalendarPlus,
  claims: FaRegCalendarCheck,
  radiology: FaClipboardUser,
  visitor: MdDisabledVisible,
  pathologist: RiTestTubeLine,
  emergency: TbUrgent,
  bed: FaBed,
  icu: FaBed,
  inbox: Inbox,
  default: Users,
};

function getIcon(menuName) {
  const key = (menuName || "").toLowerCase();
  for (const [k, v] of Object.entries(ICON_MAP)) {
    if (key.includes(k)) return v;
  }
  return ICON_MAP.default;
}

const resolveUrl = (m) => normalizeUrl(m.url);

// ─── Build nested tree from the flat user-menu list ───────────────────────────
function buildTree(userMenus, isArabic) {
  const allowed = userMenus.filter((m) => m.canRead);
  const allowedIds = new Set(allowed.map((m) => m.menuId));

  const map = new Map();
  allowed.forEach((m) => {
    const url = normalizeUrl(m.url);

    map.set(m.menuId, {
      key: m.menuId,
      title: isArabic ? m.menuNameArabic || m.menuName : m.menuName,
      url,
      icon: getIcon(m.menuName),
      permissions: {
        canRead: !!m.canRead,
        canWrite: !!m.canWrite,
        canDelete: !!m.canDelete,
      },
      _parentId: m.parentMenuId,
      _sortOrder: m.displayOrder ?? m.sortOrder,
      children: [],
    });
  });

  // Wire parent → children (orphans become roots)
  const roots = [];
  map.forEach((item) => {
    if (!item._parentId || !allowedIds.has(item._parentId)) {
      roots.push(item);
    } else {
      map.get(item._parentId)?.children.push(item);
    }
  });

  const sortNodes = (nodes) => {
    nodes.sort((a, b) => (a._sortOrder ?? 0) - (b._sortOrder ?? 0));
    nodes.forEach((n) => sortNodes(n.children));
  };
  sortNodes(roots);

  const clean = (nodes) =>
    nodes.map((n) => ({
      ...n,
      children: n.children.length > 0 ? clean(n.children) : undefined,
    }));

  return clean(roots);
}

// ─── Active-route helpers ─────────────────────────────────────────────────────
function matchesPath(url, pathname) {
  if (!url || !pathname) return false;
  const p = pathname.toLowerCase();
  const u = url.toLowerCase();
  if (u === "/dashboard") return p === "/dashboard";
  return p === u || p.startsWith(u + "/");
}

function isItemActive(item, pathname) {
  if (item.url) return matchesPath(item.url, pathname);
  return item.children?.some((c) => isItemActive(c, pathname)) ?? false;
}

// Returns the chain of keys from root to the active item
function findActivePath(items, pathname, path = []) {
  for (const item of items) {
    const current = [...path, item.key];
    if (item.children) {
      const deeper = findActivePath(item.children, pathname, current);
      if (deeper.length) return deeper;
    }
    if (item.url && matchesPath(item.url, pathname)) return current;
  }
  return [];
}

// ─── Component ────────────────────────────────────────────────────────────────
export function AppSidebar() {
  const { direction } = useDirection();
  const { i18n } = useTranslation();
  const { user } = useAuth();
  const pathname = usePathname();
  const { userMenus, isLoading: isMenuAccessLoading } = useMenuData();

  const isRtl = direction === "rtl";
  const isArabic = i18n.language?.startsWith("ar") ?? false;

  const [searchOpen, setSearchOpen] = useState(false);

  // Ctrl/Cmd + K opens search
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const menuTree = useMemo(
    () => buildTree(userMenus, isArabic),
    [userMenus, isArabic]
  );

  const activePath = useMemo(
    () => findActivePath(menuTree, pathname),
    [menuTree, pathname]
  );

  const allowedIds = useMemo(
    () => new Set(userMenus.filter((m) => m.canRead).map((m) => m.menuId)),
    [userMenus]
  );

  const parentIds = useMemo(
    () =>
      new Set(
        userMenus
          .filter((m) => m.canRead && m.parentMenuId)
          .map((m) => m.parentMenuId)
      ),
    [userMenus]
  );

  if (!user) return null;

  const renderMenuItem = (item, depth = 0) => {
    const hasChildren = Array.isArray(item.children) && item.children.length > 0;

    // Leaf
    if (!hasChildren) {
      if (!item.url) return null; // leaf without a URL has nowhere to go
      const active = isItemActive(item, pathname);

      return (
        <SidebarMenuItem key={item.key} className="mb-1">
          <SidebarMenuButton
            asChild
            className={cn(
              "w-full justify-start gap-3 text-sm font-medium py-3.5 px-4 rounded-[7px] transition-all mb-1",
              active
                ? "bg-[#ED1B24] text-white hover:bg-[#ED1B24] hover:text-white"
                : "text-gray-600 hover:bg-[#ED1B24]/10 hover:text-[#ED1B24]",
              depth > 0 && "ps-3"
            )}
          >
            <Link href={item.url}>
              {item.icon && <item.icon className="w-4 h-4 shrink-0" />}
              <span dir="auto" className="truncate text-start">
                {item.title}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      );
    }

    // Parent (accordion)
    const nextOpen = activePath[activePath.indexOf(item.key) + 1];

    return (
      <AccordionItem value={item.key} key={item.key} className="border-b-0">
        <AccordionTrigger
          className={cn(
            "py-2 hover:no-underline rounded-[7px] transition-all group mb-1",
            "hover:bg-gray-200",
            "data-[state=open]:bg-[#ED1B24]/10 data-[state=open]:text-[#ED1B24] data-[state=open]:font-semibold",
            "data-[state=open]:hover:bg-[#ED1B24]/10 data-[state=open]:hover:text-[#ED1B24]",
            depth === 0 ? "px-3" : "px-2"
          )}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {item.icon && <item.icon className="w-4 h-4 shrink-0" />}
            <span
              dir="auto"
              className="text-sm font-medium truncate w-29 text-start"
              title={item.title}
            >
              {item.title}
            </span>
          </div>
          <ChevronDown className="w-4 h-4 shrink-0 transition-transform duration-200" />
        </AccordionTrigger>

        <AccordionContent className="pb-2">
          <div className="ps-2 border-s border-dotted transition-all duration-300 border-red-600">
            <Accordion type="single" collapsible defaultValue={nextOpen}>
              {item.children.map((child) => renderMenuItem(child, depth + 1))}
            </Accordion>
          </div>
        </AccordionContent>
      </AccordionItem>
    );
  };

  return (
    <>
      <Sidebar
        className="p-0 rounded-0"
        style={{ zIndex: "50" }}
        collapsible="icon"
        variant="floating"
        side={isRtl ? "right" : "left"}
        dir={direction}
      >
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {/* Logo */}
                <div className="flex justify-center mb-5">
                  <Link href="/dashboard" className="mb-5">
                    <Image
                      src="/images/logo.png"
                      alt="Logo"
                      width={104}
                      height={40}
                      className="object-contain"
                    />
                  </Link>
                </div>

                {/* Search */}
                <div className="px-2.5 w-full">
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 transition hover:bg-gray-50 hover:text-gray-900"
                  >
                    <span className="flex items-center gap-2">
                      <Search size={18} />
                      <span>Search</span>
                    </span>
                    <span className="flex items-center gap-1 rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-xs text-gray-500">
                      <Command size={12} />K
                    </span>
                  </button>
                </div>

                {/* Menu */}
                <SidebarMenu className="px-3 space-y-1 h-full max-h-[calc(100vh-150px)] overflow-y-auto scrollbarstyle">
                  {isMenuAccessLoading ? (
                    <SidebarMenuSkeleton />
                  ) : (
                    <Accordion
                      // re-mount when the active branch changes so the right one opens
                      key={activePath[0] || "none"}
                      type="single"
                      collapsible
                      defaultValue={activePath[0]}
                      className="w-full"
                    >
                      {menuTree.map((item) => renderMenuItem(item, 0))}
                    </Accordion>
                  )}
                </SidebarMenu>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <MenuSearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        allowedIds={allowedIds}
        parentIds={parentIds}
        getIcon={getIcon}
        resolveUrl={resolveUrl}
      />
    </>
  );
}
