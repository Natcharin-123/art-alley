import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { mapTag, fetchArtistProfile, formatTHB, signedUrlMap, type Artwork } from "@/lib/marketplace";
import { ArtworkCard, DemoBadge, TagPill } from "@/components/site";
import { useSession } from "@/lib/auth";
import { parseMatchSearch } from "@/lib/match-search";
import { useI18n } from "@/lib/i18n";
import { HeartButton } from "@/components/favorites";
import { ArtistReviews, Stars, averageRating, useArtistReviews } from "@/components/reviews";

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
  const { t, tx, tagName } = useI18n();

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
        .select("id,title,description,price,image_path,status,created_at,artist_id,is_demo,availability,purpose,artwork_tags(tags(id,name,name_th,slug,category))")
        .eq("artist_id", id)
        .eq("status", "published")
        .order("created_at", { ascending: false });
      if (error) throw error;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (data ?? []).map((row: any): Artwork => ({
        id: row.id, title: row.title, description: row.description, price: Number(row.price),
        imagePath: row.image_path, status: row.status, createdAt: row.created_at, artistId: row.artist_id,
        artistName: "", tags: (row.artwork_tags ?? []).map((at: any) => at.tags).filter(Boolean).map(mapTag),
        isDemo: !!row.is_demo, availability: row.availability ?? "available", purpose: row.purpose ?? "for_sale",
      }));
    },
  });
  const reviewsQ = useArtistReviews(id);
  const avg = averageRating(reviewsQ.data ?? []);
  const paths = (artworksQ.data ?? []).map((a) => a.imagePath);
  const urlsQ = useQuery({ queryKey: ["signed-urls", paths], queryFn: () => signedUrlMap(paths), enabled: paths.length > 0 });

  if (profileQ.isLoading) return <main className="mx-auto max-w-5xl px-5 py-16 text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</main>;

  const profile = profileQ.data;
  const displayName = profile?.displayName || nameQ.data || "Unnamed artist";
  if (!profile && !nameQ.data) {
    return (
      <main className="mx-auto max-w-xl px-5 py-16 text-center">
        <h1 className="font-display text-3xl">{tx("Artist not found", "ไม่พบศิลปิน")}</h1>
        <Link to="/artists" className="btn-primary mt-6 inline-flex">{tx("Back to artists", "กลับไปหน้าศิลปิน")}</Link>
      </main>
    );
  }

  const artworks = (artworksQ.data ?? []).map((a) => ({ ...a, artistName: displayName }));
  const specialties = [...new Map((profile?.tags.length ? profile.tags : artworks.flatMap((a) => a.tags)).map((x) => [x.id, x])).values()];
  const forSale = artworks.filter((a) => a.purpose === "for_sale");
  const startingPrice = profile?.commissionMin ?? (forSale.length ? Math.min(...forSale.map((a) => a.price)) : null);
  const lead = artworks[0];
  return (
    <main>
      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-16 lg:grid-cols-[1fr_1.1fr] lg:items-end lg:px-8">
        <div>
          <p className="eyebrow flex items-center gap-3">{profile?.city || t("artist.portfolio")}{profile?.isDemo && <DemoBadge />}</p>
          <h1 className="mt-5 font-display text-[clamp(3rem,7vw,6rem)] leading-[0.95] tracking-tight">{displayName}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <HeartButton kind="artist" id={id} withLabel />
            {avg !== null && <span className="flex items-center gap-2 text-sm"><Stars value={avg} /> {avg.toFixed(1)} · {tx(`${reviewsQ.data!.length} commission review(s)`, `${reviewsQ.data!.length} รีวิวงานวาดตามสั่ง`)}</span>}
          </div>
          {specialties.length > 0 && (
            <div className="mt-8">
              <p className="label">{t("artist.specialties")}</p>
              <div className="flex flex-wrap gap-1.5">{specialties.map((x) => <TagPill key={x.id} name={tagName(x)} active={!!carry.tags?.includes(x.id)} />)}</div>
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-border pt-8">
            <div>
              <p className="label !mb-1">{t("artist.starting")}</p>
              <p className="font-display text-3xl">{startingPrice !== null ? formatTHB(startingPrice) : t("match.priceUnknown")}</p>
              <p className="mt-1 max-w-[16rem] text-xs text-muted-foreground">{tx("Starting price only — the final quote is agreed with the artist before they accept.", "ราคาเริ่มต้นเท่านั้น — ราคาสุดท้ายตกลงกับศิลปินก่อนรับงาน")}</p>
            </div>
            {profile?.commissionOpen ? (
              user?.id !== id && (
                <Link to="/commission" search={{ artist: id, tags: carry.tags, type: carry.type, budget: carry.max ?? carry.min }} className="btn-primary !px-8 !py-4 text-base">{t("artist.request")}</Link>
              )
            ) : (
              <span className="tag">{t("artists.closed")}</span>
            )}
          </div>
        </div>
        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-secondary p-8">
          {lead && urlsQ.data?.[lead.imagePath] ? (
            <img src={urlsQ.data[lead.imagePath]} alt={lead.title} className="max-h-full max-w-full object-contain shadow-[0_30px_60px_-25px_color-mix(in_oklab,var(--foreground)_50%,transparent)]" />
          ) : <span className="font-display text-2xl italic text-muted-foreground">{t("artist.portfolio")}</span>}
        </div>
      </section>

      {profile?.bio && (
        <section className="bg-secondary/60">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 py-16 md:grid-cols-[1fr_2fr] lg:px-8">
            <h2 className="font-display text-3xl">{t("artist.about")}</h2>
            <p className="whitespace-pre-line text-lg leading-relaxed">{profile.bio}</p>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <h2 className="section-title">{t("artist.portfolio")}</h2>
        {artworks.length === 0 ? (
          <p className="mt-6 text-muted-foreground">{t("artist.noWork")}</p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-3 lg:gap-x-8">
            {artworks.map((a) => <ArtworkCard key={a.id} a={a} imageUrl={urlsQ.data?.[a.imagePath]} />)}
          </div>
        )}
      </section>
      <ArtistReviews artistId={id} />
    </main>
  );
}
