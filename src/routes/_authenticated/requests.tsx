import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { RequestThread } from "@/components/request-thread";
import { useSession } from "@/lib/auth";
import { fetchMyRequests, formatTHB } from "@/lib/marketplace";

export const Route = createFileRoute("/_authenticated/requests")({
  head: () => ({
    meta: [
      { title: "My Commission Requests — Online Art Marketplace" },
      { name: "description", content: "Track the status of your commission requests." },
    ],
  }),
  component: RequestsPage,
});

const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  accepted: "Accepted",
  declined: "Declined",
  cancelled: "Cancelled",
};

function RequestsPage() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const userId = user?.id ?? "";

  const requestsQ = useQuery({ queryKey: ["my-requests", userId], queryFn: () => fetchMyRequests(userId), enabled: !!user });

  const cancel = async (id: string) => {
    const { error } = await supabase
      .from("commission_requests")
      .update({ status: "cancelled", updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) { toast.error("Could not cancel the request"); return; }
    toast.success("Request cancelled");
    queryClient.invalidateQueries({ queryKey: ["my-requests", userId] });
  };

  if (!user) return <main className="mx-auto max-w-3xl px-5 py-16 text-muted-foreground">Loading…</main>;

  const requests = requestsQ.data ?? [];
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="font-display text-4xl">My commission requests</h1>
      {requestsQ.isLoading ? (
        <p className="mt-6 text-muted-foreground">Loading…</p>
      ) : requests.length === 0 ? (
        <p className="mt-6 text-muted-foreground">
          You have not sent any requests yet. Find an artist who is open for commissions and send one from their profile.
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {requests.map((r) => (
            <li key={r.id} className="rounded-lg border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">
                  To <Link to="/artists/$id" params={{ id: r.artistId }} className="underline">{r.artistName}</Link>
                </p>
                <span className={r.status === "pending" ? "tag" : "tag tag-active"}>{STATUS_LABEL[r.status]}</span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm">{r.description}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Budget {formatTHB(r.budget)}{r.deadline && ` · deadline ${r.deadline}`} · sent {new Date(r.createdAt).toLocaleDateString()}
              </p>
              {r.tags.length > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">Tags: {r.tags.map((t) => t.name).join(", ")}</p>
              )}
                <RequestThread request={r} userId={userId} />
              {r.status === "pending" && (
                <button type="button" onClick={() => cancel(r.id)} className="btn-ghost mt-4 !px-4 !py-1.5">Cancel request</button>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
