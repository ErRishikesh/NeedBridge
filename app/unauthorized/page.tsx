"use client";

import Link from "next/link";
import { useAuthContext } from "@/contexts/AuthContext";
import { Shield, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  const { appUser } = useAuthContext();

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
      <div className="w-20 h-20 rounded-3xl bg-red-50 flex items-center justify-center mx-auto mb-6">
        <Shield className="w-10 h-10 text-red-500" />
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Access Denied</h1>
      <p className="text-gray-500 mb-1">
        You don&apos;t have permission to view this page.
      </p>
      <p className="text-sm text-gray-400 mb-8">
        Your current role: <span className="font-semibold text-gray-600">{appUser?.role || "unknown"}</span>
      </p>
      <div className="flex gap-3">
        <Link href="/dashboard">
          <Button className="bg-seva-primary hover:bg-seva-primary-dark text-white">
            <Home className="w-4 h-4 mr-2" />
            Go to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
