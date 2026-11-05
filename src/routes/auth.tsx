import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string | undefined } => ({
    redirect:
      typeof s["redirect"] === "string" &&
      s["redirect"].startsWith("/") &&
      !s["redirect"].startsWith("//") &&
      !s["redirect"].startsWith("/\\") &&
      !/[\r\n\\]/.test(s["redirect"])
        ? s["redirect"]
        : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign in — Online Art Marketplace" },
      {
        name: "description",
        content:
          "Sign in or create an account to upload artwork, save favorites and request commissions.",
      },
    ],
  }),
  component: AuthPage,
});

type AuthMode = "signin" | "signup" | "forgot";
type Translate = (en: string, th: string) => string;

const emailSchema = (tx: Translate) =>
  z.string().trim().email(tx("Enter a valid email", "กรุณากรอกอีเมลให้ถูกต้อง")).max(255);

const credentialsSchema = (tx: Translate, mode: "signin" | "signup") =>
  z.object({
    email: emailSchema(tx),
    password:
      mode === "signup"
        ? z.string().min(6, tx("Password must be at least 6 characters", "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร")).max(72)
        : z.string().min(1, tx("Enter your password", "กรุณากรอกรหัสผ่าน")),
    displayName:
      mode === "signup"
        ? z.string().trim().min(1, tx("Enter a display name", "กรุณากรอกชื่อที่แสดง")).max(100)
        : z.string().optional(),
  });

function AuthPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const { tx } = useI18n();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const changeMode = (next: AuthMode) => {
    if (busy) return;
    setMode(next);
    setError("");
    setNotice("");
    setPassword("");
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");

    if (mode === "forgot") {
      const emailCheck = emailSchema(tx).safeParse(email);
      if (!emailCheck.success) {
        setError(emailCheck.error.issues[0]?.message ?? tx("Enter a valid email", "กรุณากรอกอีเมลให้ถูกต้อง"));
        return;
      }

      setBusy(true);
      try {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(emailCheck.data, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (authError) throw authError;
        setNotice(
          tx(
            "If that email is registered, a reset link is on its way.",
            "หากอีเมลนี้ลงทะเบียนไว้ ลิงก์รีเซ็ตรหัสผ่านจะถูกส่งไปให้",
          ),
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : tx("Could not send reset link. Try again.", "ส่งลิงก์รีเซ็ตไม่สำเร็จ กรุณาลองอีกครั้ง"));
      } finally {
        setBusy(false);
      }
      return;
    }

    const check = credentialsSchema(tx, mode).safeParse({ email, password, displayName });
    if (!check.success) {
      setError(check.error.issues[0]?.message ?? tx("Invalid input", "ข้อมูลไม่ถูกต้อง"));
      return;
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email: check.data.email,
          password: check.data.password,
          options: {
            data: { display_name: check.data.displayName?.trim() ?? "" },
            emailRedirectTo: window.location.origin,
          },
        });
        if (authError) throw authError;
        setPassword("");
        if (data.session) {
          setNotice(tx("Account created and signed in.", "สร้างบัญชีและเข้าสู่ระบบแล้ว"));
          await navigate({ to: redirect ?? "/" });
        } else {
          setNotice(
            tx(
              "If email confirmation is required, check your inbox, then sign in.",
              "หากระบบกำหนดให้ยืนยันอีเมล กรุณาตรวจสอบกล่องจดหมาย แล้วเข้าสู่ระบบ",
            ),
          );
          setMode("signin");
        }
        return;
      }

      const { error: authError } = await supabase.auth.signInWithPassword({
        email: check.data.email,
        password: check.data.password,
      });
      if (authError) throw authError;
      setPassword("");
      await navigate({ to: redirect ?? "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : tx("Something went wrong. Try again.", "เกิดข้อผิดพลาด กรุณาลองอีกครั้ง"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-5 py-14">
      <h1 className="font-display text-4xl">
        {mode === "signin"
          ? tx("Sign in", "เข้าสู่ระบบ")
          : mode === "signup"
            ? tx("Create an account", "สร้างบัญชี")
            : tx("Reset password", "รีเซ็ตรหัสผ่าน")}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {mode === "signup"
          ? tx("One account works as both customer and artist.", "บัญชีเดียวใช้ได้ทั้งในฐานะลูกค้าและศิลปิน")
          : mode === "forgot"
            ? tx("Enter your email to receive a password reset link.", "กรอกอีเมลเพื่อรับลิงก์รีเซ็ตรหัสผ่าน")
            : tx("Customers save favorites and request commissions; artists upload their work.", "ลูกค้าบันทึกรายการโปรดและขอจ้างงานได้ ศิลปินอัปโหลดผลงานได้")}
      </p>

      <form onSubmit={submit} noValidate className="mt-8 space-y-5" aria-busy={busy}>
        {mode === "signup" && (
          <div>
            <label className="label" htmlFor="displayName">{tx("Display name", "ชื่อที่แสดง")}</label>
            <input
              id="displayName"
              name="name"
              autoComplete="name"
              className="field"
              maxLength={100}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              disabled={busy}
              required
            />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">{tx("Email", "อีเมล")}</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            className="field"
            maxLength={255}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={busy}
            required
          />
        </div>
        {mode !== "forgot" && (
          <div>
            <label className="label" htmlFor="password">{tx("Password", "รหัสผ่าน")}</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              className="field"
              maxLength={mode === "signup" ? 72 : undefined}
              minLength={mode === "signup" ? 6 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={busy}
              required
            />
          </div>
        )}
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
        {notice && <p className="rounded-md bg-secondary p-3 text-sm" role="status">{notice}</p>}
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy
            ? tx("Please wait…", "กรุณารอสักครู่…")
            : mode === "signin"
              ? tx("Sign in", "เข้าสู่ระบบ")
              : mode === "signup"
                ? tx("Sign up", "สมัครสมาชิก")
                : tx("Send reset link", "ส่งลิงก์รีเซ็ต")}
        </button>
      </form>

      <div className="mt-6 space-y-2 text-center text-sm">
        {mode === "signin" && (
          <>
            <p><button type="button" className="underline" disabled={busy} onClick={() => changeMode("forgot")}>{tx("Forgot your password?", "ลืมรหัสผ่าน?")}</button></p>
            <p className="text-muted-foreground">
              {tx("No account?", "ยังไม่มีบัญชี?")}{" "}
              <button type="button" className="underline text-foreground" disabled={busy} onClick={() => changeMode("signup")}>{tx("Sign up", "สมัครสมาชิก")}</button>
            </p>
          </>
        )}
        {mode === "signup" && (
          <p className="text-muted-foreground">
            {tx("Already have an account?", "มีบัญชีแล้ว?")}{" "}
            <button type="button" className="underline text-foreground" disabled={busy} onClick={() => changeMode("signin")}>{tx("Sign in", "เข้าสู่ระบบ")}</button>
          </p>
        )}
        {mode === "forgot" && (
          <p><button type="button" className="underline" disabled={busy} onClick={() => changeMode("signin")}>{tx("Back to sign in", "กลับไปเข้าสู่ระบบ")}</button></p>
        )}
      </div>
    </main>
  );
}
