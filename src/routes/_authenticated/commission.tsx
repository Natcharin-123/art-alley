import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { parseMatchSearch, posNum } from "@/lib/match-search";
import type { DeliveryMethod } from "@/lib/marketplace";
import { fetchArtistProfile, fetchTags, formatTHB } from "@/lib/marketplace";

export const Route = createFileRoute("/_authenticated/commission")({
  validateSearch: (s: Record<string, unknown>): {
    artist?: string | undefined; tags?: string[] | undefined; type?: "traditional" | "digital" | undefined; budget?: number | undefined;
  } => {
    const m = parseMatchSearch(s);
    return { artist: typeof s["artist"] === "string" ? s["artist"] : undefined, tags: m.tags, type: m.type, budget: posNum(s["budget"]) };
  },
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
  const { artist: artistId, tags: carriedTags, type: carriedType, budget: carriedBudget } = Route.useSearch();
  const { user } = useSession();
  const navigate = useNavigate();

  const artistQ = useQuery({
    queryKey: ["artist", artistId],
    queryFn: () => fetchArtistProfile(artistId!),
    enabled: !!artistId,
  });
  const tagsQ = useQuery({ queryKey: ["tags"], queryFn: fetchTags });

  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState(carriedBudget !== undefined ? String(carriedBudget) : "");
  const [artType, setArtType] = useState<"" | "traditional" | "digital">(carriedType ?? "");
  const [delivery, setDelivery] = useState<DeliveryMethod>(carriedType === "traditional" ? "physical_shipping" : "digital_file");
  const [refFile, setRefFile] = useState<File | null>(null);
  const [deadline, setDeadline] = useState("");
  const [tagIds, setTagIds] = useState<string[]>(carriedTags ?? []);
  const [errors, setErrors] = useState<{ description?: string; budget?: string }>({});
  const [busy, setBusy] = useState(false);

  if (!artistId) {
    return (
      <main className="mx-auto max-w-xl px-5 py-16 text-center">
        <h1 className="font-display text-3xl">Choose an artist first</h1>
        <p className="mt-3 text-muted-foreground">Use Find Your Artist or Artist Search to pick who you'd like to work with.</p>
        <Link to="/match" className="btn-primary mt-6 inline-flex">Find your artist</Link>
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
    if (refFile && (!refFile.type.startsWith("image/") || refFile.size > 5 * 1024 * 1024)) {
      toast.error("Reference must be an image under 5 MB"); return;
    }
    setBusy(true);
    try {
      let reference_image_path: string | null = null;
      if (refFile) {
        const ext = refFile.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
        const path = `${user!.id}/references/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("artworks").upload(path, refFile, { contentType: refFile.type });
        if (upErr) throw upErr;
        reference_image_path = path;
      }
      const { data: row, error: insErr } = await supabase
        .from("commission_requests")
        .insert({
          customer_id: user!.id,
          artist_id: artistId,
          description: check.data.description,
          budget: check.data.budget,
          deadline: check.data.deadline || null,
          art_type: artType || null,
          delivery_method: delivery,
          reference_image_path,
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
          <p className="label">Artwork type</p>
          <div className="flex gap-1.5" role="group">
            {(["traditional", "digital"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={artType === v} onClick={() => setArtType(artType === v ? "" : v)} className={artType === v ? "tag tag-active" : "tag"}>
                {v === "digital" ? "Digital" : "Traditional"}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="delivery">Preferred delivery method *</label>
          <select id="delivery" className="field" value={delivery} onChange={(e) => setDelivery(e.target.value as DeliveryMethod)}>
            <option value="digital_file">Digital file</option>
            <option value="physical_shipping">Physical shipping</option>
            <option value="pickup">Pickup in person</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="ref">Reference image (optional, max 5 MB)</label>
          <input id="ref" type="file" accept="image/*" className="field" onChange={(e) => setRefFile(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label className="label" htmlFor="deadline">Deadline (optional)</label>
          <input id="deadline" type="date" className="field" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </div>
        <div className="space-y-4">
          <p className="label">Selected tags (from your match — edit if needed)</p>
          {(["style", "type"] as const).map((c) => (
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
          After sending, you and the artist can discuss details on your requests page before they accept or decline. No payment is taken on this demo site.
        </p>
      </form>
    </main>
  );
}
