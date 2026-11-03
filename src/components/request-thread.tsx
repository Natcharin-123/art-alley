import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchRequestMessages, referenceImageUrl, type CommissionRequest } from "@/lib/marketplace";
import { useI18n } from "@/lib/i18n";

const DELIVERY: Record<string, [string, string]> = {
  digital_file: ["Digital file", "ไฟล์ดิจิทัล"],
  physical_shipping: ["Physical shipping", "จัดส่งชิ้นงานจริง"],
  pickup: ["Pickup in person", "รับด้วยตนเอง"],
};

/** Extra request details + discussion thread shared by customer and artist. */
export function RequestThread({ request, userId }: { request: CommissionRequest; userId: string }) {
  const { tx, locale } = useI18n();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const key = ["request-messages", request.id];
  const msgsQ = useQuery({ queryKey: key, queryFn: () => fetchRequestMessages(request.id), enabled: open });
  const refPath = request.referenceImagePath;
  // Private: storage only issues a 5-minute link to the customer or the receiving artist.
  const refQ = useQuery({ queryKey: ["reference-url", refPath], queryFn: () => referenceImageUrl(refPath!), enabled: !!refPath, staleTime: 4 * 60 * 1000 });
  const canPost = request.status === "pending" || request.status === "accepted";

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text) return;
    if (text.length > 2000) { toast.error(tx("Max 2000 characters", "ไม่เกิน 2000 ตัวอักษร")); return; }
    setBusy(true);
    const { error } = await supabase.from("request_messages").insert({ request_id: request.id, sender_id: userId, body: text });
    setBusy(false);
    if (error) { toast.error(tx("Could not send message", "ส่งข้อความไม่สำเร็จ")); return; }
    setBody("");
    qc.invalidateQueries({ queryKey: key });
  };

  return (
    <div className="mt-3 space-y-2 text-sm">
      <p className="text-muted-foreground">
        {request.artType && <>{tx("Type", "ประเภท")}: {request.artType === "digital" ? tx("Digital", "ดิจิทัล") : tx("Traditional", "แบบดั้งเดิม")} · </>}
        {request.deliveryMethod && <>{tx("Delivery", "การส่งมอบ")}: {tx(...DELIVERY[request.deliveryMethod]!)}</>}
      </p>
      {refPath && (
        refQ.data ? (
          <a href={refQ.data} target="_blank" rel="noreferrer" className="inline-block">
            <img src={refQ.data} alt={tx("Reference image", "ภาพอ้างอิง")} className="h-24 w-24 rounded-md object-cover border border-border" />
          </a>
        ) : refQ.isFetched ? <p className="text-xs text-muted-foreground">{tx("Reference image unavailable", "ไม่สามารถแสดงภาพอ้างอิง")}</p> : null
      )}
      <div>
        <button type="button" className="text-primary underline" onClick={() => setOpen((o) => !o)}>
          {open ? tx("Hide discussion", "ซ่อนการสนทนา") : tx("Discuss details", "คุยรายละเอียด")}
        </button>
      </div>
      {open && (
        <div className="rounded-xl border border-border bg-background p-3 space-y-3">
          {msgsQ.isLoading ? <p className="text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</p> : (msgsQ.data ?? []).length === 0 ? (
            <p className="text-muted-foreground">{tx("No messages yet. Agree on size, deadline and final price here before the artist accepts.", "ยังไม่มีข้อความ ตกลงขนาด กำหนดส่ง และราคาสุดท้ายที่นี่ก่อนศิลปินรับงาน")}</p>
          ) : (
            <ul className="space-y-2">
              {msgsQ.data!.map((m) => (
                <li key={m.id} className={m.senderId === userId ? "text-right" : ""}>
                  <span className={`inline-block max-w-[85%] rounded-2xl px-3 py-2 text-left ${m.senderId === userId ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                    <span className="block text-xs opacity-75">{m.senderName} · {new Date(m.createdAt).toLocaleString(locale)}</span>
                    <span className="whitespace-pre-line break-words">{m.body}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {canPost ? (
            <form onSubmit={send} className="flex gap-2">
              <label htmlFor={`msg-${request.id}`} className="sr-only">{tx("Message", "ข้อความ")}</label>
              <input id={`msg-${request.id}`} className="field min-w-0" value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} placeholder={tx("Write a message…", "พิมพ์ข้อความ…")} />
              <button type="submit" className="btn-primary shrink-0 !px-4" disabled={busy || !body.trim()}>{tx("Send", "ส่ง")}</button>
            </form>
          ) : <p className="text-xs text-muted-foreground">{tx("This request is closed.", "คำขอนี้ปิดแล้ว")}</p>}
        </div>
      )}
    </div>
  );
}
