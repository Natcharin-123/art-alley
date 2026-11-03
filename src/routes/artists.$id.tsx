import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { fetchArtistProfile, formatTHB, signedUrlMap, type Artwork } from "@/lib/marketplace";
import { ArtworkCard, TagPill } from "@/components/site";
import { useSession } from "@/lib/auth";
import { parseMatchSearch } from "@/lib/match-search";

export const Route = createFileRoute("/artists/$id")({
  validateSearch: parseMatchSearch,
  head: () => ({
    meta: [
      { title: "Artist Profile — Online Art Marketplace" },
      { name: "description", content: "View an artist's profile and their published portfolio." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ArtistPage,
});

function ArtistPage() {
  const { id } = Route.useParams();
  const { user } = useSession();
  const carry = Route.useSearch();

  const profileQ = useQuery({ queryKey: ["artist", id], queryFn: () => fetchArtistProfile(id) });
  const nameQ = useQuery({
    queryKey: ["profile-name", id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("display_name").eq("id", id).maybeSingle();
      return data?.display_name ?? "";
    },
  });
  const artworksQ = useQuery({
    queryKey: ["artist-artworks", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("artworks")
        .select("id,title,description,price,image_path,status,created_at,artist_id,artwork_tags(tags(id,name,slug,category))")
        .eq("artist_id", id)
        .eq("status", "published")
        .order("created_at", { ascending: false });
      if (error) throw error;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (data ?? []).map((row: any): Artwork => ({
        id: row.id, title: row.title, description: row.description, price: Number(row.price),
        imagePath: row.image_path, status: row.status, createdAt: row.created_at, artistId: row.artist_id,
        artistName: "", tags: (row.artwork_tags ?? []).map((at: any) => at.tags).filter(Boolean),
      }));
    },
  });
  const paths = (artworksQ.data ?? []).map((a) => a.imagePath);
  const urlsQ = useQuery({ queryKey: ["signed-urls", paths], queryFn: () => signedUrlMap(paths), enabled: paths.length > 0 });

  if (profileQ.isLoading) return <main className="mx-auto max-w-5xl px-5 py-16 text-muted-foreground">Loading…</main>;

  const profile = profileQ.data;
  const displayName = profile?.displayName || nameQ.data || "Unnamed artist";
  if (!profile && !nameQ.data) {
    return (
      <main className="mx-auto max-w-xl px-5 py-16 text-center">
        <h1 className="font-display text-3xl">Artist not found</h1>
        <Link to="/" className="btn-primary mt-6 inline-flex">Back to discovery</Link>
      </main>
    );
  }

  const artworks = (artworksQ.data ?? []).map((a) => ({ ...a, artistName: displayName }));
  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <section className="mb-10 max-w-2xl">
        <h1 className="font-display text-4xl md:text-5xl leading-tight">{displayName}</h1>
        {profile?.city && <p className="mt-1 text-sm text-muted-foreground">{profile.city}</p>}
        {profile?.bio && <p className="mt-4 whitespace-pre-line text-muted-foreground">{profile.bio}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {profile?.commissionOpen ? (
            <>
              <span className="tag tag-active">Open for commissions</span>
              {profile.commissionMin !== null && <span className="text-sm text-muted-foreground">from {formatTHB(profile.commissionMin)}</span>}
              {user?.id !== id && (
                <Link to="/commission" search={{ artist: id, tags: carry.tags, type: carry.type, budget: carry.max ?? carry.min }} className="btn-primary">Request a commission</Link>
              )}
            </>
          ) : (
            <span className="tag">Not currently taking commissions</span>
          )}
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl">Published work</h2>
        {artworks.length === 0 ? (
          <p className="mt-4 text-muted-foreground">This artist has not published any artwork yet.</p>
        ) : (
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {artworks.map((a) => <ArtworkCard key={a.id} a={a} imageUrl={urlsQ.data?.[a.imagePath]} />)}
          </div>
        )}
      </section>
    </main>
  );
}
