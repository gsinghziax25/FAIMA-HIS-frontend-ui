'use client';

import { Settings, User } from "lucide-react";
import { useDirection } from "@/context/DirectionContext";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { AiOutlineLogout } from "react-icons/ai";
import { BiLogOutCircle } from "react-icons/bi";
import { usePathname } from 'next/navigation';
import Image from "next/image";

const translations = {
    en: { application: 'NewYou AI', users: 'Users', settings: 'Settings' },
    ar: { application: 'نيو يو AI', users: 'المستخدمون', settings: 'الإعدادات' },
};

export function AppSidebar() {
    const { direction } = useDirection();
    const isRtl = direction === 'rtl';
    const language = isRtl ? 'ar' : 'en';
    const t = translations[language];

    const { logout } = useAuth();
    const pathname = usePathname();

    const items = [
        { title: t.users, url: "/superAdmin", icon: User },
        { title: t.settings, url: "/superAdmin/settings", icon: Settings },
    ];

    const handleLogout = () => {
        localStorage.removeItem("authUser");

        logout();
    };

    return (
        <Sidebar
            className="p-0 rounded-0"
            style={{ backgroundColor: '#fff' }}
            collapsible="icon"
            variant="floating"
            side={isRtl ? "right" : "left"}
            dir={direction}
        >
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <div className="flex justify-center mb-5">
                                <Link href="/superAdmin" className="mb-5">
                                    <Image
                                        src="/images/logo.png"
                                        alt="Logo"
                                        width={104}      // same as before
                                        height={40}      // same as before
                                        className="object-contain"
                                    />
                                </Link>
                            </div>
                            {items.map(item => {
                                let isActive = false;

                                if (item.url === "/superAdmin") {
                                    // Users page is active if pathname is exactly /superAdmin or starts with /superAdmin/ but not /superAdmin/settings
                                    isActive =
                                        pathname === "/superAdmin" ||
                                        (pathname.startsWith("/superAdmin/") && !pathname.startsWith("/superAdmin/settings"));
                                } else {
                                    // For other pages, active if exact match or starts with their url
                                    isActive = pathname === item.url || pathname.startsWith(item.url + "/");
                                }

                                return (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton
                                            asChild
                                            className={`w-full flex items-center gap-2 px-3 py-2 rounded-md transition-colors cursor-pointer
                                            ${isRtl ? "flex-row-reverse" : "flex-row"}
                                            ${isActive ? "bg-[#162B40] text-white" : "bg-gray-10 text-gray-800"}
                                            hover:bg-[#162B40] hover:text-white
                                        `}
                                        >
                                            <Link href={item.url} className="w-full flex items-center gap-2">
                                                <item.icon className="w-4 h-4 text-current transition-colors" />
                                                <span className="transition-colors">{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <div className="mt-auto px-3 py-2 mb-5">
                    <SidebarMenuButton
                        onClick={handleLogout}
                        className={`w-full bg-[#ED1B24] flex items-center gap-2 px-8 py-10  border border-red-600 text-white 
                            hover:bg-red-600 hover:text-white transition-colors cursor-pointer
                            ${isRtl ? "flex-row-reverse" : "flex-row"}`}
                        style={{ borderRadius: isRtl ? "40px 0 0 0" : "0 40px 0 0", fontSize: '18px', }}
                    >
                        {isRtl ? (
                            <BiLogOutCircle className="w-4 h-4" />
                        ) : (
                            <AiOutlineLogout className="w-4 h-4" />
                        )}
                        <span>{isRtl ? "تسجيل الخروج" : "Logout"}</span>
                    </SidebarMenuButton>
                </div>
            </SidebarContent>
        </Sidebar>
    );
}
