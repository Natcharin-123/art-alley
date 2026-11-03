import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { RequestThread } from "@/components/request-thread";
import { useSession } from "@/lib/auth";
import {
  fetchArtistProfile, fetchIncomingRequests, fetchMyArtworks, formatTHB, type CommissionRequest,
} from "@/lib/marketplace";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Artist Studio — Online Art Marketplace" },
      { name: "description", content: "Manage your artist profile, listings and commission requests." },
    ],
  }),
  component: DashboardPage,
});

const STATUS_STYLES: Record<string, string> = {
  published: "tag tag-active",
  draft: "tag",
  unpublished: "tag",
};

function DashboardPage() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const userId = user?.id ?? "";

  const profileQ = useQuery({ queryKey: ["artist", userId], queryFn: () => fetchArtistProfile(userId), enabled: !!user });
  const artworksQ = useQuery({ queryKey: ["my-artworks", userId], queryFn: () => fetchMyArtworks(userId), enabled: !!user });
  const requestsQ = useQuery({ queryKey: ["incoming-requests", userId], queryFn: () => fetchIncomingRequests(userId), enabled: !!user });
  const nameQ = useQuery({
    queryKey: ["profile-name", userId],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("display_name").eq("id", userId).single();
      return data?.display_name ?? "";
    },
    enabled: !!user,
  });

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [commissionOpen, setCommissionOpen] = useState(false);
  const [commissionMin, setCommissionMin] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (nameQ.data !== undefined && displayName === "") setDisplayName(nameQ.data);
  }, [nameQ.data]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const p = profileQ.data;
    if (p) {
      setBio(p.bio);
      setCity(p.city ?? "");
      setCommissionOpen(p.commissionOpen);
      setCommissionMin(p.commissionMin === null ? "" : String(p.commissionMin));
    }
  }, [profileQ.data]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) { toast.error("Display name is required"); return; }
    const min = commissionMin.trim() === "" ? null : Number(commissionMin);
    if (min !== null && (isNaN(min) || min < 0)) { toast.error("Minimum commission must be a positive number"); return; }
    setSaving(true);
    const { error: nameErr } = await supabase.from("profiles").update({ display_name: displayName.trim() }).eq("id", userId);
    const { error: profileErr } = await supabase.from("artist_profiles").upsert({
      user_id: userId,
      bio: bio.trim(),
      city: city.trim() || null,
      commission_open: commissionOpen,
      commission_min: min,
    });
    setSaving(false);
    if (nameErr || profileErr) { toast.error("Could not save profile"); return; }
    toast.success("Profile saved");
    queryClient.invalidateQueries({ queryKey: ["artist", userId] });
    queryClient.invalidateQueries({ queryKey: ["profile-name", userId] });
  };

  const setStatus = async (artworkId: string, status: "published" | "unpublished") => {
    const { error } = await supabase.from("artworks").update({ status, updated_at: new Date().toISOString() }).eq("id", artworkId);
    if (error) { toast.error("Could not update listing"); return; }
    queryClient.invalidateQueries({ queryKey: ["my-artworks", userId] });
  };

  const removeArtwork = async (artworkId: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    const { error } = await supabase.from("artworks").delete().eq("id", artworkId);
    if (error) { toast.error("Could not delete listing"); return; }
    toast.success("Listing deleted");
    queryClient.invalidateQueries({ queryKey: ["my-artworks", userId] });
  };

  const respond = async (req: CommissionRequest, status: "accepted" | "declined") => {
    const { error } = await supabase
      .from("commission_requests")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", req.id);
    if (error) { toast.error("Could not update the request"); return; }
    toast.success(`Request ${status}`);
    queryClient.invalidateQueries({ queryKey: ["incoming-requests", userId] });
  };

  const hasProfile = !!profileQ.data;

  if (!user) return <main className="mx-auto max-w-5xl px-5 py-16 text-muted-foreground">Loading…</main>;

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 space-y-14">
      <section>
        <h1 className="font-display text-4xl">Artist studio</h1>
        <p className="mt-2 text-muted-foreground">Your public profile, your listings, and commission requests from customers.</p>

        <form onSubmit={saveProfile} className="mt-8 max-w-xl space-y-5 rounded-lg border border-border bg-card p-6">
          <h2 className="font-display text-2xl">Artist profile</h2>
          {!hasProfile && !profileQ.isLoading && (
            <p className="text-sm rounded-md bg-secondary p-3">Create your artist profile so customers can learn about you and request commissions.</p>
          )}
          <div>
            <label className="label" htmlFor="dn">Display name *</label>
            <input id="dn" className="field" maxLength={100} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="bio">Biography</label>
            <textarea id="bio" rows={4} className="field" maxLength={1000} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Your background, techniques, themes…" />
          </div>
          <div>
            <label className="label" htmlFor="city">City</label>
            <input id="city" className="field" maxLength={100} value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <div className="flex items-center gap-3">
            <input id="co" type="checkbox" className="h-4 w-4" checked={commissionOpen} onChange={(e) => setCommissionOpen(e.target.checked)} />
            <label htmlFor="co" className="text-sm">I am open for commission requests</label>
          </div>
          {commissionOpen && (
            <div>
              <label className="label" htmlFor="cm">Minimum commission (THB)</label>
              <input id="cm" type="number" min={0} className="field" value={commissionMin} onChange={(e) => setCommissionMin(e.target.value)} />
            </div>
          )}
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
          {hasProfile && (
            <Link to="/artists/$id" params={{ id: userId }} className="ml-4 text-sm underline">View public profile</Link>
          )}
        </form>
      </section>

      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl">Your listings</h2>
          <Link to="/upload" className="btn-primary">Upload artwork</Link>
        </div>
        {artworksQ.isLoading ? (
          <p className="mt-4 text-muted-foreground">Loading…</p>
        ) : (artworksQ.data ?? []).length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-border p-10 text-center">
            <p className="font-display text-xl">No listings yet</p>
            <p className="mt-2 text-sm text-muted-foreground">Upload your first artwork to appear in the marketplace.</p>
            <Link to="/upload" className="btn-primary mt-5 inline-flex">Upload your first artwork</Link>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-border rounded-lg border border-border bg-card">
            {(artworksQ.data ?? []).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium">{a.title}</p>
                  <p className="text-sm text-muted-foreground">{formatTHB(a.price)} · <span className={STATUS_STYLES[a.status]}>{a.status}</span></p>
                </div>
                <div className="flex flex-wrap gap-2 text-sm">
                  <Link to="/edit/$id" params={{ id: a.id }} className="btn-ghost !px-3 !py-1.5">Edit</Link>
                  {a.status !== "published" ? (
                    <button type="button" onClick={() => setStatus(a.id, "published")} className="btn-ghost !px-3 !py-1.5">Publish</button>
                  ) : (
                    <button type="button" onClick={() => setStatus(a.id, "unpublished")} className="btn-ghost !px-3 !py-1.5">Unpublish</button>
                  )}
                  <button type="button" onClick={() => removeArtwork(a.id, a.title)} className="btn-ghost !px-3 !py-1.5 text-destructive">Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl">Incoming commission requests</h2>
        {requestsQ.isLoading ? (
          <p className="mt-4 text-muted-foreground">Loading…</p>
        ) : (requestsQ.data ?? []).length === 0 ? (
          <p className="mt-4 text-muted-foreground">No requests yet. Open your profile for commissions to receive them.</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {(requestsQ.data ?? []).map((r) => (
              <li key={r.id} className="rounded-lg border border-border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{r.customerName}</p>
                  <span className={r.status === "pending" ? "tag" : "tag tag-active"}>{r.status}</span>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm">{r.description}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Budget {formatTHB(r.budget)}{r.deadline && ` · deadline ${r.deadline}`}
                </p>
                {r.tags.length > 0 && (
                  <p className="mt-1 text-xs text-muted-foreground">Tags: {r.tags.map((t) => t.name).join(", ")}</p>
                )}
                <RequestThread request={r} userId={userId} />
                {r.status === "pending" && (
                  <div className="mt-4 flex gap-2">
                    <button type="button" onClick={() => respond(r, "accepted")} className="btn-primary !px-4 !py-1.5">Accept</button>
                    <button type="button" onClick={() => respond(r, "declined")} className="btn-ghost !px-4 !py-1.5">Decline</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
