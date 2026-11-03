import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { formatTHB, type CommissionRequest } from "@/lib/marketplace";
import { useI18n } from "@/lib/i18n";

/** Structured quote: artist proposes price + deadline, customer agrees. Rules are enforced by the database. */
export function QuotePanel({ request: r, role, onChanged }: { request: CommissionRequest; role: "artist" | "customer"; onChanged: () => void }) {
  const { tx, fmtDate } = useI18n();
  const [editing, setEditing] = useState(false);
  const [price, setPrice] = useState(r.quotePrice ? String(r.quotePrice) : String(r.budget));
  const [deadline, setDeadline] = useState(r.quoteDeadline ?? "");
  const [busy, setBusy] = useState(false);
  const pending = r.status === "pending";

  // Historical requests accepted before quotes existed: show nothing extra.
  if (r.quoteStatus === "none" && !pending) return null;

  const propose = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = Number(price);
    if (!Number.isFinite(p) || p <= 0) { toast.error(tx("Enter a valid price", "กรุณาใส่ราคาที่ถูกต้อง")); return; }
    setBusy(true);
    const { error } = await supabase.from("commission_requests")
      .update({ quote_price: p, quote_deadline: deadline || null, quote_status: "proposed" })
      .eq("id", r.id);
    setBusy(false);
    if (error) { toast.error(tx("Could not send the quote", "ส่งใบเสนอราคาไม่สำเร็จ")); return; }
    toast.success(tx("Quote sent to the customer", "ส่งใบเสนอราคาให้ลูกค้าแล้ว"));
    setEditing(false);
    onChanged();
  };

  const agree = async () => {
    if (!window.confirm(tx("Agree to this final price and deadline?", "ตกลงราคาและกำหนดส่งนี้ใช่ไหม?"))) return;
    setBusy(true);
    const { error } = await supabase.from("commission_requests").update({ quote_status: "agreed" }).eq("id", r.id);
    setBusy(false);
    if (error) { toast.error(tx("Could not agree to the quote", "ตกลงใบเสนอราคาไม่สำเร็จ")); return; }
    toast.success(tx("You agreed to the quote", "คุณตกลงใบเสนอราคาแล้ว"));
    onChanged();
  };

  const statusText = r.quoteStatus === "agreed"
    ? tx("Agreed by customer", "ลูกค้าตกลงแล้ว")
    : r.quoteStatus === "proposed"
      ? tx("Waiting for customer agreement", "รอลูกค้าตกลง")
      : tx("No quote yet", "ยังไม่มีใบเสนอราคา");

  return (
    <div className="mt-4 rounded-md border border-border bg-secondary/40 p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">{tx("Final quote", "ใบเสนอราคา")}</p>
        <span className={r.quoteStatus === "agreed" ? "tag tag-active" : "tag"}>{statusText}</span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        {tx("Customer's original budget", "งบประมาณเดิมของลูกค้า")}: {formatTHB(r.budget)}
      </p>
      {r.quotePrice != null && (
        <p className="mt-2">
          {r.quoteStatus === "agreed" ? tx("Agreed price", "ราคาที่ตกลง") : tx("Proposed price", "ราคาที่เสนอ")}: <strong>{formatTHB(r.quotePrice)}</strong>
          {" · "}{tx("Deadline", "กำหนดส่ง")}: <strong>{r.quoteDeadline ? fmtDate(r.quoteDeadline) : tx("not set", "ไม่ระบุ")}</strong>
        </p>
      )}
      {pending && role === "artist" && r.quoteStatus === "none" && !editing && (
        <p className="mt-2 text-xs text-muted-foreground">{tx("Discuss below, then send a quote. You can accept only after the customer agrees.", "พูดคุยด้านล่าง แล้วส่งใบเสนอราคา คุณจะรับงานได้หลังลูกค้าตกลงเท่านั้น")}</p>
      )}
      {pending && role === "artist" && r.quoteStatus === "agreed" && !editing && (
        <p className="mt-2 text-xs text-muted-foreground">{tx("Changing the quote will require the customer to agree again.", "หากแก้ไขใบเสนอราคา ลูกค้าต้องตกลงใหม่อีกครั้ง")}</p>
      )}
      {pending && role === "customer" && r.quoteStatus === "none" && (
        <p className="mt-2 text-xs text-muted-foreground">{tx("The artist will send a final price and deadline after discussing with you.", "ศิลปินจะส่งราคาและกำหนดส่งสุดท้ายหลังพูดคุยกับคุณ")}</p>
      )}
      {pending && role === "artist" && (editing ? (
        <form onSubmit={propose} className="mt-3 flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs">{tx("Final price (THB)", "ราคาสุดท้าย (บาท)")}
            <input type="number" min={1} step="1" required value={price} onChange={(e) => setPrice(e.target.value)} className="w-32 rounded-md border border-input bg-background px-2 py-1.5 text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-xs">{tx("Deadline", "กำหนดส่ง")}
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="rounded-md border border-input bg-background px-2 py-1.5 text-sm" />
          </label>
          <button type="submit" disabled={busy} className="btn-primary !px-4 !py-1.5">{tx("Send quote", "ส่งใบเสนอราคา")}</button>
          <button type="button" onClick={() => setEditing(false)} className="btn-ghost !px-4 !py-1.5">{tx("Cancel", "ยกเลิก")}</button>
        </form>
      ) : (
        <button type="button" onClick={() => setEditing(true)} className="btn-ghost mt-3 !px-4 !py-1.5">
          {r.quoteStatus === "none" ? tx("Propose a quote", "เสนอราคา") : tx("Revise quote", "แก้ไขใบเสนอราคา")}
        </button>
      ))}
      {pending && role === "customer" && r.quoteStatus === "proposed" && (
        <button type="button" disabled={busy} onClick={agree} className="btn-primary mt-3 !px-4 !py-1.5">{tx("Agree to quote", "ตกลงตามใบเสนอราคา")}</button>
      )}
    </div>
  );
}
