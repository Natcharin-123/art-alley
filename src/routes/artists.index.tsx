
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchMarketplaceArtists, formatTHB } from "@/lib/marketplace";
import { useI18n } from "@/lib/i18n";
import { DemoBadge } from "@/components/site";

export const Route = createFileRoute("/artists/")({
  validateSearch: (s: Record<string, unknown>): { q?: string | undefined } => ({
    q: typeof s["q"] === "string" && s["q"] ? s["q"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Artist Search — Online Art Marketplace" },
      {
        name: "description",
        content: "Search Thai artists directly by name or city and request a commission.",
      },
      {
        property: "og:title",
        content: "Artist Search — Online Art Marketplace",
      },
      {
        property: "og:description",
        content: "Search Thai artists directly by name or city and request a commission.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ArtistSearch,
});

function ArtistSearch() {
  const { t, locale } = useI18n();
  const { q = "" } = Route.useSearch();
  const navigate = useNavigate({ from: "/artists/" });

  const artistsQ = useQuery({
    queryKey: ["marketplace-artists"],
    queryFn: fetchMarketplaceArtists,
  });

  const needle = q.trim().toLowerCase();

  const results = (artistsQ.data ?? [])
    .filter(
      (a) =>
        !needle ||
        `${a.name} ${a.city ?? ""}`.toLowerCase().includes(needle),
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="font-display text-[clamp(3rem,6vw,5rem)] leading-[0.95] tracking-tight">
        {t("artists.title")}
      </h1>

      <p className="mt-3 text-muted-foreground">
        {t("artists.sub")}
      </p>

      <label htmlFor="aq" className="sr-only">
        {t("artists.placeholder")}
      </label>

      <input
        id="aq"
        type="search"
        className="field mt-6 w-full max-w-md"
        placeholder={t("artists.placeholder")}
        maxLength={80}
        value={q}
        onChange={(e) =>
          navigate({
            search: { q: e.target.value || undefined },
            replace: true,
          })
        }
      />

      {artistsQ.isLoading ? (
        <p className="mt-8 text-muted-foreground" role="status">
          {locale === "th" ? "กำลังโหลดรายชื่อศิลปิน..." : "Loading artists..."}
        </p>
      ) : artistsQ.isError ? (
        <div
          className="mt-8 rounded-2xl border border-border bg-card p-6"
          role="alert"
        >
          <p className="text-muted-foreground">
            {locale === "th"
              ? "ไม่สามารถโหลดรายชื่อศิลปินได้ กรุณาลองอีกครั้ง"
              : "Unable to load artists. Please try again."}
          </p>

          <button
            type="button"
            className="btn-primary mt-4"
            onClick={() => artistsQ.refetch()}
          >
            {locale === "th" ? "ลองอีกครั้ง" : "Try again"}
          </button>
        </div>
      ) : results.length === 0 ? (
        <p className="mt-8 text-muted-foreground" role="status">
          {t("artists.none")}
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {results.map((a) => (
            <li
              key={a.id}
              className="flex flex-col gap-4 p-4 transition-colors hover:bg-secondary/30 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <Link
                    to="/artists/$id"
                    params={{ id: a.id }}
                    className="font-display text-xl leading-snug hover:underline"
                  >
                    {a.name}
                  </Link>

                  {a.isDemo && <DemoBadge />}
                </div>

                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {a.city && `${a.city} · `}
                  {a.artworkCount} {t("artists.works")}
                  {a.startingPrice !== null &&
                    ` · ${t("match.from")} ${formatTHB(a.startingPrice)}`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
                <span
                  role="status"
                  className={
                    a.commissionOpen
                      ? "inline-flex items-center gap-2 rounded-full border border-emerald-600/20 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800"
                      : "inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs font-medium text-muted-foreground"
                  }
                >
                  <span
                    aria-hidden="true"
                    className={
                      a.commissionOpen
                        ? "h-2 w-2 shrink-0 rounded-full bg-emerald-600"
                        : "h-2 w-2 shrink-0 rounded-full bg-muted-foreground/60"
                    }
                  />
                  {a.commissionOpen
                    ? t("artists.open")
                    : t("artists.closed")}
                </span>

                {a.commissionOpen && (
                  <Link
                    to="/commission"
                    search={{ artist: a.id }}
                    className="btn-primary !py-1.5"
                  >
                    {t("match.select")}
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
