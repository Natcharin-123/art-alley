import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — Online Art Marketplace" },
      { name: "description", content: "Choose a new password for your account." },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const { tx, tagName, locale } = useI18n();
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // Recovery links arrive with type=recovery in the URL hash.
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    if (hash.get("type") === "recovery") {
      setReady(true);
      setChecking(false);
      return;
    }
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setReady(true);
        setChecking(false);
      }
    });
    const timer = setTimeout(() => setChecking(false), 3000);
    return () => {
      sub.subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) { setError(tx("Password must be at least 6 characters", "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร")); return; }
    if (password !== confirm) { setError(tx("Passwords do not match", "รหัสผ่านไม่ตรงกัน")); return; }
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) { setError(err.message); return; }
    navigate({ to: "/" });
  };

  return (
    <main className="mx-auto max-w-md px-5 py-14">
      <h1 className="font-display text-4xl">{tx("Set a new password", "ตั้งรหัสผ่านใหม่")}</h1>
      {checking ? (
        <p className="mt-6 text-muted-foreground">{tx("Checking your reset link…", "กำลังตรวจสอบลิงก์…")}</p>
      ) : !ready ? (
        <div className="mt-6">
          <p className="text-muted-foreground">{tx("This reset link is invalid or has expired. Please request a new one.", "ลิงก์นี้ไม่ถูกต้องหรือหมดอายุแล้ว กรุณาขอลิงก์ใหม่")}</p>
          <Link to="/auth" className="btn-primary mt-6 inline-flex">{tx("Back to sign in", "กลับไปเข้าสู่ระบบ")}</Link>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-8 space-y-5">
          <div>
            <label className="label" htmlFor="pw">{tx("New password", "รหัสผ่านใหม่")}</label>
            <input id="pw" type="password" className="field" maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="pw2">{tx("Confirm new password", "ยืนยันรหัสผ่านใหม่")}</label>
            <input id="pw2" type="password" className="field" maxLength={72} value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          </div>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? tx("Saving…", "กำลังบันทึก…") : tx("Save new password", "บันทึกรหัสผ่านใหม่")}</button>
        </form>
      )}
    </main>
  );
}
