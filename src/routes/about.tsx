import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "How It Works — Online Art Marketplace" },
      { name: "description", content: "How tag matching, artist selection and commission requests work on this demo marketplace." },
      { property: "og:title", content: "How It Works — Online Art Marketplace" },
      { property: "og:description", content: "How tag matching, artist selection and commission requests work on this demo marketplace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: About,
});

function About() {
  const { t } = useI18n();
  return (
    <main className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="font-display text-[clamp(3rem,6vw,5rem)] leading-[0.95] tracking-tight">{t("home.how")}</h1>
      <p className="mt-4 text-muted-foreground">{t("home.tagline")}</p>
      <ol className="mt-10 space-y-6">
        {(["home.step1", "home.step2", "home.step3", "home.step4"] as const).map((k, i) => (
          <li key={k} className="flex gap-4">
            <span className="font-display text-3xl text-primary">{i + 1}</span>
            <p className="pt-2">{t(k)}</p>
          </li>
        ))}
      </ol>
      <div className="mt-10 rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground space-y-2">
        <p>{t("match.sub")}</p>
        <p>{t("banner")}</p>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/match" className="btn-primary">{t("home.ctaFind")}</Link>
        <Link to="/artists" className="btn-ghost">{t("nav.artists")}</Link>
      </div>
    </main>
  );
}
