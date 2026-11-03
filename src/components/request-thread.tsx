import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchRequestMessages, signedUrlMap, type CommissionRequest } from "@/lib/marketplace";

const DELIVERY: Record<string, string> = {
  digital_file: "Digital file",
  physical_shipping: "Physical shipping",
  pickup: "Pickup in person",
};

/** Extra request details + discussion thread shared by customer and artist. */
export function RequestThread({ request, userId }: { request: CommissionRequest; userId: string }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const key = ["request-messages", request.id];
  const msgsQ = useQuery({ queryKey: key, queryFn: () => fetchRequestMessages(request.id), enabled: open });
  const refPath = request.referenceImagePath;
  const refQ = useQuery({ queryKey: ["signed-urls", [refPath]], queryFn: () => signedUrlMap([refPath!]), enabled: !!refPath });
  const canPost = request.status === "pending" || request.status === "accepted";

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text) return;
    if (text.length > 2000) { toast.error("Max 2000 characters"); return; }
    setBusy(true);
    const { error } = await supabase.from("request_messages").insert({ request_id: request.id, sender_id: userId, body: text });
    setBusy(false);
    if (error) { toast.error("Could not send message"); return; }
    setBody("");
    qc.invalidateQueries({ queryKey: key });
  };

  return (
    <div className="mt-3 space-y-2 text-sm">
      <p className="text-muted-foreground">
        {request.artType && <>Type: {request.artType === "digital" ? "Digital" : "Traditional"} · </>}
        {request.deliveryMethod && <>Delivery: {DELIVERY[request.deliveryMethod]}</>}
      </p>
      {refPath && refQ.data?.[refPath] && (
        <a href={refQ.data[refPath]} target="_blank" rel="noreferrer" className="inline-block">
          <img src={refQ.data[refPath]} alt="Reference" className="h-24 w-24 rounded-md object-cover border border-border" />
        </a>
      )}
      <button type="button" className="text-primary underline" onClick={() => setOpen((o) => !o)}>
        {open ? "Hide discussion" : "Discuss details"}
      </button>
      {open && (
        <div className="rounded-md border border-border bg-background p-3 space-y-3">
          {msgsQ.isLoading ? <p className="text-muted-foreground">Loading…</p> : (msgsQ.data ?? []).length === 0 ? (
            <p className="text-muted-foreground">No messages yet. Agree on size, deadline and final price here before the artist accepts.</p>
          ) : (
            <ul className="space-y-2">
              {msgsQ.data!.map((m) => (
                <li key={m.id} className={m.senderId === userId ? "text-right" : ""}>
                  <span className={`inline-block max-w-[85%] rounded-lg px-3 py-2 text-left ${m.senderId === userId ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                    <span className="block text-xs opacity-75">{m.senderName} · {new Date(m.createdAt).toLocaleString()}</span>
                    <span className="whitespace-pre-line">{m.body}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {canPost ? (
            <form onSubmit={send} className="flex gap-2">
              <label htmlFor={`msg-${request.id}`} className="sr-only">Message</label>
              <input id={`msg-${request.id}`} className="field" value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} placeholder="Write a message…" />
              <button type="submit" className="btn-primary" disabled={busy || !body.trim()}>Send</button>
            </form>
          ) : <p className="text-xs text-muted-foreground">This request is closed.</p>}
        </div>
      )}
    </div>
  );
}
