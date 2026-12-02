"use client";

import React, { createContext, useContext, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { CgMenuLeftAlt } from "react-icons/cg";
import { useT } from "@/lib/i18n/useT";

const THEME_COLORS = {
  primary: { light: "#3B82F6", hover: "#2563EB" },
  secondary: { light: "#8B5CF6", hover: "#7C3AED" },
  sidebar: {
    bg: "#ffffff",
    text: "#152B40",
    activeLink: "#E70010",
    hoverLink: "#F8E6E7",
    hoverText: "#E70010",
    subLink: "#D1D5DB",
  },
};

const SidebarContext = createContext(undefined);

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used within SidebarProvider");
  return ctx;
}

function SidebarProvider({ children, direction = "ltr" }) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <SidebarContext.Provider
      value={{
        isOpen,
        direction,
        toggleSidebar: () => setIsOpen((p) => !p),
        openSidebar: () => setIsOpen(true),
        closeSidebar: () => setIsOpen(false),
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

function Sidebar({ children, className }) {
  const { isOpen, direction, closeSidebar } = useSidebar();
  const isRtl = direction === "rtl";

  // Collapse direction: slide left in LTR, slide right in RTL
  const collapsedTranslate = isRtl ? "translate-x-full" : "-translate-x-full";
  const positionClass = isRtl ? "right-0" : "left-0";

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      <aside
        className={`
          fixed top-0 ${positionClass} md:max-h-dvh h-full z-40 flex flex-col shadow-lg
          overflow-x-hidden
          transition-all duration-300 ease-in-out
          ${
            isOpen
              ? "w-64 translate-x-0"
              : `${collapsedTranslate} lg:translate-x-0 lg:w-20`
          }
          ${className ?? ""}
        `}
        style={{ backgroundColor: THEME_COLORS.sidebar.bg }}
        dir={direction}
      >
        {children}
      </aside>
    </>
  );
}

// ============================================================================
// SidebarInset — RTL/LTR aware margin
// ============================================================================
function SidebarInset({ children }) {
  const { isOpen, direction } = useSidebar();
  const isRtl = direction === "rtl";

  const marginClass = isRtl
    ? isOpen
      ? "lg:mr-64"
      : "lg:mr-20"
    : isOpen
    ? "lg:ml-64"
    : "lg:ml-20";

  return (
    <div
      className={`flex flex-col flex-1 min-h-screen overflow-hidden transition-all duration-300 ease-in-out ${marginClass}`}
    >
      {children}
    </div>
  );
}

function HeaderInset({ children, className = "" }) {
  const { isOpen, direction } = useSidebar();
  const isRtl = direction === "rtl";

  const marginClass = isRtl
    ? isOpen
      ? "lg:mr-64"
      : "lg:mr-20"
    : isOpen
    ? "lg:ml-64"
    : "lg:ml-20";

  return (
    <div
      className={`fixed top-0 start-0 end-0 z-20 transition-all duration-300 ease-in-out ${marginClass} ${className}`}
    >
      {children}
    </div>
  );
}

function SidebarHeader({ className }) {
  const { isOpen } = useSidebar();
  const t = useT("crm");

  return (
    <div
      className={`h-20 shrink-0 border-b border-gray-200 flex items-center gap-3 px-4 ${
        isOpen ? "justify-start" : "justify-center"
      } ${className ?? ""}`}
    >
      <div className="ms-4">
        <Link href="/crm/dashboard">
          <Image
            src="/images/logo.png"
            alt={t("crmComponents.sidebarShell.logoAlt")}
            width={100}
            height={20}
            className={`" w-auto object-contain " ${isOpen ? "h-12" : "h-8"}`}
          />
        </Link>
      </div>
    </div>
  );
}

// SidebarContent
function SidebarContent({ children, className }) {
  return (
    <nav
      className={`flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-1 ${
        className ?? ""
      }`}
    >
      {children}
    </nav>
  );
}

const MenuContext = createContext({
  expandedId: null,
  setExpandedId: () => {},
});

function SidebarMenu({ children }) {
  const [expandedId, setExpandedId] = useState(null);

  return (
    <MenuContext.Provider value={{ expandedId, setExpandedId }}>
      <div className="space-y-1">{children}</div>
    </MenuContext.Provider>
  );
}

function SidebarMenuItem({ id, icon: Icon, label, href, subItems = [] }) {
  const { isOpen, openSidebar } = useSidebar();
  const { expandedId, setExpandedId } = useContext(MenuContext);
  const pathname = usePathname();
  const generatedId = useId();
  const itemId = id ?? href ?? generatedId;

  const hasSubItems = subItems.length > 0;
  const isExpanded = expandedId === itemId;

  let active;

  if (href === "/crm/dashboard") {
    // SPECIAL CASE → only exact match
    active = pathname === href;
  } else if (hasSubItems) {
    // parent with submenu should only match exact
    active = pathname === href;
  } else {
    // all other modules should match nested routes
    active = pathname === href || pathname.startsWith(href + "/");
  }

  const handleToggle = () => {
    if (!isOpen) {
      openSidebar();
      setExpandedId(itemId);
      return;
    }
    setExpandedId((current) => (current === itemId ? null : itemId));
  };

  const rowStyle = {
    backgroundColor: active ? "#E70010" : "transparent",
    color: active ? "#ffffff" : THEME_COLORS.sidebar.text,
  };

  const onHoverEnter = (e) => {
    if (!active) {
      e.currentTarget.style.backgroundColor = THEME_COLORS.sidebar.hoverLink;
      e.currentTarget.style.color = THEME_COLORS.sidebar.hoverText;
    }
  };
  const onHoverLeave = (e) => {
    if (!active) {
      e.currentTarget.style.backgroundColor = "transparent";
      e.currentTarget.style.color = THEME_COLORS.sidebar.text;
    }
  };

  const rowClass = `w-full flex items-center gap-3 px-3  transition-all duration-200 ${
    isOpen ? "rounded-xl py-2.5 " : "justify-center rounded-full py-3"
  }`;

  const Inner = (
    <>
      {/* react-icons component or any JSX icon */}
      {Icon &&
        (typeof Icon === "function" ||
        (typeof Icon === "object" && Icon !== null) ? (
          <Icon className="w-5 h-5 shrink-0" />
        ) : (
          <span className="text-lg shrink-0">{Icon}</span>
        ))}

      {isOpen && (
        <span className="font-medium text-sm truncate flex-1 min-w-0 text-start">
          {label}
        </span>
      )}

      {isOpen && hasSubItems && (
        <svg
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
            isExpanded ? "rotate-90" : "rtl:rotate-180"
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.5}
            d="M9 5l7 7-7 7"
          />
        </svg>
      )}
    </>
  );

  return (
    <div>
      {hasSubItems ? (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={handleToggle}
          title={!isOpen ? label : undefined}
          className={rowClass}
          style={rowStyle}
          onMouseEnter={onHoverEnter}
          onMouseLeave={onHoverLeave}
        >
          {Inner}
        </button>
      ) : (
        <Link
          href={href}
          title={!isOpen ? label : undefined}
          className={rowClass}
          style={rowStyle}
          onMouseEnter={onHoverEnter}
          onMouseLeave={onHoverLeave}
        >
          {Inner}
        </Link>
      )}

      {/* Sub-items dropdown */}
      <div
        className={`overflow-hidden transition-all duration-200 ease-in-out ${
          isOpen && isExpanded
            ? "max-h-98 opacity-100 mt-1"
            : "max-h-0 opacity-0"
        }`}
      >
        <div
          className="ms-3 space-y-1 border-s-2 ps-3 border-gray-400"
          // style={{ borderColor: THEME_COLORS.sidebar.hoverLink }}
        >
          {subItems.map((sub) => (
            <SidebarSubMenuItem
              key={sub.id}
              label={sub.label}
              href={sub.href}
              icon={sub.icon}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function SidebarSubMenuItem({ label, href, icon: Icon }) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(href + "/");

  return (
    <Link
      href={href}
      className="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors duration-200 text-sm"
      style={{
        backgroundColor: isActive ? "#E70010" : "transparent",
        color: isActive ? "#ffffff" : THEME_COLORS.sidebar.text,
      }}
      onMouseEnter={(e) => {
        if (!isActive)
          e.currentTarget.style.backgroundColor =
            THEME_COLORS.sidebar.hoverLink;
        if (!isActive)
          e.currentTarget.style.color = THEME_COLORS.sidebar.hoverText;
      }}
      onMouseLeave={(e) => {
        if (!isActive) e.currentTarget.style.backgroundColor = "transparent";
        if (!isActive) e.currentTarget.style.color = THEME_COLORS.sidebar.text;
      }}
    >
      {Icon ? (
        typeof Icon === "function" ||
        (typeof Icon === "object" && Icon !== null) ? (
          <Icon className="w-4 h-4 shrink-0" />
        ) : (
          <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
        )
      ) : (
        <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-current" />
      )}
      {label}
    </Link>
  );
}

function SidebarFooter({ children, showLogout = true }) {
  const { isOpen } = useSidebar();
  const t = useT("crm");

  return (
    <div
      className="shrink-0 bg-gray-300 rounded-se-2xl"
      style={{ borderColor: THEME_COLORS.sidebar.hoverLink }}
    >
      {children ??
        (showLogout && (
          <button
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-200 cursor-pointer text-red-500 hover:bg-gray-200 ${
              isOpen ? "" : "justify-center"
            }`}
            title={!isOpen ? t("crmComponents.sidebarShell.logout") : undefined}
          >
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            {isOpen && <span className="font-medium text-md">{t("crmComponents.sidebarShell.logout")}</span>}
          </button>
        ))}
    </div>
  );
}

function SidebarTrigger({ className = "", style }) {
  const { isOpen, toggleSidebar } = useSidebar();
  const t = useT("crm");

  return (
    <button
      onClick={toggleSidebar}
      className={`p-2 rounded-lg transition-colors cursor-pointer duration-200 hover:bg-black/5 ${className}`}
      style={style}
      title={isOpen ? t("crmComponents.sidebarShell.collapse") : t("crmComponents.sidebarShell.expand")}
      aria-label={t("crmComponents.sidebarShell.toggle")}
    >
      <CgMenuLeftAlt
        className={`w-7 h-7 text-gray-700 rtl:-scale-x-100 transition-transform duration-200 ${
          isOpen ? "" : "rotate-180"
        }`}
      />
    </button>
  );
}

export {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarFooter,
  SidebarTrigger,
  HeaderInset,
  THEME_COLORS,
};

const SidebarCompound = Object.assign(Sidebar, {
  Provider: SidebarProvider,
  Inset: SidebarInset,
  Header: SidebarHeader,
  Content: SidebarContent,
  Menu: SidebarMenu,
  MenuItem: SidebarMenuItem,
  Footer: SidebarFooter,
  Trigger: SidebarTrigger,
  HeaderInset: HeaderInset,
});

export default SidebarCompound;
