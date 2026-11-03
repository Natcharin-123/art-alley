import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string | undefined } => ({
    redirect: typeof s["redirect"] === "string" && s["redirect"].startsWith("/") ? s["redirect"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign in — Online Art Marketplace" },
      { name: "description", content: "Sign in or create an account to upload artwork, save favorites and request commissions." },
    ],
  }),
  component: AuthPage,
});

const credSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
  displayName: z.string().trim().max(100),
});

function AuthPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (mode === "forgot") {
      const emailCheck = z.string().trim().email("Enter a valid email").safeParse(email);
      if (!emailCheck.success) { setError(emailCheck.error.issues[0]?.message ?? "Enter a valid email"); return; }
      setBusy(true);
      const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setBusy(false);
      if (err) setError(err.message);
      else setNotice("If that email is registered, a reset link is on its way.");
      return;
    }

    const check = credSchema.safeParse({ email, password, displayName });
    if (!check.success) { setError(check.error.issues[0]?.message ?? "Invalid input"); return; }
    setBusy(true);

    if (mode === "signup") {
      const { error: err } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { display_name: displayName.trim() },
          emailRedirectTo: window.location.origin,
        },
      });
      setBusy(false);
      if (err) { setError(err.message); return; }
      setNotice("Account created. Please check your email to confirm your address, then sign in.");
      setMode("signin");
      return;
    }

    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (err) { setError(err.message); return; }
    navigate({ to: redirect ?? "/" });
  };

  return (
    <main className="mx-auto max-w-md px-5 py-14">
      <h1 className="font-display text-4xl">
        {mode === "signin" ? "Sign in" : mode === "signup" ? "Create an account" : "Reset password"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {mode === "signup"
          ? "One account works as both customer and artist."
          : "Customers save favorites and request commissions; artists upload their work."}
      </p>

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        {mode === "signup" && (
          <div>
            <label className="label" htmlFor="displayName">Display name</label>
            <input id="displayName" className="field" maxLength={100} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="field" maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        {mode !== "forgot" && (
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" className="field" maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
        )}
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
        {notice && <p className="text-sm rounded-md bg-secondary p-3" role="status">{notice}</p>}
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Sign up" : "Send reset link"}
        </button>
      </form>

      <div className="mt-6 space-y-2 text-center text-sm">
        {mode === "signin" && (
          <>
            <p><button type="button" className="underline" onClick={() => { setMode("forgot"); setError(""); setNotice(""); }}>Forgot your password?</button></p>
            <p className="text-muted-foreground">No account? <button type="button" className="underline text-foreground" onClick={() => { setMode("signup"); setError(""); setNotice(""); }}>Sign up</button></p>
          </>
        )}
        {mode === "signup" && (
          <p className="text-muted-foreground">Already have an account? <button type="button" className="underline text-foreground" onClick={() => { setMode("signin"); setError(""); setNotice(""); }}>Sign in</button></p>
        )}
        {mode === "forgot" && (
          <p><button type="button" className="underline" onClick={() => { setMode("signin"); setError(""); setNotice(""); }}>Back to sign in</button></p>
        )}
      </div>
    </main>
  );
}
