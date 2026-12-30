import { trpc } from "@/lib/trpc";
import { useCallback, useEffect, useMemo } from "react";
import { useLocation, useSearch } from "wouter";

type UseAuthOptions = {
  redirectOnUnauthenticated?: boolean;
  redirectPath?: string;
};

export function useAuth(options?: UseAuthOptions) {
  const { redirectOnUnauthenticated = false, redirectPath = "/login" } = options ?? {};
  const [location, navigate] = useLocation();
  const search = useSearch();
  const utils = trpc.useUtils();
  const meQuery = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  const logout = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/sign-out", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (!response.ok) throw new Error("تعذر إنهاء الجلسة");
    } finally {
      utils.auth.me.setData(undefined, null);
      await utils.auth.me.invalidate();
      navigate("/login");
    }
  }, [navigate, utils]);

  const state = useMemo(() => ({
    user: meQuery.data ?? null,
    loading: meQuery.isLoading,
    error: meQuery.error ?? null,
    isAuthenticated: Boolean(meQuery.data),
  }), [meQuery.data, meQuery.error, meQuery.isLoading]);

  useEffect(() => {
    if (!redirectOnUnauthenticated || meQuery.isLoading || state.user || location === redirectPath) return;
    const next = `${location}${search ? `?${search}` : ""}`;
    navigate(`${redirectPath}?next=${encodeURIComponent(next)}`);
  }, [redirectOnUnauthenticated, redirectPath, meQuery.isLoading, state.user, location, search, navigate]);

  return {
    ...state,
    refresh: () => meQuery.refetch(),
    logout,
  };
}
