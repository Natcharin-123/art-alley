import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { fetchArtistProfile, fetchTags, formatTHB } from "@/lib/marketplace";

export const Route = createFileRoute("/_authenticated/commission")({
  validateSearch: (s: Record<string, unknown>): { artist?: string | undefined } => ({
    artist: typeof s["artist"] === "string" ? s["artist"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Commission Request — Online Art Marketplace" },
      { name: "description", content: "Send a commission request to an artist." },
    ],
  }),
  component: CommissionPage,
});

const schema = z.object({
  description: z.string().trim().min(20, "Please describe your idea (at least 20 characters)").max(2000, "Max 2000 characters"),
  budget: z.coerce.number({ message: "Enter a budget" }).positive("Budget must be greater than 0").max(10_000_000),
  deadline: z.string().optional(),
});

function CommissionPage() {
  const { artist: artistId } = Route.useSearch();
  const { user } = useSession();
  const navigate = useNavigate();

  const artistQ = useQuery({
    queryKey: ["artist", artistId],
    queryFn: () => fetchArtistProfile(artistId!),
    enabled: !!artistId,
  });
  const tagsQ = useQuery({ queryKey: ["tags"], queryFn: fetchTags });

  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [deadline, setDeadline] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ description?: string; budget?: string }>({});
  const [busy, setBusy] = useState(false);

  if (!artistId) {
    return (
      <main className="mx-auto max-w-xl px-5 py-16 text-center">
        <h1 className="font-display text-3xl">Choose an artist first</h1>
        <p className="mt-3 text-muted-foreground">Open an artist's profile and use “Request a commission”.</p>
        <Link to="/" className="btn-primary mt-6 inline-flex">Browse artwork</Link>
      </main>
    );
  }

  const artist = artistQ.data;
  const toggle = (id: string) => setTagIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error("Please sign in again"); return; }
    const check = schema.safeParse({ description, budget, deadline });
    if (!check.success) {
      const errs: { description?: string; budget?: string } = {};
      check.error.issues.forEach((i) => {
        const k = i.path[0] === "budget" ? "budget" : "description";
        errs[k] ??= i.message;
      });
      setErrors(errs);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const { data: row, error: insErr } = await supabase
        .from("commission_requests")
        .insert({
          customer_id: user!.id,
          artist_id: artistId,
          description: check.data.description,
          budget: check.data.budget,
          deadline: check.data.deadline || null,
        })
        .select("id")
        .single();
      if (insErr) throw insErr;
      if (tagIds.length > 0) {
        const { error: tagErr } = await supabase
          .from("commission_request_tags")
          .insert(tagIds.map((tag_id) => ({ request_id: row.id, tag_id })));
        if (tagErr) throw tagErr;
      }
      toast.success("Request sent to the artist");
      navigate({ to: "/requests" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send the request");
    } finally {
      setBusy(false);
    }
  };

  const tags = tagsQ.data ?? [];
  const byCategory = (c: string) => tags.filter((t) => t.category === c);

  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <h1 className="font-display text-4xl">Commission request</h1>
      {artistQ.isLoading ? (
        <p className="mt-4 text-muted-foreground">Loading artist…</p>
      ) : (
        <p className="mt-2 text-muted-foreground">
          To <strong className="text-foreground">{artist?.displayName ?? "this artist"}</strong>
          {artist?.commissionMin !== null && artist?.commissionMin !== undefined && ` · usual minimum ${formatTHB(artist.commissionMin)}`}
        </p>
      )}

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <div>
          <label className="label" htmlFor="desc">Project description *</label>
          <textarea id="desc" rows={5} className="field" maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Subject, size, colors, how you plan to use the piece…" />
          {errors.description && <p className="mt-1 text-xs text-destructive">{errors.description}</p>}
        </div>
        <div>
          <label className="label" htmlFor="budget">Proposed budget (THB) *</label>
          <input id="budget" type="number" min={1} className="field" value={budget} onChange={(e) => setBudget(e.target.value)} />
          {errors.budget && <p className="mt-1 text-xs text-destructive">{errors.budget}</p>}
          {artist?.commissionMin !== null && artist?.commissionMin !== undefined && Number(budget) > 0 && Number(budget) < artist.commissionMin && (
            <p className="mt-1 text-xs text-destructive">Below this artist's usual minimum of {formatTHB(artist.commissionMin)}.</p>
          )}
        </div>
        <div>
          <label className="label" htmlFor="deadline">Deadline (optional)</label>
          <input id="deadline" type="date" className="field" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </div>
        <div className="space-y-4">
          <p className="label">Desired tags (optional)</p>
          {(["style", "type", "medium"] as const).map((c) => (
            <div key={c}>
              <p className="mb-1 text-xs capitalize text-muted-foreground">{c}</p>
              <div className="flex flex-wrap gap-1.5">
                {byCategory(c).map((t) => (
                  <button key={t.id} type="button" onClick={() => toggle(t.id)} className={tagIds.includes(t.id) ? "tag tag-active" : "tag"} aria-pressed={tagIds.includes(t.id)}>{t.name}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? "Sending…" : "Send request"}</button>
        <p className="text-center text-xs text-muted-foreground">
          The artist will accept or decline your request. No payment is taken on this demo site.
        </p>
      </form>
    </main>
  );
}
