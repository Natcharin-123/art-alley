
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ImageIcon, MessageCircle, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  fetchRequestMessages,
  referenceImageUrl,
  type CommissionRequest,
} from "@/lib/marketplace";
import { useI18n } from "@/lib/i18n";

const DELIVERY: Record<string, [string, string]> = {
  digital_file: ["Digital file", "ไฟล์ดิจิทัล"],
  physical_shipping: ["Physical shipping", "จัดส่งชิ้นงานจริง"],
  pickup: ["Pickup in person", "รับด้วยตนเอง"],
};

/**
 * Shared discussion thread for customer and artist.
 * Messages are visible immediately, without an expand button.
 * Auto-scroll follows new messages only when appropriate.
 * Existing database rules and message history are preserved.
 */
export function RequestThread({
  request,
  userId,
}: {
  request: CommissionRequest;
  userId: string;
}) {
  const { tx, fmtDateTime } = useI18n();
  const qc = useQueryClient();

  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const shouldAutoScrollRef = useRef(true);
  const previousRequestIdRef = useRef(request.id);
  const previousLastMessageIdRef = useRef<string | null>(null);
  const hasInitializedScrollRef = useRef(false);

  const key = ["request-messages", request.id];

  const msgsQ = useQuery({
    queryKey: key,
    queryFn: () => fetchRequestMessages(request.id),
    enabled: !!request.id,
  });

  const refPath = request.referenceImagePath;

  // Private image links are valid for only five minutes.
  const refQ = useQuery({
    queryKey: ["reference-url", refPath],
    queryFn: () => referenceImageUrl(refPath!),
    enabled: !!refPath,
    staleTime: 4 * 60 * 1000,
  });

  const canPost =
    request.status === "pending" ||
    request.status === "accepted";

  const messages = msgsQ.data ?? [];
  const lastMessage = messages[messages.length - 1];
  const lastMessageId = lastMessage?.id ?? null;

  // Keep auto-scroll enabled only when the user is near the bottom.
  const handleMessagesScroll = () => {
    const container = messagesContainerRef.current;

    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight -
      container.scrollTop -
      container.clientHeight;

    shouldAutoScrollRef.current = distanceFromBottom <= 64;
  };

  // Scroll within the chat box, never the entire webpage.
  const scrollToLatest = () => {
    const container = messagesContainerRef.current;

    if (!container) return;

    container.scrollTop = container.scrollHeight;
  };

  // Initialize the scroll position for each selected request.
  useEffect(() => {
    if (previousRequestIdRef.current !== request.id) {
      previousRequestIdRef.current = request.id;
      previousLastMessageIdRef.current = null;
      hasInitializedScrollRef.current = false;
      shouldAutoScrollRef.current = true;
    }

    if (msgsQ.isLoading || msgsQ.isError) return;

    if (!hasInitializedScrollRef.current) {
      scrollToLatest();
      hasInitializedScrollRef.current = true;
      previousLastMessageIdRef.current = lastMessageId;
      return;
    }

    if (previousLastMessageIdRef.current !== lastMessageId) {
      if (shouldAutoScrollRef.current) {
        scrollToLatest();
      }

      previousLastMessageIdRef.current = lastMessageId;
    }
  }, [
    request.id,
    msgsQ.isLoading,
    msgsQ.isError,
    lastMessageId,
  ]);

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const text = body.trim();

    if (!text || busy || !canPost) return;

    if (text.length > 2000) {
      toast.error(
        tx("Max 2000 characters", "ไม่เกิน 2000 ตัวอักษร"),
      );
      return;
    }

    setBusy(true);

    const { error } = await supabase
      .from("request_messages")
      .insert({
        request_id: request.id,
        sender_id: userId,
        body: text,
      });

    setBusy(false);

    if (error) {
      toast.error(
        tx("Could not send message", "ส่งข้อความไม่สำเร็จ"),
      );
      return;
    }

    // A message sent by the current user should always be visible.
    shouldAutoScrollRef.current = true;

    setBody("");

    await qc.invalidateQueries({
      queryKey: key,
    });
  };

  const deliveryLabel = request.deliveryMethod
    ? DELIVERY[request.deliveryMethod]
    : undefined;

  return (
    <div className="mt-4 space-y-4 text-sm">
      {/* Request information */}
      {(request.artType || request.deliveryMethod) && (
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
          {request.artType && (
            <span>
              {tx("Type", "ประเภท")}:{" "}
              <strong className="font-medium text-foreground">
                {request.artType === "digital"
                  ? tx("Digital Art", "งานดิจิทัล")
                  : request.artType === "traditional"
                    ? tx("Hand-drawn Art", "งานวาดมือ")
                    : request.artType}
              </strong>
            </span>
          )}

          {request.deliveryMethod && (
            <span>
              {tx("Delivery", "การส่งมอบ")}:{" "}
              <strong className="font-medium text-foreground">
                {deliveryLabel
                  ? tx(deliveryLabel[0], deliveryLabel[1])
                  : request.deliveryMethod}
              </strong>
            </span>
          )}
        </div>
      )}

      {/* Reference image */}
      {refPath && (
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
            <ImageIcon className="h-4 w-4" />
            {tx("Reference image", "ภาพอ้างอิง")}
          </p>

          {refQ.data ? (
            <a
              href={refQ.data}
              target="_blank"
              rel="noreferrer"
              className="inline-block"
            >
              <img
                src={refQ.data}
                alt={tx("Reference image", "ภาพอ้างอิง")}
                className="h-24 w-24 rounded-lg border border-border object-cover transition-opacity hover:opacity-80"
              />
            </a>
          ) : refQ.isFetched ? (
            <p className="text-xs text-muted-foreground">
              {tx(
                "Reference image unavailable",
                "ไม่สามารถแสดงภาพอ้างอิง",
              )}
            </p>
          ) : null}
        </div>
      )}

      {/* Chat box */}
      <div className="overflow-hidden rounded-2xl border border-border bg-background">
        <div className="flex items-center justify-between gap-3 border-b border-border bg-secondary/40 px-4 py-3">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4 text-primary" />

            <span className="font-medium">
              {tx("Messages", "ข้อความสนทนา")}
            </span>
          </div>

          <span className="text-xs text-muted-foreground">
            {tx(
              `${messages.length} messages`,
              `${messages.length} ข้อความ`,
            )}
          </span>
        </div>

        {/* Message history: compact when few, scrollable when many */}
        <div
          ref={messagesContainerRef}
          onScroll={handleMessagesScroll}
          className={`flex max-h-80 flex-col overflow-y-auto bg-secondary/15 px-4 py-4 ${
            msgsQ.isLoading ||
            msgsQ.isError ||
            messages.length === 0
              ? "min-h-40"
              : "min-h-24"
          }`}
        >
          {msgsQ.isLoading ? (
            <div className="flex flex-1 items-center justify-center text-muted-foreground">
              {tx("Loading messages…", "กำลังโหลดข้อความ…")}
            </div>
          ) : msgsQ.isError ? (
            <div className="flex flex-1 items-center justify-center text-center text-muted-foreground">
              {tx(
                "Could not load messages. Please try again.",
                "โหลดข้อความไม่สำเร็จ กรุณาลองอีกครั้ง",
              )}
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
              <MessageCircle className="h-8 w-8 text-muted-foreground/50" />

              <p className="mt-3 font-medium">
                {tx("No messages yet", "ยังไม่มีข้อความสนทนา")}
              </p>

              <p className="mt-2 max-w-xs text-xs leading-6 text-muted-foreground">
                {tx(
                  "Discuss the artwork details, deadline, and final price with the artist here.",
                  "พูดคุยรายละเอียดงาน กำหนดส่ง และราคาสุดท้ายกับศิลปินได้ที่นี่",
                )}
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {messages.map((m) => {
                const mine = m.senderId === userId;

                return (
                  <li
                    key={m.id}
                    className={`flex ${
                      mine ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
                        mine
                          ? "rounded-br-md bg-primary text-primary-foreground"
                          : "rounded-bl-md border border-border bg-card text-foreground"
                      }`}
                    >
                      <p
                        className={`mb-1.5 text-[11px] ${
                          mine
                            ? "text-primary-foreground/75"
                            : "text-muted-foreground"
                        }`}
                      >
                        {m.senderName} · {fmtDateTime(m.createdAt)}
                      </p>

                      <p className="whitespace-pre-line break-words text-sm leading-6">
                        {m.body}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Message composer */}
        {canPost ? (
          <form
            onSubmit={send}
            className="flex items-center gap-3 border-t border-border bg-card p-3"
          >
            <label
              htmlFor={`msg-${request.id}`}
              className="sr-only"
            >
              {tx("Message", "ข้อความ")}
            </label>

            <input
              id={`msg-${request.id}`}
              className="field min-w-0 flex-1 !rounded-full !px-4"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={2000}
              placeholder={tx(
                "Write a message…",
                "พิมพ์ข้อความถึงศิลปิน…",
              )}
            />

            <button
              type="submit"
              disabled={busy || !body.trim()}
              className="btn-primary flex shrink-0 items-center gap-2 !rounded-full !px-4 !py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />

              <span className="hidden sm:inline">
                {busy
                  ? tx("Sending…", "กำลังส่ง…")
                  : tx("Send", "ส่ง")}
              </span>
            </button>
          </form>
        ) : (
          <div className="border-t border-border bg-secondary/30 px-4 py-4 text-center text-xs text-muted-foreground">
            {tx(
              "This request is closed. You can still read previous messages.",
              "คำขอนี้ปิดแล้ว คุณยังสามารถอ่านข้อความย้อนหลังได้",
            )}
          </div>
        )}
      </div>
    </div>
  );
}
