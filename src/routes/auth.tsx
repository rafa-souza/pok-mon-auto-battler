import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LoaderCircle, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { accountHead } from "@/components/auth/auth-meta";
import { useAuth } from "@/components/auth/auth-context";

export const Route = createFileRoute("/auth")({
  head: () => accountHead("Sign in or register", "Create your Digi Tactics player account or sign in to your Tamer profile."),
  component: AuthPage,
});

export function AuthPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const switchMode = (next: typeof mode) => { setMode(next); setError(""); setNotice(""); setPassword(""); };
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setNotice("If an account matches that email, a password reset link is on its way. Check your inbox and spam folder.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin, data: { display_name: name.trim() } } });
        if (error) throw error;
        setPassword("");
        if (data.session) await navigate({ to: "/account" });
        else setNotice("Check your email to confirm your account before signing in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        await navigate({ to: "/account" });
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to sign in. Please try again."); }
    finally { setBusy(false); }
  }
  return <AuthLayout title={mode === "forgot" ? "Reset your password" : "Tamer account"}>
    {user ? <div className="space-y-4"><p className="text-sm text-muted-foreground">You’re signed in.</p><Button asChild className="w-full"><Link to="/account">My profile</Link></Button></div> : <>
      {mode !== "forgot" && <Tabs value={mode} onValueChange={v => switchMode(v === "signup" ? "signup" : "signin")} className="mb-5"><TabsList className="grid w-full grid-cols-2"><TabsTrigger value="signin" disabled={busy}>Sign in</TabsTrigger><TabsTrigger value="signup" disabled={busy}>Register</TabsTrigger></TabsList></Tabs>}
      <form onSubmit={submit} className="space-y-4">
        {mode === "signup" && <div className="space-y-2"><Label htmlFor="tamer-name">Tamer name</Label><Input id="tamer-name" value={name} onChange={e => setName(e.target.value)} required maxLength={40} autoComplete="nickname" disabled={busy}/></div>}
        <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required disabled={busy}/></div>
        {mode !== "forgot" && <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={mode === "signup" ? 6 : undefined} required disabled={busy}/></div>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {notice && <p role="status" className="border-l-2 border-accent pl-3 text-sm text-accent">{notice}</p>}
        <Button type="submit" className="w-full" disabled={busy || loading}>{busy ? <LoaderCircle className="animate-spin"/> : <Mail/>}{mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in"}</Button>
      </form>
      <Button variant="link" className="mt-2 self-start px-0" disabled={busy} onClick={() => switchMode(mode === "forgot" ? "signin" : "forgot")}>{mode === "forgot" ? "Back to sign in" : "Forgot password?"}</Button>
    </>}
  </AuthLayout>;
}
