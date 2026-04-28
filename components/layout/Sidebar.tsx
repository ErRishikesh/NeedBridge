"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Map, Upload, Users, FileText, Bot,
  LogOut, ChevronRight, Sparkles, Building2, User,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/contexts/AuthContext";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { toast } from "sonner";
import { hasPermission, getRoleInfo, type Permission } from "@/lib/permissions";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  requiredPermission?: Permission;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Needs Map", href: "/map", icon: Map, requiredPermission: "map:view" },
  { label: "Upload Survey", href: "/upload", icon: Upload, requiredPermission: "upload:survey" },
  { label: "Volunteers", href: "/volunteers", icon: Users, requiredPermission: "volunteers:view" },
  { label: "Reports", href: "/reports", icon: FileText, requiredPermission: "reports:view" },
  { label: "AI Chatbot", href: "/chatbot", icon: Bot, requiredPermission: "chatbot:use" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { appUser } = useAuthContext();

  const roleInfo = getRoleInfo(appUser?.role || "");
  const initials = appUser?.name
    ? appUser.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : "U";

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast.success("Signed out successfully");
      router.push("/auth/login");
    } catch {
      toast.error("Failed to sign out");
    }
  };

  // Filter nav items based on user's permissions
  const visibleNavItems = NAV_ITEMS.filter(item => {
    if (!item.requiredPermission) return true;
    return hasPermission(appUser, item.requiredPermission);
  });

  return (
    <aside className="hidden md:flex flex-col w-60 min-h-[calc(100vh-64px)] bg-white border-r border-gray-100 p-4 sticky top-16 self-start">

      {/* Logo/Brand at top */}
      <div className="flex items-center gap-2 px-2 mb-6">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-seva-primary to-seva-purple flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="text-sm font-bold text-gray-900">NeedBridge</span>
      </div>

      {/* Role Badge */}
      <div className={`flex items-center gap-2 px-3 py-2 rounded-xl mb-4 ${roleInfo.bg}`}>
        {appUser?.role === "ngo_admin" ? (
          <Building2 className={`w-4 h-4 ${roleInfo.color}`} />
        ) : (
          <User className={`w-4 h-4 ${roleInfo.color}`} />
        )}
        <span className={`text-xs font-semibold ${roleInfo.color}`}>{roleInfo.label}</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {visibleNavItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link key={item.href} href={item.href}>
              <div className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all group ${
                isActive
                  ? "bg-seva-primary text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}>
                <div className="flex items-center gap-3">
                  <item.icon className={`w-4 h-4 ${isActive ? "text-white" : "text-gray-400 group-hover:text-gray-600"}`} />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    isActive ? "bg-white/20 text-white" : "bg-red-100 text-red-600"
                  }`}>{item.badge}</span>
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-white/70" />}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User Profile Footer */}
      <div className="pt-4 border-t border-gray-100">
        <div className="flex items-center gap-3 mb-3 px-2">
          <Avatar className="w-9 h-9 flex-shrink-0">
            {appUser?.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={appUser.photoURL} alt={appUser.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              <AvatarFallback className="bg-gradient-to-br from-seva-primary to-seva-purple text-white text-sm font-bold">
                {initials}
              </AvatarFallback>
            )}
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{appUser?.name || "User"}</p>
            <p className="text-[11px] text-gray-400 truncate">{appUser?.email}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          className="w-full justify-start text-gray-500 hover:text-red-600 hover:bg-red-50 text-sm px-3"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}
