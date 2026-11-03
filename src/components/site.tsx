import { Link, useNavigate } from "@tanstack/react-router";
import { ImageIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { formatTHB, type Artwork } from "@/lib/marketplace";

export function SiteHeader() {
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const { t, lang, setLang } = useI18n();
  const nav = "text-sm text-muted-foreground hover:text-foreground transition-colors";
  const act = { className: "!text-foreground font-medium" };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  return (
    <header className="border-b border-border bg-background/90 backdrop-blur sticky top-0 z-10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
        <Link to="/" className="font-display text-xl text-primary">Online Art Marketplace</Link>
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link to="/explore" className={nav} activeProps={act}>{t("nav.explore")}</Link>
          <Link to="/match" className={nav} activeProps={act}>{t("nav.find")}</Link>
          <Link to="/artists" className={nav} activeProps={act} activeOptions={{ exact: true }}>{t("nav.artists")}</Link>
          <Link to="/about" className={nav} activeProps={act}>{t("nav.how")}</Link>
          {user && (
            <>
              <Link to="/favorites" className={nav} activeProps={act}>{t("nav.favorites")}</Link>
              <Link to="/requests" className={nav} activeProps={act}>{t("nav.requests")}</Link>
              <Link to="/dashboard" className={nav} activeProps={act}>{t("nav.studio")}</Link>
            </>
          )}
          {!loading && (
            user ? (
              <button type="button" onClick={signOut} className={nav}>{t("nav.logout")}</button>
            ) : (
              <Link to="/auth" className="btn-primary !px-4 !py-1.5">{t("nav.login")}</Link>
            )
          )}
          <div className="flex rounded-full border border-border text-xs" role="group" aria-label="Language">
            {(["th", "en"] as const).map((l) => (
              <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
                className={`rounded-full px-2.5 py-1 ${lang === l ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </nav>
      </div>
      <div className="bg-secondary text-secondary-foreground text-center text-xs py-1.5 px-4">{t("banner")}</div>
    </header>
  );
}

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto max-w-6xl px-5 py-8 text-sm text-muted-foreground">{t("footer.note")}</div>
    </footer>
  );
}

export function TagPill({ name, active }: { name: string; active?: boolean }) {
  return <span className={active ? "tag tag-active" : "tag"}>{name}</span>;
}

export function ArtworkCard({ a, imageUrl }: { a: Artwork; imageUrl?: string | undefined }) {
  return (
    <Link to="/artworks/$id" params={{ id: a.id }} className="group block">
      <div className="overflow-hidden rounded-lg bg-muted">
        {imageUrl ? (
          <img src={imageUrl} alt={a.title} loading="lazy" width={768} height={960}
            className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex aspect-[4/5] w-full items-center justify-center text-muted-foreground">
            <ImageIcon className="h-10 w-10" aria-hidden />
          </div>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg leading-tight">{a.title}</h3>
          <p className="text-sm text-muted-foreground">{a.artistName}</p>
        </div>
        <p className="text-sm font-medium whitespace-nowrap">{formatTHB(a.price)}</p>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">{a.tags.map((t) => <TagPill key={t.id} name={t.name} />)}</div>
    </Link>
  );
}

export function EmptyMarketplace({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="rounded-lg border border-dashed border-border p-12 text-center">
      <ImageIcon className="mx-auto h-12 w-12 text-muted-foreground" aria-hidden />
      <p className="mt-4 font-display text-xl">Artwork will appear here when artists upload their work.</p>
      <p className="mt-2 text-sm text-muted-foreground">
        This marketplace starts empty on purpose — every listing is real work uploaded by a registered artist.
      </p>
      {signedIn ? (
        <Link to="/upload" className="btn-primary mt-6 inline-flex">Upload your first artwork</Link>
      ) : (
        <Link to="/auth" className="btn-primary mt-6 inline-flex">Sign up as an artist</Link>
      )}
    </div>
  );
}
