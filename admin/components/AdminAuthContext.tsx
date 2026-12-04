"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  adminLogin,
  adminLogout,
  fetchAdminMe,
  TOKEN_KEY,
  type AdminUser,
} from "@/lib/adminApi";

interface AdminAuthContextValue {
  user: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (perm: string) => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextValue>({
  user: null,
  loading: false,
  login: async () => {},
  logout: async () => {},
  hasPermission: () => false,
});

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState<boolean>(() =>
    typeof window !== "undefined" ? Boolean(window.localStorage.getItem(TOKEN_KEY)) : false
  );

  useEffect(() => {
    const token =
      typeof window !== "undefined" ? window.localStorage.getItem(TOKEN_KEY) : null;
    if (!token) {
      if (pathname !== "/login") {
        router.replace("/login");
      }
      return;
    }

    fetchAdminMe()
      .then((res) => setUser(res.user))
      .catch(() => {
        window.localStorage.removeItem(TOKEN_KEY);
        setUser(null);
        if (pathname !== "/login") {
          router.replace("/login");
        }
      })
      .finally(() => setLoading(false));
  }, [pathname, router]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await adminLogin(email, password);
      window.localStorage.setItem(TOKEN_KEY, res.token);
      setUser(res.user);
      router.replace("/");
    },
    [router]
  );

  const logout = useCallback(async () => {
    try {
      await adminLogout();
    } catch {
      // Ignore network errors
    }
    window.localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    router.replace("/login");
  }, [router]);

  const hasPermission = useCallback(
    (perm: string) => {
      if (!user) return false;
      if (user.roles.includes("super-admin")) return true;
      return user.permissions.includes(perm);
    },
    [user]
  );

  return (
    <AdminAuthContext.Provider value={{ user, loading, login, logout, hasPermission }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}
