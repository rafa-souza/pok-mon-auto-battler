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
import { Sprite } from "@/components/game/bits";
import { DEF_BY_ID } from "@/game/data";

export const Route = createFileRoute("/account")({ head: () => accountHead("Player profile", "Manage your Digi Tactics Tamer name and Digimon avatar."), component: AccountPage });

const profileOptions = (id: string) => queryOptions({ queryKey: ["player-profile", id], queryFn: async () => {
  const { data, error } = await supabase.from("profiles").select("id, display_name, avatar_id").eq("id", id).single();
  if (error) throw error;
  return data;
} });

function AccountPage() {
  const { user, loading } = useAuth();
  return <AuthLayout title="Player profile">{loading ? <p role="status">Loading your account…</p> : user ? <Suspense fallback={<p role="status">Loading your profile…</p>}><Profile key={user.id} id={user.id}/></Suspense> : <div className="space-y-4"><p className="text-sm text-muted-foreground">Sign in to view your Tamer profile.</p><Button asChild><Link to="/auth">Sign in or register</Link></Button></div>}</AuthLayout>;
}

function Profile({ id }: { id: string }) {
  const options = profileOptions(id);
  const { data } = useSuspenseQuery(options);
  const [name, setName] = useState(data.display_name);
  const [avatar, setAvatar] = useState(data.avatar_id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const queries = useQueryClient();
  const navigate = useNavigate();
  async function save(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const { data: saved, error } = await supabase.from("profiles").update({ display_name: name.trim(), avatar_id: avatar }).eq("id", id).select("id, display_name, avatar_id").single();
      if (error) throw error;
      queries.setQueryData(options.queryKey, saved);
      setName(saved.display_name); setAvatar(saved.avatar_id); setNotice("Profile saved.");
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save your profile."); }
    finally { setBusy(false); }
  }
  async function logout() {
    setBusy(true); setError("");
    const { error } = await supabase.auth.signOut();
    if (error) { setError(error.message); setBusy(false); return; }
    await navigate({ to: "/" });
  }
  return <><form onSubmit={save} className="space-y-5"><div className="flex items-center gap-4 border-b border-border pb-4"><Sprite id={avatar} star={2} size={80}/><h2 className="break-words font-display text-xl">{name || "Tamer"}</h2></div><div className="space-y-2"><Label htmlFor="profile-name">Tamer name</Label><Input id="profile-name" value={name} onChange={e => setName(e.target.value)} required maxLength={40} disabled={busy}/></div><fieldset disabled={busy}><legend className="mb-2 text-sm font-semibold">Digimon avatar</legend><div className="grid grid-cols-3 gap-2">{[1,2,3,5,6,15].map(value => <Button key={value} type="button" variant={avatar === value ? "secondary" : "outline"} aria-pressed={avatar === value} aria-label={`Choose ${DEF_BY_ID.get(value)?.names[1]} avatar`} className="h-auto flex-col py-2" onClick={() => setAvatar(value)}><Sprite id={value} star={2} size={52}/><span className="w-full truncate text-[11px]">{DEF_BY_ID.get(value)?.names[1]}</span></Button>)}</div></fieldset>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}{notice && <p role="status" className="text-sm text-accent">{notice}</p>}<Button type="submit" disabled={busy || !name.trim()} className="w-full"><Save/>{busy ? "Saving…" : "Save profile"}</Button></form><Button variant="ghost" className="mt-5 w-full" disabled={busy} onClick={logout}><LogOut/>Sign out</Button></>;
}