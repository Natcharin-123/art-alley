
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  MessageCircle,
  Palette,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { QuotePanel } from "@/components/quote-panel";
import { RequestThread } from "@/components/request-thread";
import { InquiryList } from "@/components/inquiries";
import { useSession } from "@/lib/auth";
import {
  fetchMyRequests,
  formatTHB,
} from "@/lib/marketplace";
import { useI18n } from "@/lib/i18n";
import { ReviewForm } from "@/components/reviews";

export const Route = createFileRoute("/_authenticated/requests")({
  head: () => ({
    meta: [
      { title: "My Commission Requests — Online Art Marketplace" },
      {
        name: "description",
        content: "Track the status of your commission requests.",
      },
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

const DELIVERY_TEXT: Record<string, [string, string]> = {
  digital_file: ["Digital file", "ไฟล์ดิจิทัล"],
  physical_shipping: ["Physical shipping", "จัดส่งชิ้นงานจริง"],
  pickup: ["Pickup in person", "รับด้วยตนเอง"],
};

const STEPS = [
  { key: "pending", en: "Requested", th: "ส่งคำขอ" },
  { key: "accepted", en: "Accepted", th: "รับงาน" },
  { key: "delivered", en: "Delivered", th: "ส่งมอบ" },
  { key: "completed", en: "Completed", th: "เสร็จสิ้น" },
];

function RequestsPage() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const { tx, tagName, locale, fmtDate } = useI18n();

  const userId = user?.id ?? "";

  const [tab, setTab] = useState<"commissions" | "inquiries">(
    "commissions",
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  const requestsQ = useQuery({
    queryKey: ["my-requests", userId],
    queryFn: () => fetchMyRequests(userId),
    enabled: !!user,
  });

  const requests = requestsQ.data ?? [];

  useEffect(() => {
    if (!requestsQ.isSuccess) return;

    const firstRequest = requests[0];

    if (
      firstRequest &&
      (!selectedId || !requests.some((r) => r.id === selectedId))
    ) {
      setSelectedId(firstRequest.id);
    }

    if (requests.length === 0 && selectedId !== null) {
      setSelectedId(null);
    }
  }, [requestsQ.isSuccess, requests, selectedId]);

  const selected =
    requests.find((r) => r.id === selectedId) ??
    requests[0] ??
    null;

  // Resolve the delivery label once, so TypeScript can safely
  // narrow it before the translated text is rendered.
  const deliveryLabel = selected?.deliveryMethod
    ? DELIVERY_TEXT[selected.deliveryMethod]
    : undefined;

  const displayTagName = (tag: Parameters<typeof tagName>[0]) => {
    const original = tagName(tag);

    if (locale !== "th") {
      const normalizedEnglish = original.trim().toLowerCase();

      if (
        normalizedEnglish === "traditional" ||
        normalizedEnglish === "traditional artwork"
      ) {
        return "Hand-drawn Art";
      }

      if (
        normalizedEnglish === "digital" ||
        normalizedEnglish === "digital artwork"
      ) {
        return "Digital Art";
      }

      return original;
    }

    const normalized = original.trim().toLowerCase();

    if (
      normalized === "แบบดั้งเดิม" ||
      normalized === "traditional" ||
      normalized === "traditional artwork" ||
      normalized === "hand-drawn art"
    ) {
      return "งานวาดมือ";
    }

    if (
      normalized === "ดิจิทัล" ||
      normalized === "digital" ||
      normalized === "digital artwork" ||
      normalized === "digital art"
    ) {
      return "งานดิจิทัล";
    }

    return original;
  };

  const statusLabel = (status: string) => {
    const label = STATUS_TEXT[status];
    return label ? tx(label[0], label[1]) : status;
  };

  const statusClass = (status: string) => {
    if (status === "completed") {
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    }

    if (status === "accepted") {
      return "border-blue-200 bg-blue-50 text-blue-800";
    }

    if (status === "delivered") {
      return "border-violet-200 bg-violet-50 text-violet-800";
    }

    if (status === "pending") {
      return "border-amber-200 bg-amber-50 text-amber-800";
    }

    return "border-border bg-secondary text-muted-foreground";
  };

  const refresh = () => {
    queryClient.invalidateQueries({
      queryKey: ["my-requests", userId],
    });
  };

  const updateStatus = async (
    id: string,
    nextStatus: "cancelled" | "completed",
    expectedStatus: "pending" | "delivered",
  ) => {
    if (pendingAction) return;
    setPendingAction(id);
    try {
      const { data, error } = await supabase
        .from("commission_requests")
        .update({
          status: nextStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .eq("customer_id", userId)
        .eq("status", expectedStatus)
        .select("id");

      if (error) throw error;
      if (!data?.length) {
        toast.error(tx(
          "This request has changed. Refresh and try again.",
          "สถานะคำขอเปลี่ยนไปแล้ว กรุณารีเฟรชและลองอีกครั้ง",
        ));
        refresh();
        return;
      }

      toast.success(nextStatus === "cancelled"
        ? tx("Request cancelled", "ยกเลิกคำขอแล้ว")
        : tx("Marked as completed", "ยืนยันเสร็จสมบูรณ์แล้ว"));
      refresh();
    } catch {
      toast.error(tx(
        "Could not update the request. Please try again.",
        "อัปเดตคำขอไม่สำเร็จ กรุณาลองอีกครั้ง",
      ));
    } finally {
      setPendingAction(null);
    }
  };

  const cancel = async (id: string) => {
    if (pendingAction || !window.confirm(tx(
      "Cancel this commission request? This cannot be undone.",
      "ยกเลิกคำขอจ้างงานนี้หรือไม่? ไม่สามารถย้อนกลับได้",
    ))) return;
    await updateStatus(id, "cancelled", "pending");
  };

  const confirmReceived = async (id: string) => {
    if (pendingAction || !window.confirm(tx(
      "Confirm you received the finished commission? This cannot be undone.",
      "ยืนยันว่าได้รับงานวาดตามสั่งที่เสร็จแล้ว? ไม่สามารถย้อนกลับได้",
    ))) return;
    await updateStatus(id, "completed", "delivered");
  };

  if (!user) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-16 text-muted-foreground">
        {tx("Loading…", "กำลังโหลด…")}
      </main>
    );
  }

  const progressIndex = STEPS.findIndex(
    (step) => step.key === selected?.status,
  );

  const isClosed =
    selected?.status === "cancelled" ||
    selected?.status === "declined";

  return (
    <main className="mx-auto max-w-7xl px-5 pb-20 pt-10 lg:px-8">
      <div className="mb-9">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {tx("Back to home", "กลับหน้าหลัก")}
        </Link>

        <div className="mt-5">
          <p className="eyebrow mb-3">
            {tx("MY COMMISSIONS", "MY COMMISSIONS")}
          </p>

          <h1 className="font-display text-4xl tracking-tight md:text-5xl">
            {tx("My commissioned artwork", "งานจ้างวาดของฉัน")}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            {tx(
              "Track your commissions, discuss details with artists, and review final quotes in one place.",
              "ติดตามสถานะ คุยรายละเอียด และดูใบเสนอราคาของงานที่คุณจ้างไว้",
            )}
          </p>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)]">
        {/* LEFT COLUMN */}
        <aside className="min-w-0 lg:sticky lg:top-36">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="grid grid-cols-2 border-b border-border">
              <button
                type="button"
                onClick={() => setTab("commissions")}
                className={`border-b-2 px-3 py-4 text-center text-sm font-medium transition-colors ${
                  tab === "commissions"
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {tx("Commissions", "งานจ้างวาด")} ({requests.length})
              </button>

              <button
                type="button"
                onClick={() => setTab("inquiries")}
                className={`border-b-2 px-3 py-4 text-center text-sm font-medium transition-colors ${
                  tab === "inquiries"
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {tx("Inquiries", "คำถามการซื้อ")}
              </button>
            </div>

            {tab === "commissions" ? (
              requestsQ.isLoading ? (
                <p className="p-6 text-sm text-muted-foreground">
                  {tx("Loading…", "กำลังโหลด…")}
                </p>
              ) : requestsQ.isError ? (
                <div className="p-7 text-center" role="alert">
                  <p className="text-sm text-destructive">
                    {tx("Unable to load your requests.", "ไม่สามารถโหลดรายการคำขอได้")}
                  </p>
                  <button type="button" className="btn-ghost mt-4" onClick={() => void requestsQ.refetch()}>
                    {tx("Try again", "ลองอีกครั้ง")}
                  </button>
                </div>
              ) : requests.length === 0 ? (
                <div className="p-7 text-center">
                  <Palette className="mx-auto h-9 w-9 text-muted-foreground" />

                  <h2 className="mt-4 font-display text-xl">
                    {tx("No commissions yet", "ยังไม่มีงานจ้างวาด")}
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {tx(
                      "Find an artist and send your first commission request.",
                      "ค้นหาศิลปินและส่งคำขอจ้างวาดงานแรกของคุณ",
                    )}
                  </p>

                  <Link
                    to="/match"
                    className="btn-primary mt-5 inline-flex"
                  >
                    {tx("Find Your Artist", "ค้นหาศิลปินของคุณ")}
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {requests.map((r) => (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(r.id)}
                        className={`w-full p-5 text-left transition-colors hover:bg-secondary/40 ${
                          selected?.id === r.id
                            ? "bg-secondary/60"
                            : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-xl text-primary">
                              {r.artistName.charAt(0).toUpperCase()}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                {r.artistName}
                              </p>

                              <p className="mt-1 text-xs text-muted-foreground">
                                {fmtDate(r.createdAt)}
                              </p>
                            </div>
                          </div>

                          <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-muted-foreground" />
                        </div>

                        <p className="mt-4 line-clamp-2 text-sm leading-6">
                          {r.description}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold">
                            {formatTHB(r.budget)}
                          </span>

                          <span
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${statusClass(r.status)}`}
                          >
                            {statusLabel(r.status)}
                          </span>
                        </div>

                        {r.isTest && (
                          <span className="tag mt-3">
                            {tx("Test record", "ข้อมูลทดสอบ")}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )
            ) : (
              <div className="p-4">
                <InquiryList role="customer" userId={userId} />
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT COLUMN */}
        <section className="min-w-0">
          {tab === "inquiries" ? (
            <div className="rounded-2xl border border-border bg-card px-6 py-16 text-center">
              <MessageCircle className="mx-auto h-10 w-10 text-muted-foreground" />

              <h2 className="mt-4 font-display text-2xl">
                {tx("Purchase inquiries", "คำถามเกี่ยวกับการซื้อผลงาน")}
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted-foreground">
                {tx(
                  "Select an inquiry on the left to review your conversations.",
                  "ดูคำถามเกี่ยวกับการซื้อผลงานและการสนทนาได้จากรายการด้านซ้าย",
                )}
              </p>
            </div>
          ) : requestsQ.isError ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center" role="alert">
              <p className="text-muted-foreground">{tx("Unable to load commission details.", "ไม่สามารถโหลดรายละเอียดงานจ้างได้")}</p>
              <button type="button" className="btn-ghost mt-4" onClick={() => void requestsQ.refetch()}>
                {tx("Try again", "ลองอีกครั้ง")}
              </button>
            </div>
          ) : !selected ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-border bg-card p-8 text-center">
              <Palette className="h-12 w-12 text-muted-foreground" />

              <h2 className="mt-5 font-display text-2xl">
                {tx("Your commission details", "รายละเอียดงานจ้างวาด")}
              </h2>

              <p className="mt-3 text-sm text-muted-foreground">
                {tx(
                  "Select a commission to see its details.",
                  "เลือกรายการงานจ้างวาดเพื่อดูรายละเอียด",
                )}
              </p>
            </div>
          ) : (
            <div
              key={selected.id}
              className="overflow-hidden rounded-2xl border border-border bg-card"
            >
              {/* ARTIST HEADER */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border p-6 md:p-7">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-2xl text-primary">
                    {selected.artistName.charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      {tx("Commission with", "งานจ้างวาดกับศิลปิน")}
                    </p>

                    <Link
                      to="/artists/$id"
                      params={{ id: selected.artistId }}
                      className="mt-1 block font-display text-2xl hover:text-primary"
                    >
                      {selected.artistName}
                    </Link>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {tx("Requested", "ส่งคำขอเมื่อ")}{" "}
                      {fmtDate(selected.createdAt)}
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium ${statusClass(selected.status)}`}
                >
                  {statusLabel(selected.status)}
                </span>
              </div>

              {/* REQUEST DETAILS */}
              <div className="border-b border-border p-6 md:p-7">
                <h2 className="font-display text-2xl">
                  {tx("Commission details", "รายละเอียดงานที่จ้าง")}
                </h2>

                <p className="mt-4 whitespace-pre-line break-words text-sm leading-7">
                  {selected.description}
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-secondary/40 p-4">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Wallet className="h-4 w-4" />
                      {tx("Original budget", "งบประมาณที่ตั้งไว้")}
                    </div>

                    <p className="mt-2 font-display text-xl">
                      {formatTHB(selected.budget)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-secondary/40 p-4">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Palette className="h-4 w-4" />
                      {tx("Artwork type", "ประเภทงาน")}
                    </div>

                    <p className="mt-2 font-medium">
                      {selected.artType === "digital"
                        ? tx("Digital Art", "งานดิจิทัล")
                        : selected.artType === "traditional"
                          ? tx("Hand-drawn Art", "งานวาดมือ")
                          : tx("Not specified", "ไม่ระบุ")}
                    </p>
                  </div>

                  <div className="rounded-xl bg-secondary/40 p-4">
                    <p className="text-xs text-muted-foreground">
                      {tx("Delivery method", "วิธีส่งมอบ")}
                    </p>

                    <p className="mt-2 text-sm font-medium">
                      {deliveryLabel
                        ? tx(deliveryLabel[0], deliveryLabel[1])
                        : tx("Not specified", "ไม่ระบุ")}
                    </p>
                  </div>

                  <div className="rounded-xl bg-secondary/40 p-4">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <CalendarDays className="h-4 w-4" />
                      {tx("Deadline", "กำหนดส่ง")}
                    </div>

                    <p className="mt-2 text-sm font-medium">
                      {selected.quoteDeadline
                        ? fmtDate(selected.quoteDeadline)
                        : selected.deadline
                          ? fmtDate(selected.deadline)
                          : tx("Not specified", "ไม่ระบุ")}
                    </p>
                  </div>
                </div>

                {selected.tags.length > 0 && (
                  <div className="mt-5">
                    <p className="mb-2 text-xs text-muted-foreground">
                      {tx("Artwork tags", "แท็กของงาน")}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {selected.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="rounded-full border border-border px-3 py-1 text-xs"
                        >
                          {displayTagName(tag)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* PROGRESS */}
              <div className="border-b border-border p-6 md:p-7">
                <h2 className="font-display text-2xl">
                  {tx("Commission progress", "ความคืบหน้าของงาน")}
                </h2>

                {!isClosed && progressIndex >= 0 ? (
                  <div className="mt-7 grid grid-cols-4 gap-1">
                    {STEPS.map((step, index) => {
                      const done = index <= progressIndex;

                      return (
                        <div
                          key={step.key}
                          className="relative flex flex-col items-center text-center"
                        >
                          {index > 0 && (
                            <div
                              className={`absolute right-1/2 top-4 -z-0 h-0.5 w-full ${
                                index <= progressIndex
                                  ? "bg-primary"
                                  : "bg-border"
                              }`}
                            />
                          )}

                          <div
                            className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-xs ${
                              done
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-card text-muted-foreground"
                            }`}
                          >
                            {done ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              index + 1
                            )}
                          </div>

                          <p
                            className={`mt-3 text-[11px] sm:text-xs ${
                              done
                                ? "font-medium text-foreground"
                                : "text-muted-foreground"
                            }`}
                          >
                            {tx(step.en, step.th)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                <div className="mt-6 flex items-start gap-3 rounded-xl border border-border bg-secondary/40 p-4">
                  <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

                  <div>
                    <p className="text-sm font-medium">
                      {statusLabel(selected.status)}
                    </p>

                    <p className="mt-1 text-xs leading-6 text-muted-foreground">
                      {selected.status === "pending"
                        ? tx(
                            "Waiting for the artist to review your request and discuss the final quote.",
                            "กำลังรอศิลปินตรวจสอบคำขอและพูดคุยเรื่องใบเสนอราคา",
                          )
                        : selected.status === "accepted"
                          ? tx(
                              "The artist has accepted your commission.",
                              "ศิลปินรับงานจ้างวาดของคุณแล้ว",
                            )
                          : selected.status === "delivered"
                            ? tx(
                                "The artist has delivered the work. Please confirm after checking it.",
                                "ศิลปินส่งมอบงานแล้ว กรุณาตรวจสอบและยืนยันการรับงาน",
                              )
                            : selected.status === "completed"
                              ? tx(
                                  "This commission has been completed.",
                                  "งานจ้างวาดนี้เสร็จสมบูรณ์แล้ว",
                                )
                              : tx(
                                  "This request is no longer active.",
                                  "คำขอนี้ไม่ได้อยู่ระหว่างดำเนินการแล้ว",
                                )}
                    </p>
                  </div>
                </div>
              </div>

              {/* DISCUSSION */}
              <div className="border-b border-border p-6 md:p-7">
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-primary" />

                  <h2 className="font-display text-2xl">
                    {tx("Discussion with artist", "พูดคุยกับศิลปิน")}
                  </h2>
                </div>

                <p className="mt-2 text-xs leading-6 text-muted-foreground">
                  {tx(
                    "Discuss your commission details and review previous messages.",
                    "สอบถามรายละเอียดงานและดูข้อความที่สนทนากับศิลปิน",
                  )}
                </p>

                <RequestThread
                  request={selected}
                  userId={userId}
                />
              </div>

              {/* QUOTE */}
              <div className="p-6 md:p-7">
                <h2 className="font-display text-2xl">
                  {tx("Final quotation", "ใบเสนอราคา")}
                </h2>

                <QuotePanel
                  request={selected}
                  role="customer"
                  onChanged={refresh}
                />

                {selected.status === "delivered" && (
                  <button
                    type="button"
                    onClick={() => void confirmReceived(selected.id)}
                    disabled={pendingAction !== null}
                    className="btn-primary mt-5 !px-5 !py-2"
                  >
                    {pendingAction === selected.id
                      ? tx("Updating…", "กำลังอัปเดต…")
                      : tx("Confirm I received the work", "ยืนยันว่าได้รับงานแล้ว")}
                  </button>
                )}

                {selected.status === "completed" && (
                  <div className="mt-5">
                    <ReviewForm
                      requestId={selected.id}
                      artistId={selected.artistId}
                      customerId={userId}
                    />
                  </div>
                )}

                {selected.status === "pending" && (
                  <button
                    type="button"
                    onClick={() => void cancel(selected.id)}
                    disabled={pendingAction !== null}
                    className="btn-ghost mt-5 !px-4 !py-2"
                  >
                    {pendingAction === selected.id
                    ? tx("Updating…", "กำลังอัปเดต…")
                    : tx("Cancel request", "ยกเลิกคำขอ")}
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
