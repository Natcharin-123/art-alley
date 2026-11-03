import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { QuotePanel } from "@/components/quote-panel";
import { RequestThread } from "@/components/request-thread";
import { InquiryList } from "@/components/inquiries";
import { useSession } from "@/lib/auth";
import { fetchMyRequests, formatTHB } from "@/lib/marketplace";
import { useI18n } from "@/lib/i18n";
import { ReviewForm } from "@/components/reviews";

export const Route = createFileRoute("/_authenticated/requests")({
  head: () => ({
    meta: [
      { title: "My Commission Requests — Online Art Marketplace" },
      { name: "description", content: "Track the status of your commission requests." },
    ],
  }),
  component: RequestsPage,
});

const STATUS_TEXT: Record<string, [string, string]> = {
  pending: ["Pending", "รอดำเนินการ"],
  accepted: ["Accepted", "รับงานแล้ว"],
  declined: ["Declined", "ปฏิเสธ"],
  cancelled: ["Cancelled", "ยกเลิก"],
  delivered: ["Delivered — awaiting confirmation", "ส่งมอบแล้ว — รอยืนยัน"],
  completed: ["Completed", "เสร็จสมบูรณ์"],
  draft: ["Draft", "ฉบับร่าง"],
  published: ["Published", "เผยแพร่"],
  unpublished: ["Unpublished", "ไม่เผยแพร่"],
  new: ["New", "ใหม่"],
  replied: ["Replied", "ตอบแล้ว"],
  closed: ["Closed", "ปิดแล้ว"],
};


function RequestsPage() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const { tx, tagName, locale, fmtDate } = useI18n();
  const userId = user?.id ?? "";

  const requestsQ = useQuery({ queryKey: ["my-requests", userId], queryFn: () => fetchMyRequests(userId), enabled: !!user });

  const cancel = async (id: string) => {
    const { error } = await supabase
      .from("commission_requests")
      .update({ status: "cancelled", updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) { toast.error(tx("Could not cancel the request", "ยกเลิกคำขอไม่สำเร็จ")); return; }
    toast.success(tx("Request cancelled", "ยกเลิกคำขอแล้ว"));
    queryClient.invalidateQueries({ queryKey: ["my-requests", userId] });
  };

  const confirmReceived = async (id: string) => {
    if (!window.confirm(tx("Confirm you received the finished commission? This cannot be undone.", "ยืนยันว่าได้รับงานวาดตามสั่งที่เสร็จแล้ว? ไม่สามารถย้อนกลับได้"))) return;
    const { error } = await supabase.from("commission_requests").update({ status: "completed", updated_at: new Date().toISOString() }).eq("id", id);
    if (error) { toast.error(tx("Could not update the request", "อัปเดตคำขอไม่สำเร็จ")); return; }
    toast.success(tx("Marked as completed", "ยืนยันเสร็จสมบูรณ์แล้ว"));
    queryClient.invalidateQueries({ queryKey: ["my-requests", userId] });
  };

  if (!user) return <main className="mx-auto max-w-3xl px-5 py-16 text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</main>;

  const requests = requestsQ.data ?? [];
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="font-display text-4xl">{tx("My requests", "คำขอของฉัน")}</h1>
      {requestsQ.isLoading ? (
        <p className="mt-6 text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</p>
      ) : requests.length === 0 ? (
        <p className="mt-6 text-muted-foreground">
          {tx("You have not sent any commission requests yet. Use Find Your Artist to get started.", "คุณยังไม่ได้ส่งคำขอจ้างงาน เริ่มต้นได้ที่ ค้นหาศิลปินของคุณ")}
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {requests.map((r) => (
            <li key={r.id} className="rounded-lg border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">
                  {tx("To", "ถึง")} <Link to="/artists/$id" params={{ id: r.artistId }} className="underline">{r.artistName}</Link>
                </p>
                <span className="flex gap-1.5">{r.isTest && <span className="tag">{tx("Test record", "ข้อมูลทดสอบ")}</span>}<span className={r.status === "pending" ? "tag" : "tag tag-active"}>{tx(...(STATUS_TEXT[r.status] ?? [r.status, r.status]))}</span></span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm">{r.description}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {tx("Budget", "งบประมาณ")} {formatTHB(r.budget)}{r.deadline && ` · ${tx("deadline", "กำหนดส่ง")} ${fmtDate(r.deadline)}`} · {tx("sent", "ส่งเมื่อ")} {fmtDate(r.createdAt)}
              </p>
              {r.tags.length > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">{tx("Tags", "แท็ก")}: {r.tags.map((t) => tagName(t)).join(", ")}</p>
              )}
                <QuotePanel request={r} role="customer" onChanged={() => queryClient.invalidateQueries({ queryKey: ["my-requests", userId] })} />
                <RequestThread request={r} userId={userId} />
              {r.status === "delivered" && (
                <button type="button" onClick={() => confirmReceived(r.id)} className="btn-primary mt-4 !px-4 !py-1.5">{tx("Confirm I received the work", "ยืนยันว่าได้รับงานแล้ว")}</button>
              )}
              {r.status === "completed" && <ReviewForm requestId={r.id} artistId={r.artistId} customerId={userId} />}
              {r.status === "pending" && (
                <button type="button" onClick={() => cancel(r.id)} className="btn-ghost mt-4 !px-4 !py-1.5">{tx("Cancel request", "ยกเลิกคำขอ")}</button>
              )}
            </li>
          ))}
        </ul>
      )}
      <InquiryList role="customer" userId={userId} />
    </main>
  );
}
