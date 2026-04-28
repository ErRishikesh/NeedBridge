"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import NGODashboard from "@/components/dashboard/NGODashboard";
import VolunteerDashboard from "@/components/dashboard/VolunteerDashboard";
import { useAuthContext } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

function DashboardRouter() {
  const { appUser, loading } = useAuthContext();

  if (loading || !appUser) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-7 h-7 animate-spin text-seva-primary" />
      </div>
    );
  }

  if (appUser.role === "ngo_admin") {
    return <NGODashboard />;
  }

  return <VolunteerDashboard />;
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardRouter />
    </ProtectedRoute>
  );
}
