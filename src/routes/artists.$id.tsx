
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  mapTag,
  fetchArtistProfile,
  formatTHB,
  signedUrlMap,
  type Artwork,
} from "@/lib/marketplace";
import {
  ArtworkCard,
  DemoBadge,
  TagPill,
} from "@/components/site";
import { useSession } from "@/lib/auth";
import { parseMatchSearch } from "@/lib/match-search";
import { useI18n } from "@/lib/i18n";
import { HeartButton } from "@/components/favorites";
import {
  ArtistReviews,
  Stars,
  averageRating,
  useArtistReviews,
} from "@/components/reviews";

export const Route = createFileRoute("/artists/$id")({
  validateSearch: parseMatchSearch,
  head: () => ({
    meta: [
      { title: "Artist Profile — Online Art Marketplace" },
      {
        name: "description",
        content: "View an artist's profile and their published portfolio.",
      },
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

  const profileQ = useQuery({
    queryKey: ["artist", id],
    queryFn: () => fetchArtistProfile(id),
  });

  const nameQ = useQuery({
    queryKey: ["profile-name", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return data?.display_name ?? "";
    },
  });

  const artworksQ = useQuery({
    queryKey: ["artist-artworks", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("artworks")
        .select(
          "id,title,description,price,image_path,status,created_at,artist_id,is_demo,availability,purpose,artwork_tags(tags(id,name,name_th,slug,category))",
        )
        .eq("artist_id", id)
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (error) throw error;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (data ?? []).map((row: any): Artwork => ({
        id: row.id,
        title: row.title,
        description: row.description,
        price: Number(row.price),
        imagePath: row.image_path,
        status: row.status,
        createdAt: row.created_at,
        artistId: row.artist_id,
        artistName: "",
        tags: (row.artwork_tags ?? [])
          .map((at: any) => at.tags)
          .filter(Boolean)
          .map(mapTag),
        isDemo: !!row.is_demo,
        availability: row.availability ?? "available",
        purpose: row.purpose ?? "for_sale",
      }));
    },
  });

  const reviewsQ = useArtistReviews(id);
  const reviewCount = reviewsQ.data?.length ?? 0;
  const avg = averageRating(reviewsQ.data ?? []);

  const paths = (artworksQ.data ?? [])
    .map((a) => a.imagePath)
    .filter((path): path is string => !!path);

  const urlsQ = useQuery({
    queryKey: ["signed-urls", paths],
    queryFn: () => signedUrlMap(paths),
    enabled: paths.length > 0,
  });

  if (profileQ.isLoading || nameQ.isLoading) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8" aria-busy="true">
        <span className="sr-only">{tx("Loading artist profile…", "กำลังโหลดโปรไฟล์ศิลปิน…")}</span>
        <div className="grid animate-pulse gap-12 lg:grid-cols-2 lg:items-center">
          <div className="space-y-6">
            <div className="h-4 w-28 rounded bg-secondary" />
            <div className="h-16 w-3/4 rounded bg-secondary" />
            <div className="h-6 w-1/2 rounded bg-secondary" />
            <div className="mt-10 h-36 rounded-2xl bg-secondary" />
          </div>
          <div className="aspect-[4/3] rounded-2xl bg-secondary" />
        </div>
      </main>
    );
  }

  if (profileQ.isError || nameQ.isError) {
    return (
      <main className="mx-auto max-w-xl px-5 py-16 text-center">
        <h1 className="font-display text-3xl">
          {tx(
            "Unable to load artist profile",
            "ไม่สามารถโหลดโปรไฟล์ศิลปินได้",
          )}
        </h1>

        <p className="mt-4 text-muted-foreground">
          {tx(
            "Please try again.",
            "กรุณาลองอีกครั้ง",
          )}
        </p>

        <button
          type="button"
          className="btn-primary mt-6"
          onClick={() => {
            void profileQ.refetch();
            void nameQ.refetch();
          }}
        >
          {tx("Try again", "ลองอีกครั้ง")}
        </button>
      </main>
    );
  }

  const profile = profileQ.data;
  const displayName =
    profile?.displayName ||
    nameQ.data ||
    "Unnamed artist";

  if (!profile && !nameQ.data) {
    return (
      <main className="mx-auto max-w-xl px-5 py-16 text-center">
        <h1 className="font-display text-3xl">
          {tx("Artist not found", "ไม่พบศิลปิน")}
        </h1>

        <Link
          to="/artists"
          className="btn-primary mt-6 inline-flex"
        >
          {tx("Back to artists", "กลับไปหน้าศิลปิน")}
        </Link>
      </main>
    );
  }

  const artworks = (artworksQ.data ?? []).map((a) => ({
    ...a,
    artistName: displayName,
  }));

  const specialties = [
    ...new Map(
      (
        profile?.tags.length
          ? profile.tags
          : artworks.flatMap((a) => a.tags)
      ).map((x) => [x.id, x] as const),
    ).values(),
  ];

  const forSale = artworks.filter(
    (a) => a.purpose === "for_sale",
  );

  const commissionPrice = profile?.commissionMin ?? null;

  const artworkStartingPrice = forSale.length
    ? Math.min(...forSale.map((a) => a.price))
    : null;

  const lead = artworks.find(
    (a) => a.imagePath && urlsQ.data?.[a.imagePath],
  );

  const commissionOpen = profile?.commissionOpen ?? false;
  const isOwner = user?.id === id;

  return (
    <main>
      {/* Artist introduction */}
      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-16 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:px-8">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <p className="eyebrow">
              {profile?.city || t("artist.portfolio")}
            </p>

            {profile?.isDemo && <DemoBadge />}
          </div>

          <h1 className="mt-5 break-words font-display text-[clamp(2.75rem,5vw,4.75rem)] leading-[1.02] tracking-tight">
            {displayName}
          </h1>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <HeartButton
              kind="artist"
              id={id}
              withLabel
            />

            {avg !== null && (
              <span className="flex flex-wrap items-center gap-2 text-sm">
                <Stars value={avg} />

                <span>{avg.toFixed(1)}</span>

                <span className="text-muted-foreground">
                  ·{" "}
                  {tx(
                    `${reviewCount} commission review(s)`,
                    `${reviewCount} รีวิวงานวาดตามสั่ง`,
                  )}
                </span>
              </span>
            )}
          </div>

          {/* Specialties */}
          {specialties.length > 0 && (
            <div className="mt-8">
              <p className="label">
                {t("artist.specialties")}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {specialties.map((x) => (
                  <TagPill
                    key={x.id}
                    name={tagName(x)}
                    active={!!carry.tags?.includes(x.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Commission information */}
          <div className="mt-8 border-t border-border pt-8">
            <div className="flex flex-wrap items-center gap-3">
              <span
                role="status"
                className={
                  commissionOpen
                    ? "inline-flex items-center gap-2 rounded-full border border-emerald-600/20 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800"
                    : "inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs font-medium text-muted-foreground"
                }
              >
                <span
                  aria-hidden="true"
                  className={
                    commissionOpen
                      ? "h-2 w-2 shrink-0 rounded-full bg-emerald-600"
                      : "h-2 w-2 shrink-0 rounded-full bg-muted-foreground/60"
                  }
                />

                {commissionOpen
                  ? t("artists.open")
                  : t("artists.closed")}
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <p className="label !mb-1">
                  {t("artist.starting")}
                </p>

                <p className="font-display text-3xl">
                  {commissionPrice !== null
                    ? formatTHB(commissionPrice)
                    : t("match.priceUnknown")}
                </p>

                <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground">
                  {tx(
                    "Commission starting price only — the final quote is agreed with the artist before they accept.",
                    "ราคาเริ่มต้นสำหรับงานจ้างวาดเท่านั้น — ราคาสุดท้ายต้องตกลงกับศิลปินก่อนรับงาน",
                  )}
                </p>
              </div>

              {commissionOpen && !isOwner && (
                <Link
                  to="/commission"
                  search={{
                    artist: id,
                    tags: carry.tags,
                    type: carry.type,
                    budget: carry.max ?? carry.min,
                  }}
                  className="btn-primary inline-flex w-fit shrink-0 !px-8 !py-4 text-base"
                >
                  {t("artist.request")}
                </Link>
              )}
            </div>

            {commissionPrice === null &&
              artworkStartingPrice !== null && (
                <p className="mt-5 text-xs text-muted-foreground">
                  {tx(
                    "Artwork prices start from",
                    "ราคาผลงานที่วางขายเริ่มต้น",
                  )}{" "}
                  {formatTHB(artworkStartingPrice)}
                  {" · "}
                  {tx(
                    "This is not a commission quote.",
                    "ราคานี้ไม่ใช่ราคาจ้างวาด",
                  )}
                </p>
              )}
          </div>
        </div>

        {/* Featured artwork */}
        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-secondary p-5 sm:p-8">
          {lead && urlsQ.data?.[lead.imagePath] ? (
            <img
              src={urlsQ.data[lead.imagePath]}
              alt={lead.title}
              loading="lazy"
              className="max-h-full max-w-full object-contain shadow-[0_30px_60px_-25px_color-mix(in_oklab,var(--foreground)_50%,transparent)]"
            />
          ) : (
            <div className="text-center" role="status">
              <span className="font-display text-2xl italic text-muted-foreground">
                {artworksQ.isLoading || urlsQ.isLoading
                  ? tx("Loading artwork…", "กำลังโหลดรูปผลงาน…")
                  : t("artist.portfolio")}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* About artist */}
      {profile?.bio && (
        <section className="bg-secondary/60">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 py-16 md:grid-cols-[1fr_2fr] lg:px-8">
            <h2 className="font-display text-3xl">
              {t("artist.about")}
            </h2>

            <p className="whitespace-pre-line text-lg leading-relaxed">
              {profile.bio}
            </p>
          </div>
        </section>
      )}

      {/* Portfolio */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <h2 className="section-title">
          {t("artist.portfolio")}
        </h2>

        {artworksQ.isLoading ? (
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-3 lg:gap-x-8" aria-busy="true">
            <span className="sr-only">{tx("Loading artworks…", "กำลังโหลดผลงาน…")}</span>
            {[0, 1, 2].map((i) => (
              <div key={i} className="animate-pulse space-y-3">
                <div className="aspect-[3/4] rounded-2xl bg-secondary" />
                <div className="h-5 w-3/4 rounded bg-secondary" />
                <div className="h-4 w-1/2 rounded bg-secondary" />
              </div>
            ))}
          </div>
        ) : artworksQ.isError ? (
          <div className="mt-6 rounded-2xl border border-border bg-card p-6">
            <p className="text-muted-foreground">
              {tx(
                "Unable to load artworks.",
                "ไม่สามารถโหลดผลงานได้",
              )}
            </p>

            <button
              type="button"
              className="btn-ghost mt-4"
              onClick={() => void artworksQ.refetch()}
            >
              {tx("Try again", "ลองอีกครั้ง")}
            </button>
          </div>
        ) : artworks.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground sm:p-12">
            {t("artist.noWork")}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-3 lg:gap-x-8">
            {artworks.map((a) => (
              <ArtworkCard
                key={a.id}
                a={a}
                imageUrl={urlsQ.data?.[a.imagePath]}
              />
            ))}
          </div>
        )}
      </section>

      {/* Reviews */}
      <ArtistReviews artistId={id} />
    </main>
  );
}
