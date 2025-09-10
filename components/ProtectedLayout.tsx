"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAuthStore } from "@/store/auth";
import { refreshToken } from "@/app/_server_action/auth";

interface ProtectedLayoutProps {
  children: React.ReactNode;
}

export default function ProtectedLayout({ children }: ProtectedLayoutProps) {
  const { accessToken, refreshToken: storedRefreshToken, logout, isHydrated } = useAuth();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (!isHydrated) return;

    const checkAuth = async () => {
      if (!accessToken) {
        router.push("/auth/login");
        return;
      }

      try {
        // Check if token is expired by trying to decode it
        const tokenPayload = JSON.parse(atob(accessToken.split('.')[1]));
        const currentTime = Math.floor(Date.now() / 1000);
        
        // If token expires in less than 5 minutes, try to refresh
        if (tokenPayload.exp - currentTime < 300) {
          if (storedRefreshToken) {
            try {
              const response = await refreshToken(storedRefreshToken);
              // Update tokens in store
              useAuthStore.getState().login(response.accessToken, response.refreshToken);
            } catch (error) {
              console.error("Token refresh failed:", error);
              logout();
              router.push("/auth/login");
              return;
            }
          } else {
            logout();
            router.push("/auth/login");
            return;
          }
        }
      } catch (error) {
        console.error("Token validation failed:", error);
        logout();
        router.push("/auth/login");
        return;
      }

      setIsChecking(false);
    };

    checkAuth();
  }, [isHydrated, accessToken, storedRefreshToken, router, logout]);

  if (!isHydrated || isChecking) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900 mx-auto"></div>
          <p className="mt-2 text-sm text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
