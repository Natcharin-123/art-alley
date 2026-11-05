import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ImageIcon } from "lucide-react";
import {
  fetchMarketplaceArtists,
  fetchPublishedArtworks,
  fetchTags,
  formatTHB,
  signedUrlMap,
} from "@/lib/marketplace";
import {
  ArtworkCard,
  DemoBadge,
  PlaceholderCard,
} from "@/components/site";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Online Art Marketplace — A Platform Where Art Finds Its People" },
      {
        name: "description",
        content:
          "Discover original work by Thai artists and find a commission artist through transparent, rule-based tag matching.",
      },
      {
        property: "og:title",
        content:
          "Online Art Marketplace — A Platform Where Art Finds Its People",
      },
      {
        property: "og:description",
        content:
          "Discover original work by Thai artists and find a commission artist through transparent, rule-based tag matching.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

function Home() {
  const { t, tagName, locale } = useI18n();

  const tagsQ = useQuery({
    queryKey: ["tags"],
    queryFn: fetchTags,
  });

  const artworksQ = useQuery({
    queryKey: ["artworks", "published"],
    queryFn: fetchPublishedArtworks,
  });

  const artistsQ = useQuery({
    queryKey: ["marketplace-artists"],
    queryFn: fetchMarketplaceArtists,
  });

  // Use uploaded, published artwork with a real image path. Exclude test
  // listings from Home, and prioritize non-demo artists over labeled demos.
  const allArtworks = artworksQ.data ?? [];
  const featured = allArtworks
    .filter(
      (artwork) =>
        artwork.purpose === "for_sale" &&
        !!artwork.imagePath &&
        !/\btest\b|ทดสอบ/i.test(`${artwork.title} ${artwork.artistName}`),
    )
    .sort((a, b) => Number(a.isDemo) - Number(b.isDemo))
    .slice(0, 4);

  const artists = (artistsQ.data ?? [])
    .filter((a) => a.artworkCount > 0)
    .sort(
      (a, b) =>
        Number(a.isDemo) - Number(b.isDemo) ||
        a.name.localeCompare(b.name),
    )
    .slice(0, 3);

  const paths = [
    ...featured.map((a) => a.imagePath),
    ...artists
      .map((a) => a.coverPath)
      .filter((p): p is string => !!p),
  ];

  const urlsQ = useQuery({
    queryKey: ["signed-urls", paths],
    queryFn: () => signedUrlMap(paths),
    enabled: paths.length > 0,
  });

  const url = (p: string | null | undefined) =>
    p ? urlsQ.data?.[p] : undefined;

  const tags = tagsQ.data ?? [];
  const styles = tags.filter((x) => x.category === "style");
  const fill = artworksQ.isLoading || artworksQ.isError ? 0 : Math.max(0, 4 - featured.length);
  const heroArt = featured[0];
  const featuredLoading = artworksQ.isLoading || (featured.length > 0 && urlsQ.isLoading);
  const artistsLoading = artistsQ.isLoading || (artists.length > 0 && urlsQ.isLoading);

  return (
    <main>
      {/* Hero */}
      <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-14 pb-20 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:px-8 lg:pt-20">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <p className="eyebrow">{t("home.eyebrow")}</p>

          <h1 className="mt-6 font-display text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.95] tracking-tight">
            {t("home.title")}
          </h1>

          <p className="mt-8 max-w-lg text-lg leading-relaxed text-muted-foreground">
            {t("home.sub")}
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/match" className="btn-primary">
              {t("home.ctaFind")}
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link to="/explore" className="btn-ghost">
              {t("home.ctaExplore")}
            </Link>
          </div>
        </div>

        <div className="relative grid aspect-[5/6] grid-cols-5 grid-rows-6 gap-2 sm:gap-3 lg:aspect-auto lg:h-[600px]">
          <div className="col-span-3 row-span-6 flex items-center justify-center overflow-hidden rounded-2xl bg-secondary p-3 sm:p-8">
            {heroArt && url(heroArt.imagePath) ? (
              <img
                src={url(heroArt.imagePath)}
                alt={heroArt.title}
                className="max-h-full max-w-full object-contain shadow-[0_30px_60px_-25px_color-mix(in_oklab,var(--foreground)_50%,transparent)]"
              />
            ) : (
              <ImageIcon
                className="h-12 w-12 text-subtle"
                aria-hidden
              />
            )}
          </div>

          <div className="col-span-2 row-span-3 rounded-2xl bg-ink p-3 text-ink-foreground flex flex-col justify-end sm:p-5">
            <p className="font-display text-lg italic leading-tight sm:text-2xl">
              {t("home.tagline")}
            </p>
          </div>

          <div className="col-span-2 row-span-3 rounded-2xl bg-primary p-3 text-primary-foreground flex flex-col justify-between sm:p-5">
            <p className="eyebrow !text-primary-foreground/70">
              {t("home.findEyebrow")}
            </p>

            <Link
              to="/match"
              className="font-display text-lg leading-tight hover:underline sm:text-2xl"
            >
              {t("home.ctaFind")} →
            </Link>
          </div>

          {heroArt && (
            <Link
              to="/artworks/$id"
              params={{ id: heroArt.id }}
              className="absolute bottom-3 left-3 right-[42%] flex items-center justify-between gap-2 rounded-xl bg-card/95 px-3 py-2 shadow-lg backdrop-blur sm:bottom-5 sm:left-5 sm:gap-3 sm:rounded-full sm:px-5 sm:py-3"
            >
              <span className="min-w-0">
                <span className="eyebrow block truncate">
                  {heroArt.artistName}
                </span>
                <span className="block truncate font-display text-sm sm:text-lg">
                  {heroArt.title}
                </span>
              </span>

              <span className="hidden shrink-0 text-sm sm:inline">
                {formatTHB(heroArt.price)}
              </span>
            </Link>
          )}
        </div>
      </section>

      {/* Featured artworks */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <h2 className="section-title">
            {t("home.featured")}
          </h2>

          <Link
            to="/explore"
            className="link-underline shrink-0 text-sm"
          >
            {t("home.viewAll")}
          </Link>
        </div>

        {artworksQ.isError ? (
          <div role="alert" className="mt-10 rounded-2xl border border-border bg-secondary/30 p-8 text-center">
            <p className="text-sm text-muted-foreground">
              {locale === "th" ? "ไม่สามารถโหลดผลงานได้ในขณะนี้" : "Artworks could not be loaded right now."}
            </p>
            <button type="button" onClick={() => void artworksQ.refetch()} className="btn-ghost mt-4">
              {locale === "th" ? "ลองอีกครั้ง" : "Try again"}
            </button>
          </div>
        ) : featuredLoading ? (
          <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4" aria-busy="true" aria-label={locale === "th" ? "กำลังโหลดผลงาน" : "Loading artworks"}>
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-secondary" />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4 lg:gap-x-8">
            {featured.map((a) => (
              <ArtworkCard key={a.id} a={a} imageUrl={url(a.imagePath)} />
            ))}
            {Array.from({ length: fill }, (_, i) => (
              <PlaceholderCard key={i} kind={i % 2 ? "traditional" : "digital"} />
            ))}
          </div>
        )}
      </section>

      {/* Discover your style */}
      <section className="bg-secondary/60">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[1fr_1.4fr] lg:px-8">
          <div>
            <h2 className="section-title">
              {t("home.styleTitle")}
            </h2>

            <p className="mt-5 max-w-sm text-muted-foreground">
              {t("home.styleSub")}
            </p>
          </div>

          <div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(["traditional", "digital"] as const).map((k) => (
                <Link
                  key={k}
                  to="/match"
                  search={{ type: k }}
                  className="group rounded-2xl bg-card p-6 transition hover:bg-foreground hover:text-background"
                >
                  <p className="eyebrow group-hover:!text-background/60">
                    {t("match.type")}
                  </p>

                  <p className="mt-6 font-display text-3xl md:text-4xl">
                    {locale === "th" ? (k === "traditional" ? "งานวาดมือ" : "งานดิจิทัล") : t(`match.${k}`)}
                  </p>
                </Link>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {styles.map((s) => (
                <Link
                  key={s.id}
                  to="/match"
                  search={{ tags: [s.id] }}
                  className="rounded-full border border-foreground/15 bg-card px-5 py-2.5 font-display text-lg transition hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                  {tagName(s)}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Find your artist feature */}
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-24 lg:grid-cols-2 lg:items-center lg:px-8">
        <div>
          <p className="eyebrow">
            {t("home.findEyebrow")}
          </p>

          <h2 className="mt-5 section-title">
            {t("home.findTitle")}
          </h2>

          <p className="mt-6 max-w-lg text-muted-foreground leading-relaxed">
            {t("home.findText")}
          </p>

          <Link to="/match" className="btn-primary mt-8">
            {t("home.ctaFind")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ol className="space-y-3">
          {(
            [
              "home.findRule1",
              "home.findRule2",
              "home.findRule3",
            ] as const
          ).map((k, i) => (
            <li
              key={k}
              className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-border bg-card px-5 py-6 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-6 sm:px-6"
            >
              <span className="font-display text-5xl leading-none text-primary tabular-nums">
                0{i + 1}
              </span>

              <span className="min-w-0 font-display text-xl leading-snug sm:text-2xl">
                {t(k)}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* Featured artists */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <h2 className="section-title">
            {t("home.artistsTitle")}
          </h2>

          <Link
            to="/artists"
            className="link-underline shrink-0 text-sm"
          >
            {t("home.viewAll")}
          </Link>
        </div>

        {artistsQ.isError ? (
          <div role="alert" className="mt-10 rounded-2xl border border-border bg-secondary/30 p-8 text-center">
            <p className="text-sm text-muted-foreground">
              {locale === "th" ? "ไม่สามารถโหลดรายชื่อศิลปินได้ในขณะนี้" : "Artists could not be loaded right now."}
            </p>
            <button type="button" onClick={() => void artistsQ.refetch()} className="btn-ghost mt-4">
              {locale === "th" ? "ลองอีกครั้ง" : "Try again"}
            </button>
          </div>
        ) : artistsLoading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-3" aria-busy="true" aria-label={locale === "th" ? "กำลังโหลดศิลปิน" : "Loading artists"}>
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-secondary" />
            ))}
          </div>
        ) : artists.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
            {t("home.artistsEmpty")}
          </p>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {artists.map((a, i) => (
              <Link
                key={a.id}
                to="/artists/$id"
                params={{ id: a.id }}
                className={`group block ${
                  i === 1 ? "md:mt-16" : ""
                }`}
              >
                <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-secondary">
                  {url(a.coverPath) ? (
                    <img
                      src={url(a.coverPath)}
                      alt={a.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ImageIcon
                        className="h-10 w-10 text-subtle"
                        aria-hidden
                      />
                    </div>
                  )}
                </div>

                <h3 className="mt-5 flex flex-wrap items-center gap-3 break-words font-display text-2xl sm:text-3xl">
                  {a.name}
                  {a.isDemo && <DemoBadge />}
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  {a.tags
                    .filter((x) => x.category !== "medium")
                    .slice(0, 3)
                    .map((x) => tagName(x))
                    .join(" · ")}

                  {a.startingPrice !== null &&
                    ` — ${t("match.from")} ${formatTHB(
                      a.startingPrice,
                    )}`}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <h2 className="section-title">
          {t("home.how")}
        </h2>

        <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
          {(
            [
              "home.step1",
              "home.step2",
              "home.step3",
              "home.step4",
            ] as const
          ).map((k, i) => (
            <li key={k} className="bg-background p-7">
              <span className="font-display text-6xl text-primary">
                {i + 1}
              </span>

              <p className="mt-6 text-sm leading-relaxed">
                {t(k)}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Dark artist invite */}
      <section className="px-3 lg:px-5">
        <div className="mx-auto max-w-7xl rounded-[2rem] bg-ink px-6 py-20 text-ink-foreground md:px-16 md:py-28">
          <p className="eyebrow !text-ink-foreground/60">
            {t("home.joinEyebrow")}
          </p>

          <h2 className="mt-6 max-w-3xl font-display text-5xl leading-[1] md:text-7xl">
            {t("home.joinTitle")}
          </h2>

          <p className="mt-8 max-w-xl text-ink-foreground/70 leading-relaxed">
            {t("home.joinText")}
          </p>

          <Link
            to="/auth"
            className="mt-10 inline-flex items-center gap-2 rounded-full bg-ink-foreground px-7 py-3 text-sm font-medium text-ink transition hover:opacity-90"
          >
            {t("home.artistBtn")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
