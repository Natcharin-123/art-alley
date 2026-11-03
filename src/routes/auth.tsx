import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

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

const makeCredSchema = (tx: (en: string, th: string) => string) => z.object({
  email: z.string().trim().email(tx("Enter a valid email", "กรุณากรอกอีเมลให้ถูกต้อง")).max(255),
  password: z.string().min(6, tx("Password must be at least 6 characters", "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร")).max(72),
  displayName: z.string().trim().max(100),
});

function AuthPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const { tx, tagName, locale } = useI18n();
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
      const emailCheck = z.string().trim().email(tx("Enter a valid email", "กรุณากรอกอีเมลให้ถูกต้อง")).safeParse(email);
      if (!emailCheck.success) { setError(emailCheck.error.issues[0]?.message ?? tx("Enter a valid email", "กรุณากรอกอีเมลให้ถูกต้อง")); return; }
      setBusy(true);
      const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setBusy(false);
      if (err) setError(err.message);
      else setNotice(tx("If that email is registered, a reset link is on its way.", "หากอีเมลนี้ลงทะเบียนไว้ ลิงก์รีเซ็ตรหัสผ่านจะถูกส่งไปให้"));
      return;
    }

    const check = makeCredSchema(tx).safeParse({ email, password, displayName });
    if (!check.success) { setError(check.error.issues[0]?.message ?? tx("Invalid input", "ข้อมูลไม่ถูกต้อง")); return; }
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
      setNotice(tx("Account created. Please check your email to confirm your address, then sign in.", "สร้างบัญชีแล้ว กรุณายืนยันอีเมลของคุณ แล้วเข้าสู่ระบบ"));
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
        {mode === "signin" ? tx("Sign in", "เข้าสู่ระบบ") : mode === "signup" ? tx("Create an account", "สร้างบัญชี") : tx("Reset password", "รีเซ็ตรหัสผ่าน")}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {mode === "signup"
          ? tx("One account works as both customer and artist.", "บัญชีเดียวใช้ได้ทั้งในฐานะลูกค้าและศิลปิน")
          : tx("Customers save favorites and request commissions; artists upload their work.", "ลูกค้าบันทึกรายการโปรดและขอจ้างงานได้ ศิลปินอัปโหลดผลงานได้")}
      </p>

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        {mode === "signup" && (
          <div>
            <label className="label" htmlFor="displayName">{tx("Display name", "ชื่อที่แสดง")}</label>
            <input id="displayName" className="field" maxLength={100} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">{tx("Email", "อีเมล")}</label>
          <input id="email" type="email" className="field" maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        {mode !== "forgot" && (
          <div>
            <label className="label" htmlFor="password">{tx("Password", "รหัสผ่าน")}</label>
            <input id="password" type="password" className="field" maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
        )}
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
        {notice && <p className="text-sm rounded-md bg-secondary p-3" role="status">{notice}</p>}
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? tx("Please wait…", "กรุณารอสักครู่…") : mode === "signin" ? tx("Sign in", "เข้าสู่ระบบ") : mode === "signup" ? tx("Sign up", "สมัครสมาชิก") : tx("Send reset link", "ส่งลิงก์รีเซ็ต")}
        </button>
      </form>

      <div className="mt-6 space-y-2 text-center text-sm">
        {mode === "signin" && (
          <>
            <p><button type="button" className="underline" onClick={() => { setMode("forgot"); setError(""); setNotice(""); }}>{tx("Forgot your password?", "ลืมรหัสผ่าน?")}</button></p>
            <p className="text-muted-foreground">{tx("No account?", "ยังไม่มีบัญชี?")} <button type="button" className="underline text-foreground" onClick={() => { setMode("signup"); setError(""); setNotice(""); }}>{tx("Sign up", "สมัครสมาชิก")}</button></p>
          </>
        )}
        {mode === "signup" && (
          <p className="text-muted-foreground">{tx("Already have an account?", "มีบัญชีแล้ว?")} <button type="button" className="underline text-foreground" onClick={() => { setMode("signin"); setError(""); setNotice(""); }}>{tx("Sign in", "เข้าสู่ระบบ")}</button></p>
        )}
        {mode === "forgot" && (
          <p><button type="button" className="underline" onClick={() => { setMode("signin"); setError(""); setNotice(""); }}>{tx("Back to sign in", "กลับไปเข้าสู่ระบบ")}</button></p>
        )}
      </div>
    </main>
  );
}
