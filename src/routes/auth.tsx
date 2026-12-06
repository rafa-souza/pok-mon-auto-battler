import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { LoaderCircle, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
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

function GoogleMark() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>;
}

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
  async function social(provider: "google" | "lovable") {
    setBusy(true); setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
      if (result.error) throw result.error;
      if (!result.redirected) await navigate({ to: "/account" });
    } catch (err) { setError(err instanceof Error ? err.message : "Sign-in was not completed. Please try again."); }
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
      {mode !== "forgot" && <div className="mt-5 space-y-2 border-t border-border pt-5"><Button variant="outline" className="google-sign-in w-full" disabled={busy || loading} onClick={() => social("google")}><GoogleMark/>Continue with Google</Button><Button variant="outline" className="w-full" disabled={busy || loading} onClick={() => social("lovable")}><LovableMark className="h-[18px] w-[18px]"/>Continue with Lovable</Button></div>}
    </>}
  </AuthLayout>;
}