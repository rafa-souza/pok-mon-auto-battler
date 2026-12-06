import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

const AuthContext = createContext<{ user: User | null; loading: boolean; recovery: boolean }>({ user: null, loading: true, recovery: false });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [recovery, setRecovery] = useState(false);
  const queries = useQueryClient();
  const router = useRouter();
  useEffect(() => {
    let active = true;
    let revision = 0;
    const refresh = async () => {
      const current = ++revision;
      try {
        const { data, error } = await supabase.auth.getUser();
        if (active && current === revision) setUser(error ? null : data.user);
      } catch {
        if (active && current === revision) setUser(null);
      } finally {
        if (active && current === revision) setLoading(false);
      }
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      if (event === "SIGNED_OUT") {
        ++revision;
        setUser(null);
        setLoading(false);
        setRecovery(false);
        queries.removeQueries({ queryKey: ["player-profile"] });
        void router.invalidate();
        return;
      }
      if (event !== "SIGNED_IN" && event !== "USER_UPDATED" && event !== "PASSWORD_RECOVERY") return;
      // Do not await another auth call inside the auth listener's session lock.
      setTimeout(() => {
        if (!active) return;
        void refresh().then(() => {
          if (!active) return;
          void router.invalidate();
          void queries.invalidateQueries({ queryKey: ["player-profile"] });
        });
      }, 0);
    });
    void refresh();
    return () => { active = false; subscription.unsubscribe(); };
  }, [queries, router]);
  return <AuthContext.Provider value={{ user, loading, recovery }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);