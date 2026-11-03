import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchInquiries, type PurchaseInquiry } from "@/lib/marketplace";
import { useI18n } from "@/lib/i18n";

const STATUS: Record<PurchaseInquiry["status"], [string, string]> = {
  new: ["New", "ใหม่"],
  replied: ["Replied", "ตอบแล้ว"],
  closed: ["Closed", "ปิดแล้ว"],
};

/** Purchase inquiries — never a sale or payment. Artists see incoming, customers see sent. */
export function InquiryList({ role, userId }: { role: "artist" | "customer"; userId: string }) {
  const { tx, locale, fmtDateTime } = useI18n();
  const qc = useQueryClient();
  const key = ["inquiries", role, userId];
  const q = useQuery({ queryKey: key, queryFn: () => fetchInquiries(role === "artist" ? "artist_id" : "customer_id", userId), enabled: !!userId });

  const setStatus = async (id: string, status: PurchaseInquiry["status"]) => {
    const { error } = await supabase.from("purchase_inquiries").update({ status }).eq("id", id);
    if (error) { toast.error(tx("Could not update inquiry", "อัปเดตคำถามไม่สำเร็จ")); return; }
    qc.invalidateQueries({ queryKey: key });
  };

  const list = q.data ?? [];
  return (
    <section className="mt-14">
      <h2 className="font-display text-3xl">
        {role === "artist" ? tx("Purchase inquiries received", "คำถามการซื้อที่ได้รับ") : tx("My purchase inquiries", "คำถามการซื้อของฉัน")}
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">{tx("Inquiries are not sales — no payment is processed on this demo site.", "คำถามการซื้อไม่ใช่การขาย — เว็บไซต์สาธิตนี้ไม่มีการชำระเงิน")}</p>
      {q.isLoading ? (
        <p className="mt-4 text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</p>
      ) : list.length === 0 ? (
        <p className="mt-4 text-muted-foreground">{tx("No inquiries yet.", "ยังไม่มีคำถาม")}</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {list.map((i) => (
            <li key={i.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="min-w-0 font-medium">
                  <Link to="/artworks/$id" params={{ id: i.artworkId }} className="link-underline">{i.artworkTitle || tx("Artwork", "ผลงาน")}</Link>
                  <span className="text-muted-foreground"> · {role === "artist" ? i.customerName : i.artistName}</span>
                </p>
                <span className={i.status === "new" ? "tag tag-active" : "tag"}>{tx(...STATUS[i.status])}</span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm">{i.message}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {i.contact && <>{tx("Contact", "ช่องทางติดต่อ")}: {i.contact} · </>}
                {fmtDateTime(i.createdAt)}
              </p>
              {role === "artist" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {i.status !== "replied" && <button type="button" className="btn-ghost !px-4 !py-1.5" onClick={() => setStatus(i.id, "replied")}>{tx("Mark as replied", "ทำเครื่องหมายว่าตอบแล้ว")}</button>}
                  {i.status !== "closed" && <button type="button" className="btn-ghost !px-4 !py-1.5" onClick={() => setStatus(i.id, "closed")}>{tx("Close", "ปิด")}</button>}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Form on an artwork page to send a purchase inquiry. */
export function InquiryForm({ artworkId, artistId, customerId, onDone }: { artworkId: string; artistId: string; customerId: string; onDone: () => void }) {
  const { tx, fmtDateTime } = useI18n();
  const qc = useQueryClient();
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const m = message.trim();
    if (m.length < 10) { setError(tx("Please write at least 10 characters.", "กรุณาเขียนอย่างน้อย 10 ตัวอักษร")); return; }
    setError("");
    setBusy(true);
    const { error: err } = await supabase.from("purchase_inquiries").insert({
      artwork_id: artworkId, artist_id: artistId, customer_id: customerId, message: m.slice(0, 2000), contact: contact.trim().slice(0, 200),
    });
    setBusy(false);
    if (err) { toast.error(tx("Could not send inquiry", "ส่งคำถามไม่สำเร็จ")); return; }
    toast.success(tx("Inquiry sent to the artist. This is not a purchase.", "ส่งคำถามถึงศิลปินแล้ว (ยังไม่ใช่การซื้อ)"));
    qc.invalidateQueries({ queryKey: ["inquiries"] });
    onDone();
  };

  return (
    <form onSubmit={submit} noValidate className="mt-4 space-y-4 rounded-2xl border border-border bg-card p-5">
      <div>
        <label className="label" htmlFor="inq-msg">{tx("Message to the artist *", "ข้อความถึงศิลปิน *")}</label>
        <textarea id="inq-msg" rows={4} className="field" maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)}
          placeholder={tx("Ask about size, framing, delivery or price…", "สอบถามขนาด กรอบ การจัดส่ง หรือราคา…")} />
        {error && <p className="mt-1 text-xs text-destructive" role="alert">{error}</p>}
      </div>
      <div>
        <label className="label" htmlFor="inq-contact">{tx("How should the artist contact you? (optional)", "ช่องทางให้ศิลปินติดต่อกลับ (ไม่บังคับ)")}</label>
        <input id="inq-contact" className="field" maxLength={200} value={contact} onChange={(e) => setContact(e.target.value)} placeholder={tx("Email, LINE ID or phone", "อีเมล ไลน์ไอดี หรือเบอร์โทร")} />
      </div>
      <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? tx("Sending…", "กำลังส่ง…") : tx("Send inquiry", "สอบถามเกี่ยวกับผลงาน")}</button>
      <p className="text-center text-xs text-muted-foreground">{tx("No payment is taken. The artist will reply with details.", "ไม่มีการชำระเงิน ศิลปินจะติดต่อกลับพร้อมรายละเอียด")}</p>
    </form>
  );
}
