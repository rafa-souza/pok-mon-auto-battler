import { Suspense, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { LogOut, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth/auth-context";
import { accountHead } from "@/components/auth/auth-meta";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/account")({ head: () => accountHead("Player profile", "Choose the Tamer name other players see in Digi Tactics."), component: AccountPage });

const profileOptions = (id: string) => queryOptions({ queryKey: ["player-profile", id], queryFn: async () => {
  const { data, error } = await supabase.from("profiles").select("id, display_name").eq("id", id).single();
  if (error) throw error;
  return data;
} });

function AccountPage() {
  const { user, loading } = useAuth();
  return <AuthLayout title="Player profile">{loading ? <p role="status">Loading your account…</p> : user ? <Suspense fallback={<p role="status">Loading your profile…</p>}><Profile key={user.id} id={user.id}/></Suspense> : <div className="space-y-4"><p className="text-sm text-muted-foreground">Sign in to view your Tamer profile.</p><Button asChild><Link to="/auth">Sign in or register</Link></Button></div>}</AuthLayout>;
}

export function Profile({ id }: { id: string }) {
  const options = profileOptions(id);
  const { data } = useSuspenseQuery(options);
  const [name, setName] = useState(data.display_name ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const queries = useQueryClient();
  const navigate = useNavigate();
  async function save(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const { data: saved, error } = await supabase.from("profiles").update({ display_name: name.trim() }).eq("id", id).select("id, display_name").single();
      if (error) throw error;
      queries.setQueryData(options.queryKey, saved);
      await navigate({ to: "/" });
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save your profile."); }
    finally { setBusy(false); }
  }
  async function logout() {
    setBusy(true); setError("");
    const { error } = await supabase.auth.signOut();
    if (error) { setError(error.message); setBusy(false); return; }
    await navigate({ to: "/" });
  }
  return <><form onSubmit={save} className="space-y-5"><div className="space-y-2"><Label htmlFor="profile-name">Tamer name</Label><Input id="profile-name" value={name} onChange={e => setName(e.target.value)} required maxLength={40} disabled={busy}/></div>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button type="submit" disabled={busy || !name.trim()} className="w-full"><Save/>{busy ? "Saving…" : "Save and continue"}</Button></form><Button variant="ghost" className="mt-5 w-full" disabled={busy} onClick={logout}><LogOut/>Sign out</Button></>;
}
