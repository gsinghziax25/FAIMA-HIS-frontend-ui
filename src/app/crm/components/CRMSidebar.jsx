"use client";

import React, { useMemo } from "react";
import { FaSnapchatGhost } from "react-icons/fa";
import { SiGoogleads } from "react-icons/si";
import { useDirection } from "@/context/DirectionContext";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard,
  Megaphone,
  List,
  CalendarClock,
  Activity,
  CircleCheck,
  CircleX,
  Target,
  Users,
  Building2,
  BriefcaseBusiness,
  ClipboardList,
  ChartNoAxesCombined,
  Settings,
  Link as LinkIcon,
  Tags,
  Mail,
  Bot,
  Phone,
  FileText,
  GitBranch,
  Facebook,
  Instagram,
  Menu,
} from "lucide-react";

import {
  useGetMenusQuery,
  useGetAllUserMenuAccessByRoleAndUserQuery,
} from "@/features/api/authApi";

import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarHeader,
} from "./Sidebar";

const menuIcons = {
  LayoutDashboard,
  Megaphone,
  List,
  CalendarClock,
  Activity,
  CircleCheck,
  CircleX,
  Target,
  Users,
  Building2,
  BriefcaseBusiness,
  ClipboardList,
  ChartNoAxesCombined,
  Settings,
  Link: LinkIcon,
  Tags,
  Mail,
  Bot,
  Phone,
  FileText,
  GitBranch,
  Facebook,
  Instagram,
  Menu,
  RxDashboard: LayoutDashboard,
  Snapchat: FaSnapchatGhost,
  FaSnapchatGhost,
  GoogleAds: SiGoogleads,
  SiGoogleads,
  IoMegaphoneOutline: Megaphone,
  IoLinkOutline: LinkIcon,
  IoSettingsOutline: Settings,
  TbTargetArrow: Target,
  BiTask: ClipboardList,
};

const defaultMenuIcons = {
  dashboard: LayoutDashboard,
  campaigns: Megaphone,
  allcampaigns: List,
  scheduled: CalendarClock,
  active: Activity,
  completed: CircleCheck,
  failed: CircleX,
  leads: Target,
  allleads: Users,
  contacts: Users,
  accounts: Building2,
  deals: BriefcaseBusiness,
  activities: ClipboardList,
  reports: ChartNoAxesCombined,
  settings: Settings,
  connections: LinkIcon,
  socialaccounts: Users,
  tags: Tags,
  emailtemplates: Mail,
  workflows: GitBranch,
  pipelines: GitBranch,
  leadstatus: List,
  leadstatuses: List,
  leadsources: LinkIcon,
  leadsource: LinkIcon,
  hisai: Bot,
  crmai: Bot,
  overview: LayoutDashboard,
  agentperformance: ChartNoAxesCombined,
  agentsperformance: ChartNoAxesCombined,
  agents: Bot,
  phonenumber: Phone,
  logs: FileText,
  callscheduled: CalendarClock,
  facebook: Facebook,
  instagram: Instagram,
  snapchat: FaSnapchatGhost,
  googleads: SiGoogleads,
};

function getMenuIcon(menu) {
  const savedIcon = typeof menu.icon === "string" ? menu.icon.trim() : "";
  const normalize = (value) =>
    String(value ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  const name = normalize(menu.menuName);
  const segment = normalize(
    menuUrl(menu)?.split(/[?#]/)[0].split("/").filter(Boolean).pop()
  );
  for (const key of [name, segment]) {
    if (
      key === "snapchat" ||
      key === "googleads" ||
      key === "overview" ||
      key === "agentperformance" ||
      key === "agentsperformance"
    ) {
      return defaultMenuIcons[key];
    }
  }
  if (Object.hasOwn(menuIcons, savedIcon)) return menuIcons[savedIcon];
  return defaultMenuIcons[name] || defaultMenuIcons[segment] || Menu;
}

function menuRows(response) {
  return Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
    ? response.data
    : [];
}

function menuUrl(menu) {
  const value = menu.url || menu.menuUrl || menu.menuURL || menu.MenuUrl;
  if (typeof value !== "string" || !value.trim()) return null;
  const url = value.trim();
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(url)) return null;
  return url.startsWith("/") ? url : `/${url}`;
}

function applicationMenus(accessResponse, catalogResponse, application) {
  const catalog = new Map(
    menuRows(catalogResponse).map((m) => [String(m.menuId ?? m.id), m])
  );
  const access = menuRows(accessResponse).map((m) => {
    const master = catalog.get(String(m.menuId ?? m.id));
    return {
      ...master,
      ...m,
      menuId: m.menuId ?? m.id,
      icon: m.icon || master?.icon,
      url: menuUrl(m) || menuUrl(master || {}),
      isActive: master?.isActive === false ? false : m.isActive,
      isDelete: master?.isDelete === true ? true : m.isDelete,
    };
  });
  const all = new Map([
    ...catalog,
    ...access.map((m) => [String(m.menuId), m]),
  ]);
  const scope = (menu, visited = new Set()) => {
    const id = String(menu.menuId ?? menu.id);
    if (visited.has(id)) return null;
    visited.add(id);
    const url = menuUrl(menu);
    if (url) return url === "/crm" || url.startsWith("/crm/") ? "CRM" : "HIS";
    const parent = all.get(String(menu.parentMenuId));
    return parent ? scope(parent, visited) : null;
  };
  const crmIds = new Set();
  all.forEach((m, id) => {
    if (scope(m) === "CRM") crmIds.add(id);
  });
  // Include URL-less ancestors so configured groups retain their hierarchy.
  [...crmIds].forEach((id) => {
    let parent = all.get(String(all.get(id)?.parentMenuId));
    const visited = new Set([id]);
    while (parent && !menuUrl(parent)) {
      const parentId = String(parent.menuId ?? parent.id);
      if (visited.has(parentId)) break;
      visited.add(parentId);
      crmIds.add(parentId);
      parent = all.get(String(parent.parentMenuId));
    }
  });
  return access.filter(
    (m) =>
      m.canRead === true &&
      m.isActive !== false &&
      m.isDelete !== true &&
      (application === "CRM"
        ? crmIds.has(String(m.menuId))
        : !crmIds.has(String(m.menuId)))
  );
}

function crmMenuTree(menus) {
  const nodes = new Map(
    menus.map((m) => [
      String(m.menuId),
      {
        id: String(m.menuId),
        label: m.menuName,
        href: menuUrl(m),
        icon: getMenuIcon(m),
        parentId: String(m.parentMenuId),
        order: Number(m.displayOrder ?? m.sortOrder) || 0,
        subItems: [],
      },
    ])
  );
  const roots = [];
  nodes.forEach((node) => {
    let ancestor = nodes.get(node.parentId);
    const seen = new Set([node.id]);
    while (ancestor && !seen.has(ancestor.id)) {
      seen.add(ancestor.id);
      ancestor = nodes.get(ancestor.parentId);
    }
    const parent = nodes.get(node.parentId);
    if (parent && !ancestor) parent.subItems.push(node);
    else roots.push(node);
  });
  const sort = (items) =>
    items
      .flatMap((item) => {
        // The CRM landing page has its own link; retain any assigned children.
        const path = item.href?.split(/[?#]/)[0].replace(/\/+$/, "");
        return path === "/crm/dashboard" ? sort(item.subItems) : [item];
      })
      .filter((item) => {
        item.subItems = sort(item.subItems);
        return item.href || item.subItems.length;
      })
      .sort((a, b) => a.order - b.order);
  return sort(roots);
}

export default function CRMSidebar() {
  const { direction } = useDirection();
  const { user } = useAuth();

  const RoleId = user?.userData?.user?.selectedRoleId;
  const UserId = user?.userData?.user?.id;

  const ready = Boolean(RoleId && UserId);

  const catalogCount = useGetMenusQuery(
    {
      pageSize: 1,
      pageNumber: 1,
    },
    {
      skip: !ready,
      refetchOnMountOrArgChange: true,
    }
  );

  const totalRecords = catalogCount.currentData?.totalRecords;

  const catalog = useGetMenusQuery(
    {
      pageSize: totalRecords,
      pageNumber: 1,
    },
    {
      skip: !ready || !totalRecords,
      refetchOnMountOrArgChange: true,
    }
  );

  const access = useGetAllUserMenuAccessByRoleAndUserQuery(
    {
      RoleId,
      UserId,
    },
    {
      skip: !ready,
      refetchOnMountOrArgChange: true,
    }
  );

  const items = useMemo(() => {
    const menus = applicationMenus(
      access.currentData,
      catalog.currentData,
      "CRM"
    );

    return crmMenuTree(menus);
  }, [access.currentData, catalog.currentData]);

  const isRtl = direction === "rtl";

  /* -------------------------------------------------------------------------- */
  /* LOADING                                                                    */
  /* -------------------------------------------------------------------------- */

  const loading =
    ready &&
    (catalogCount.isFetching ||
      (Boolean(totalRecords) &&
        (catalog.isFetching || catalog.isUninitialized)) ||
      access.isFetching);

  const failed =
    ready && (catalogCount.isError || catalog.isError || access.isError);

  const handleRetry = () => {
    catalogCount.refetch();

    if (totalRecords) {
      catalog.refetch();
    }

    access.refetch();
  };

  return (
    <Sidebar className="border-r border-gray-200 shrink-0">
      <SidebarHeader />

      <SidebarContent className="mt-2 mb-4">
        <SidebarMenu>
          <SidebarMenuItem
            id="crm-dashboard"
            label={isRtl ? "لوحة التحكم" : "Dashboard"}
            href="/crm/dashboard"
            icon={LayoutDashboard}
          />
        </SidebarMenu>
        {loading ? (
          <p role="status" className="px-3 py-2 text-sm">
            {isRtl ? "جارٍ تحميل القوائم..." : "Loading menus..."}
          </p>
        ) : failed ? (
          <div role="alert" className="px-3 py-2 text-sm">
            <p>{isRtl ? "تعذر تحميل القوائم." : "Unable to load menus."}</p>

            <button
              type="button"
              className="mt-2 underline"
              onClick={handleRetry}
            >
              {isRtl ? "إعادة المحاولة" : "Retry"}
            </button>
          </div>
        ) : ready && items.length ? (
          <SidebarMenu>
            {items.map((item) => (
              <SidebarMenuItem key={item.id} {...item} />
            ))}
          </SidebarMenu>
        ) : (
          <div role="status" className="px-3 py-2 text-sm text-gray-500">
            <p>
              {!ready
                ? "Your user or selected role is missing from the session. Please sign in again."
                : menuRows(access.currentData).length === 0
                ? "No menus are available for your selected role. Please contact your administrator."
                : "No accessible CRM menus were found for your selected role. Please contact your administrator."}
            </p>
            {ready && (
              <button
                type="button"
                className="mt-2 underline"
                onClick={handleRetry}
              >
                Refresh menus
              </button>
            )}
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
