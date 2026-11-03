import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchArtwork, fetchArtistProfile, formatTHB, signedUrlMap } from "@/lib/marketplace";
import { useSession } from "@/lib/auth";
import { TagPill } from "@/components/site";

export const Route = createFileRoute("/artworks/$id")({
  head: () => ({
    meta: [
      { title: "Artwork — Online Art Marketplace" },
      { name: "description", content: "View artwork details, tags, price and the artist behind it." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ArtworkPage,
});

function ArtworkPage() {
  const { id } = Route.useParams();
  const { user } = useSession();
  const queryClient = useQueryClient();

  const artworkQ = useQuery({ queryKey: ["artwork", id], queryFn: () => fetchArtwork(id) });
  const artwork = artworkQ.data;
  const artistQ = useQuery({
    queryKey: ["artist", artwork?.artistId],
    queryFn: () => fetchArtistProfile(artwork!.artistId),
    enabled: !!artwork,
  });
  const urlQ = useQuery({
    queryKey: ["signed-urls", [artwork?.imagePath]],
    queryFn: () => signedUrlMap([artwork!.imagePath]),
    enabled: !!artwork,
  });
  const favQ = useQuery({
    queryKey: ["favorite", user?.id, id],
    queryFn: async () => {
      const { data } = await supabase.from("favorites").select("artwork_id").eq("user_id", user!.id).eq("artwork_id", id).maybeSingle();
      return !!data;
    },
    enabled: !!user,
  });

  if (artworkQ.isLoading) return <main className="mx-auto max-w-5xl px-5 py-16 text-muted-foreground">Loading…</main>;
  if (!artwork || (artwork.status !== "published" && artwork.artistId !== user?.id)) {
    return (
      <main className="mx-auto max-w-xl px-5 py-16 text-center">
        <h1 className="font-display text-3xl">Artwork not found</h1>
        <p className="mt-3 text-muted-foreground">This listing may have been unpublished or removed.</p>
        <Link to="/" className="btn-primary mt-6 inline-flex">Back to discovery</Link>
      </main>
    );
  }

  const isFav = favQ.data ?? false;
  const toggleFav = async () => {
    if (!user) return;
    const { error } = isFav
      ? await supabase.from("favorites").delete().eq("user_id", user.id).eq("artwork_id", id)
      : await supabase.from("favorites").insert({ user_id: user.id, artwork_id: id });
    if (error) toast.error("Could not update favorites");
    else queryClient.invalidateQueries({ queryKey: ["favorite", user.id, id] });
  };

  const artist = artistQ.data;
  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="overflow-hidden rounded-lg bg-muted">
          {urlQ.data?.[artwork.imagePath] ? (
            <img src={urlQ.data[artwork.imagePath]} alt={artwork.title} className="w-full object-cover" />
          ) : (
            <div className="flex aspect-[4/5] w-full items-center justify-center text-muted-foreground">
              <ImageIcon className="h-12 w-12" aria-hidden />
            </div>
          )}
        </div>
        <div>
          <h1 className="font-display text-4xl leading-tight">{artwork.title}</h1>
          <p className="mt-2 text-muted-foreground">
            by <Link to="/artists/$id" params={{ id: artwork.artistId }} className="underline">{artwork.artistName}</Link>
          </p>
          <p className="mt-4 text-2xl font-medium">{formatTHB(artwork.price)}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">{artwork.tags.map((t) => <TagPill key={t.id} name={t.name} />)}</div>
          {artwork.description && <p className="mt-6 whitespace-pre-line text-sm leading-relaxed">{artwork.description}</p>}

          <div className="mt-8 flex flex-wrap gap-3">
            {user ? (
              <button type="button" onClick={toggleFav} className="btn-ghost inline-flex items-center gap-2" aria-pressed={isFav}>
                <Heart className={`h-4 w-4 ${isFav ? "fill-primary text-primary" : ""}`} aria-hidden />
                {isFav ? "Saved to favorites" : "Save to favorites"}
              </button>
            ) : (
              <Link to="/auth" className="btn-ghost">Sign in to save favorites</Link>
            )}
            {artist?.commissionOpen && user?.id !== artwork.artistId && (
              <Link to="/commission" search={{ artist: artwork.artistId }} className="btn-primary">Request a commission</Link>
            )}
          </div>
          {artist?.commissionOpen && (
            <p className="mt-3 text-sm text-muted-foreground">
              This artist accepts commissions{artist.commissionMin !== null && ` (from ${formatTHB(artist.commissionMin)})`}.
            </p>
          )}
          <p className="mt-6 text-xs text-muted-foreground">
            Demo notice: purchases and payments are not processed on this site.
          </p>
        </div>
      </div>
    </main>
  );
}
