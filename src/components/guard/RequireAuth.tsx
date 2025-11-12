"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getRole, getToken, clearAuth } from "@/lib/auth";
import { toast } from "sonner";
import { getRoleName, getRoleUrlParam } from "@/lib/roles";
import type { Role } from "@/lib/roles";

type Props = {
  roles?: Array<Role>;
  children: React.ReactNode;
};

export default function RequireAuth({ roles, children }: Props) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const token = getToken();
    const role = getRole() as Role | null;

    // No token or role - user is not authenticated
    if (!token || !role) {
      const roleHint =
        roles && roles.length === 1 ? `?role=${getRoleUrlParam(roles[0])}` : "";

      toast.error("Authentication Required", {
        description: "Please login to access this page",
      });

      router.replace(`/login${roleHint}`);
      return;
    }

    // User has wrong role for this page
    if (roles && roles.length > 0 && role && !roles.includes(role)) {
      // Get the required role name for the message
      const requiredRole = roles[0];
      const userRoleName = getRoleName(role);
      const requiredRoleName = getRoleName(requiredRole);

      toast.error("Access Denied", {
        description: `This page is for ${requiredRoleName}s only. You are logged in as ${userRoleName}.`,
      });

      // Clear auth and redirect to login with correct role
      clearAuth();
      const roleHint = `?role=${getRoleUrlParam(requiredRole)}`;
      router.replace(`/login${roleHint}`);
      return;
    }

    setAllowed(true);
  }, [router, roles]);

  if (!allowed) {
    // Show loading state instead of null to prevent flash
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Verifying access...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
