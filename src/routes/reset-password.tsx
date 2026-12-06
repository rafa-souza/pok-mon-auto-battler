import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { accountHead } from "@/components/auth/auth-meta";
import { useAuth } from "@/components/auth/auth-context";

export const Route = createFileRoute("/reset-password")({ head: () => accountHead("Reset password", "Choose a new password for your Digi Tactics player account."), component: ResetPassword });

function ResetPassword() {
  const { user, loading, recovery } = useAuth();
  const [fromLink, setFromLink] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => { setFromLink(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery"); }, []);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError("");
    if (password !== confirmation) { setError("Passwords do not match."); return; }
    if (!user || !(recovery || fromLink)) { setError("Open the password reset link from your email first."); return; }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPassword(""); setConfirmation(""); setDone(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to update your password."); }
    finally { setBusy(false); }
  }
  return <AuthLayout title="New password">{done ? <div className="space-y-4"><p role="status" className="text-accent">Your password has been updated.</p><Button asChild><Link to="/account">My profile</Link></Button></div> : loading ? <p role="status">Checking your reset link…</p> : !user || !(recovery || fromLink) ? <div className="space-y-4"><p className="text-sm text-muted-foreground">This reset link is missing or has expired. Request a new one to continue.</p><Button asChild variant="secondary"><Link to="/auth">Back to sign in</Link></Button></div> : <form onSubmit={submit} className="space-y-4"><div className="space-y-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" autoComplete="new-password" minLength={6} required value={password} disabled={busy} onChange={e => setPassword(e.target.value)}/></div><div className="space-y-2"><Label htmlFor="confirm-password">Confirm password</Label><Input id="confirm-password" type="password" autoComplete="new-password" minLength={6} required value={confirmation} disabled={busy} onChange={e => setConfirmation(e.target.value)}/></div>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button type="submit" className="w-full" disabled={busy}>{busy ? "Updating…" : "Update password"}</Button></form>}</AuthLayout>;
}