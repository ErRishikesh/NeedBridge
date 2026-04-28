"use client";

import { useAuthContext } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { hasAllPermissions, type Permission } from "@/lib/permissions";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermissions?: Permission[];
  fallbackRoute?: string;
}

export default function ProtectedRoute({
  children,
  requiredPermissions = [],
  fallbackRoute = "/unauthorized",
}: ProtectedRouteProps) {
  const { user, appUser, loading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/auth/login"); return; }
    if (!appUser) return;
    if (requiredPermissions.length > 0 && !hasAllPermissions(appUser, requiredPermissions)) {
      router.replace(fallbackRoute);
    }
  }, [loading, user, appUser, requiredPermissions, fallbackRoute, router]);

  // Auth resolving
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-seva-primary" />
          <p className="text-sm text-gray-500">Loading your account…</p>
        </div>
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-seva-primary" />
          <p className="text-sm text-gray-500">Redirecting to login…</p>
        </div>
      </div>
    );
  }

  // Profile not yet loaded
  if (!appUser) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-seva-primary" />
          <p className="text-sm text-gray-500">Setting up your profile…</p>
        </div>
      </div>
    );
  }

  // Permission denied — still rendering while redirect fires
  if (requiredPermissions.length > 0 && !hasAllPermissions(appUser, requiredPermissions)) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-seva-primary" />
          <p className="text-sm text-gray-500">Checking access…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
