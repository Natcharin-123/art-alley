import { useState } from "react";
import { Star } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

export type Review = { id: string; requestId: string; customerId: string; customerName: string; rating: number; body: string; createdAt: string; updatedAt: string };

export function averageRating(reviews: { rating: number }[]): number | null {
  if (reviews.length === 0) return null;
  return Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10;
}

async function fetchArtistReviews(artistId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from("reviews")
    .select("id,request_id,customer_id,rating,body,created_at,updated_at,profiles!reviews_customer_id_fkey(display_name)")
    .eq("artist_id", artistId)
    .eq("is_test", false) // test reviews never count as public feedback
    .order("created_at", { ascending: false });
  if (error) throw error;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((r: any) => ({
    id: r.id, requestId: r.request_id, customerId: r.customer_id, customerName: r.profiles?.display_name || "Customer",
    rating: r.rating, body: r.body, createdAt: r.created_at, updatedAt: r.updated_at,
  }));
}

export function Stars({ value, size = "h-4 w-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`${size} ${n <= Math.round(value) ? "fill-primary text-primary" : "text-subtle"}`} aria-hidden />)}
    </span>
  );
}

export function useArtistReviews(artistId: string) {
  return useQuery({ queryKey: ["reviews", artistId], queryFn: () => fetchArtistReviews(artistId) });
}

export function ArtistReviews({ artistId }: { artistId: string }) {
  const { tx, locale, fmtDate } = useI18n();
  const q = useArtistReviews(artistId);
  const reviews = q.data ?? [];
  const avg = averageRating(reviews);
  return (
    <section className="mx-auto max-w-7xl border-t border-border px-5 py-16 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="section-title">{tx("Commission reviews", "รีวิวงานวาดตามสั่ง")}</h2>
        {avg !== null && (
          <p className="flex items-center gap-3"><span className="font-display text-4xl">{avg.toFixed(1)}</span><Stars value={avg} /><span className="text-sm text-muted-foreground">{tx(`${reviews.length} review(s)`, `${reviews.length} รีวิว`)}</span></p>
        )}
      </div>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        {tx("Written only by customers who confirmed receipt of a completed commission. These are not purchase reviews — the platform does not process payments.",
          "เขียนโดยลูกค้าที่ยืนยันการรับงานวาดตามสั่งที่เสร็จสมบูรณ์แล้วเท่านั้น ไม่ใช่รีวิวการซื้อ เพราะแพลตฟอร์มไม่ได้รับชำระเงิน")}
      </p>
      {q.isLoading ? null : reviews.length === 0 ? (
        <p className="mt-6 text-muted-foreground">{tx("No reviews yet.", "ยังไม่มีรีวิว")}</p>
      ) : (
        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {reviews.map((r) => (
            <li key={r.id} className="rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center justify-between gap-3"><Stars value={r.rating} /><span className="tag">{tx("Completed commission", "งานวาดตามสั่งที่เสร็จแล้ว")}</span></div>
              {r.body && <p className="mt-4 whitespace-pre-line font-display text-xl leading-snug">“{r.body}”</p>}
              <p className="mt-4 text-xs text-muted-foreground">{r.customerName} · {fmtDate(r.createdAt)}{r.updatedAt !== r.createdAt && ` · ${tx("edited", "แก้ไขแล้ว")}`}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Customer-side form; shown only for completed requests. The database re-checks eligibility. */
export function ReviewForm({ requestId, artistId, customerId }: { requestId: string; artistId: string; customerId: string }) {
  const { tx } = useI18n();
  const qc = useQueryClient();
  const mineQ = useQuery({
    queryKey: ["my-review", requestId],
    queryFn: async () => {
      const { data } = await supabase.from("reviews").select("id,rating,body,is_test").eq("request_id", requestId).maybeSingle();
      return data;
    },
  });
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const existing = mineQ.data;
  if (mineQ.isLoading) return null;

  const start = () => { setRating(existing?.rating ?? 0); setBody(existing?.body ?? ""); setEditing(true); };
  const save = async () => {
    if (rating < 1 || rating > 5) { toast.error(tx("Choose 1–5 stars", "เลือก 1–5 ดาว")); return; }
    setBusy(true);
    const text = body.trim().slice(0, 2000);
    const { error } = existing
      ? await supabase.from("reviews").update({ rating, body: text, updated_at: new Date().toISOString() }).eq("id", existing.id)
      : await supabase.from("reviews").insert({ request_id: requestId, artist_id: artistId, customer_id: customerId, rating, body: text });
    setBusy(false);
    if (error) { toast.error(tx("Could not save the review", "บันทึกรีวิวไม่สำเร็จ")); return; }
    toast.success(tx("Review saved", "บันทึกรีวิวแล้ว"));
    setEditing(false);
    qc.invalidateQueries({ queryKey: ["my-review", requestId] });
    qc.invalidateQueries({ queryKey: ["reviews", artistId] });
  };

  if (!editing) {
    return (
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg bg-secondary/60 p-4">
        {existing ? (<><Stars value={existing.rating} /><span className="text-sm">{existing.body || tx("(no written review)", "(ไม่มีข้อความ)")}</span>{existing.is_test && <span className="tag">{tx("Test review · not shown publicly", "รีวิวทดสอบ · ไม่แสดงต่อสาธารณะ")}</span>}
          <button type="button" className="btn-ghost !px-4 !py-1.5" onClick={start}>{tx("Edit review", "แก้ไขรีวิว")}</button></>)
          : <button type="button" className="btn-primary !px-4 !py-1.5" onClick={start}>{tx("Review this commission", "รีวิวงานวาดตามสั่งนี้")}</button>}
      </div>
    );
  }
  return (
    <div className="mt-4 rounded-lg bg-secondary/60 p-4">
      <p className="label">{tx("Your rating", "คะแนนของคุณ")}</p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n}`} aria-pressed={rating === n}>
            <Star className={`h-7 w-7 ${n <= rating ? "fill-primary text-primary" : "text-subtle"}`} />
          </button>
        ))}
      </div>
      <label className="label mt-4" htmlFor={`rv-${requestId}`}>{tx("Written review (optional)", "ข้อความรีวิว (ไม่บังคับ)")}</label>
      <textarea id={`rv-${requestId}`} className="field min-h-24" maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} />
      <div className="mt-3 flex gap-2">
        <button type="button" disabled={busy} className="btn-primary !px-4 !py-1.5" onClick={save}>{tx("Save review", "บันทึกรีวิว")}</button>
        <button type="button" className="btn-ghost !px-4 !py-1.5" onClick={() => setEditing(false)}>{tx("Cancel", "ยกเลิก")}</button>
      </div>
    </div>
  );
}
