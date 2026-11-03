import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Brush, Monitor } from "lucide-react";
import { fetchPublishedArtworks, fetchTags, signedUrlMap } from "@/lib/marketplace";
import { ArtworkCard } from "@/components/site";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Online Art Marketplace — A Platform Where Art Finds Its People" },
      { name: "description", content: "Discover original work by Thai artists and find a commission artist through transparent, rule-based tag matching." },
      { property: "og:title", content: "Online Art Marketplace — A Platform Where Art Finds Its People" },
      { property: "og:description", content: "Discover original work by Thai artists and find a commission artist through transparent, rule-based tag matching." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

function Home() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const tagsQ = useQuery({ queryKey: ["tags"], queryFn: fetchTags });
  const artworksQ = useQuery({ queryKey: ["artworks", "published"], queryFn: fetchPublishedArtworks });
  const recent = (artworksQ.data ?? []).slice(0, 3);
  const paths = recent.map((a) => a.imagePath);
  const urlsQ = useQuery({ queryKey: ["signed-urls", paths], queryFn: () => signedUrlMap(paths), enabled: paths.length > 0 });
  const styles = (tagsQ.data ?? []).filter((x) => x.category === "style");

  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pt-16 pb-12 md:pt-24">
        <p className="text-sm tracking-wide text-primary">{t("home.tagline")}</p>
        <h1 className="mt-4 max-w-3xl font-display text-5xl leading-[1.05] md:text-7xl">{t("home.title")}</h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">{t("home.sub")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/explore" className="btn-primary">{t("home.ctaExplore")}</Link>
          <Link to="/match" className="btn-ghost">{t("home.ctaFind")}</Link>
        </div>
        <form
          className="mt-10 flex max-w-lg gap-2"
          onSubmit={(e) => { e.preventDefault(); navigate({ to: "/artists", search: { q: q.trim() } }); }}
        >
          <label htmlFor="home-q" className="sr-only">{t("home.search")}</label>
          <input id="home-q" className="field" placeholder={t("home.search")} value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} />
          <button type="submit" className="btn-primary">{t("home.searchBtn")}</button>
        </form>
      </section>

      {styles.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 py-8">
          <h2 className="font-display text-2xl">{t("home.styles")}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {styles.map((s) => (
              <Link key={s.id} to="/match" search={{ tags: [s.id] }} className="tag hover:border-primary">{s.name}</Link>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl">{t("home.recent")}</h2>
          <Link to="/explore" className="text-sm underline">{t("home.ctaExplore")}</Link>
        </div>
        {recent.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground">{t("home.recentEmpty")}</p>
        ) : (
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((a) => <ArtworkCard key={a.id} a={a} imageUrl={urlsQ.data?.[a.imagePath]} />)}
          </div>
        )}
      </section>

      <section className="bg-secondary/60">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="font-display text-3xl">{t("home.how")}</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-4">
            {(["home.step1", "home.step2", "home.step3", "home.step4"] as const).map((k, i) => (
              <li key={k} className="rounded-lg bg-card p-5">
                <span className="font-display text-3xl text-primary">{i + 1}</span>
                <p className="mt-2 text-sm">{t(k)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="font-display text-3xl">{t("home.types")}</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-6">
            <Brush className="h-6 w-6 text-primary" aria-hidden />
            <h3 className="mt-3 font-display text-xl">{t("match.traditional")}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{t("home.trad")}</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <Monitor className="h-6 w-6 text-primary" aria-hidden />
            <h3 className="mt-3 font-display text-xl">{t("match.digital")}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{t("home.digi")}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-6">
        <div className="grid gap-6 rounded-lg bg-primary p-8 text-primary-foreground md:grid-cols-2 md:p-12">
          <div>
            <h2 className="font-display text-3xl">{t("home.commission")}</h2>
            <p className="mt-3 opacity-90">{t("home.commissionText")}</p>
            <Link to="/match" className="mt-6 inline-flex rounded-md bg-background px-5 py-2.5 text-sm font-medium text-foreground">{t("home.ctaFind")}</Link>
          </div>
          <div className="md:border-l md:border-primary-foreground/20 md:pl-8">
            <p className="font-display text-2xl">{t("home.artistCta")}</p>
            <Link to="/auth" className="mt-6 inline-flex rounded-md border border-primary-foreground/40 px-5 py-2.5 text-sm font-medium">{t("home.artistBtn")}</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
