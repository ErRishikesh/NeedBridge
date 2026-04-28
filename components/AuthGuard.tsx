"use client";

import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2, Sparkles } from "lucide-react";

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50/50">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-seva-primary to-seva-purple flex items-center justify-center mb-4">
          <Sparkles className="w-7 h-7 text-white animate-spin-slow" />
        </div>
        <Loader2 className="w-6 h-6 text-seva-primary animate-spin mb-2" />
        <p className="text-sm text-gray-500">Checking authentication...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
