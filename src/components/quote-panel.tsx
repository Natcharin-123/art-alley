
import { useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  formatTHB,
  type CommissionRequest,
} from "@/lib/marketplace";
import { useI18n } from "@/lib/i18n";

/**
 * Structured quote.
 * Artist proposes a price and deadline.
 * Customer agrees to the quote.
 * Database rules remain unchanged.
 */
export function QuotePanel({
  request: r,
  role,
  onChanged,
}: {
  request: CommissionRequest;
  role: "artist" | "customer";
  onChanged: () => void;
}) {
  const { tx, fmtDate } = useI18n();

  const [open, setOpen] = useState(
    r.quoteStatus === "proposed",
  );
  const [editing, setEditing] = useState(false);
  const [price, setPrice] = useState(
    r.quotePrice ? String(r.quotePrice) : String(r.budget),
  );
  const [deadline, setDeadline] = useState(
    r.quoteDeadline ?? "",
  );
  const [busy, setBusy] = useState(false);

  const pending = r.status === "pending";

  // Preserve the original rule for historical requests.
  if (r.quoteStatus === "none" && !pending) {
    return null;
  }

  const propose = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const p = Number(price);

    if (!Number.isFinite(p) || p <= 0) {
      toast.error(
        tx("Enter a valid price", "กรุณาใส่ราคาที่ถูกต้อง"),
      );
      return;
    }

    setBusy(true);

    const { error } = await supabase
      .from("commission_requests")
      .update({
        quote_price: p,
        quote_deadline: deadline || null,
        quote_status: "proposed",
      })
      .eq("id", r.id);

    setBusy(false);

    if (error) {
      toast.error(
        tx(
          "Could not send the quote",
          "ส่งใบเสนอราคาไม่สำเร็จ",
        ),
      );
      return;
    }

    toast.success(
      tx(
        "Quote sent to the customer",
        "ส่งใบเสนอราคาให้ลูกค้าแล้ว",
      ),
    );

    setEditing(false);
    onChanged();
  };

  const agree = async () => {
    if (
      !window.confirm(
        tx(
          "Accept this quoted price and deadline?",
          "ยืนยันรับราคาและกำหนดส่งตามใบเสนอราคานี้ใช่ไหม?",
        ),
      )
    ) {
      return;
    }

    setBusy(true);

    const { error } = await supabase
      .from("commission_requests")
      .update({
        quote_status: "agreed",
      })
      .eq("id", r.id);

    setBusy(false);

    if (error) {
      toast.error(
        tx(
          "Could not accept the quote",
          "ตกลงใบเสนอราคาไม่สำเร็จ",
        ),
      );
      return;
    }

    toast.success(
      tx(
        "You agreed to the quote",
        "คุณตกลงใบเสนอราคาแล้ว",
      ),
    );

    onChanged();
  };

  const statusText =
    r.quoteStatus === "agreed"
      ? tx("Quote Accepted by Customer", "ลูกค้ายอมรับใบเสนอราคาแล้ว")
      : r.quoteStatus === "proposed"
        ? tx(
            "Waiting for customer agreement",
            "รอลูกค้าตกลง",
          )
        : tx("No quote yet", "ยังไม่มีใบเสนอราคา");

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-border bg-secondary/30 text-sm">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-secondary/60 sm:p-5"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FileText className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <p className="font-medium">
              {tx("Final quote", "ใบเสนอราคา")}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {r.quotePrice != null
                ? formatTHB(r.quotePrice)
                : tx(
                    "Awaiting artist's quote",
                    "รอศิลปินเสนอราคา",
                  )}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={
              r.quoteStatus === "agreed"
                ? "tag tag-active"
                : "tag"
            }
          >
            {statusText}
          </span>

          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      {open && (
        <div className="border-t border-border bg-card p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">
                {tx(
                  "Customer's original budget",
                  "งบประมาณเดิมของลูกค้า",
                )}
              </p>

              <p className="mt-1 font-display text-xl">
                {formatTHB(r.budget)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">
                {tx("Quote status", "สถานะใบเสนอราคา")}
              </p>

              <p className="mt-1 font-medium">
                {statusText}
              </p>
            </div>

            {r.quotePrice != null && (
              <>
                <div>
                  <p className="text-xs text-muted-foreground">
                    {r.quoteStatus === "agreed"
                      ? tx("Agreed price", "ราคาที่ตกลง")
                      : tx("Proposed price", "ราคาที่เสนอ")}
                  </p>

                  <p className="mt-1 font-display text-xl text-primary">
                    {formatTHB(r.quotePrice)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    {tx("Deadline", "กำหนดส่ง")}
                  </p>

                  <p className="mt-1 font-medium">
                    {r.quoteDeadline
                      ? fmtDate(r.quoteDeadline)
                      : tx("Not set", "ไม่ระบุ")}
                  </p>
                </div>
              </>
            )}
          </div>

          {pending &&
            role === "artist" &&
            r.quoteStatus === "none" &&
            !editing && (
              <p className="mt-4 text-xs leading-6 text-muted-foreground">
                {tx(
                  "Discuss the details, then send a quote. You can accept only after the customer agrees.",
                  "พูดคุยรายละเอียดก่อนส่งใบเสนอราคา คุณจะรับงานได้หลังลูกค้าตกลงเท่านั้น",
                )}
              </p>
            )}

          {pending &&
            role === "artist" &&
            r.quoteStatus === "agreed" &&
            !editing && (
              <p className="mt-4 text-xs leading-6 text-muted-foreground">
                {tx(
                  "Changing the quote will require the customer to agree again.",
                  "หากแก้ไขใบเสนอราคา ลูกค้าต้องตกลงใหม่อีกครั้ง",
                )}
              </p>
            )}

          {pending &&
            role === "customer" &&
            r.quoteStatus === "none" && (
              <p className="mt-4 text-xs leading-6 text-muted-foreground">
                {tx(
                  "The artist will send a final price and deadline after discussing with you.",
                  "ศิลปินจะส่งราคาและกำหนดส่งสุดท้ายหลังพูดคุยกับคุณ",
                )}
              </p>
            )}

          {pending &&
            role === "artist" &&
            (editing ? (
              <form
                onSubmit={propose}
                className="mt-5 flex flex-wrap items-end gap-3 border-t border-border pt-5"
              >
                <label className="flex flex-col gap-1.5 text-xs">
                  {tx("Final price (THB)", "ราคาสุดท้าย (บาท)")}

                  <input
                    type="number" onWheel={(e) => e.currentTarget.blur()}
                    min={1}
                    step="1"
                    required
                    value={price}
                    onChange={(e) =>
                      setPrice(e.target.value)
                    }
                    className="w-36 rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs">
                  {tx("Deadline", "กำหนดส่ง")}

                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) =>
                      setDeadline(e.target.value)
                    }
                    className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="btn-primary !px-4 !py-2"
                >
                  {busy
                    ? tx("Sending…", "กำลังส่ง…")
                    : tx("Send quote", "ส่งใบเสนอราคา")}
                </button>

                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="btn-ghost !px-4 !py-2"
                >
                  {tx("Cancel", "ยกเลิก")}
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="btn-ghost mt-5 !px-4 !py-2"
              >
                {r.quoteStatus === "none"
                  ? tx("Propose a quote", "เสนอราคา")
                  : tx("Revise quote", "แก้ไขใบเสนอราคา")}
              </button>
            ))}

          {pending &&
            role === "customer" &&
            r.quoteStatus === "proposed" && (
              <button
                type="button"
                disabled={busy}
                onClick={agree}
                className="btn-primary mt-5 !px-5 !py-2"
              >
                {busy
                  ? tx("Processing…", "กำลังดำเนินการ…")
                  : tx(
                      "Accept Quote",
                      "ตกลงตามใบเสนอราคา",
                    )}
              </button>
            )}
        </div>
      )}
    </div>
  );
}
