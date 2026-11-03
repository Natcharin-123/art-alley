import { HeartButton } from "@/components/favorites";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ImageIcon, Menu, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { fetchArtistProfile, formatTHB, type Artwork, type Availability } from "@/lib/marketplace";
import { useQuery } from "@tanstack/react-query";

function LangSwitch() {
  const { lang, setLang } = useI18n();
  return (
    <div className="flex rounded-full border border-foreground/15 p-0.5 text-[11px] font-semibold tracking-wider" role="group" aria-label="Language">
      {(["th", "en"] as const).map((l) => (
        <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
          className={`rounded-full px-2.5 py-1 transition ${lang === l ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function SiteHeader() {
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const { t, tx } = useI18n();
  const [open, setOpen] = useState(false);
  const artistQ = useQuery({ queryKey: ["artist", user?.id ?? ""], queryFn: () => fetchArtistProfile(user!.id), enabled: !!user });
  const isArtist = !!artistQ.data;
  const nav = "text-sm text-muted-foreground hover:text-foreground transition-colors";
  const act = { className: "!text-foreground" };

  const signOut = async () => {
    setOpen(false);
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  const primary = (
    <>
      <Link to="/explore" className={nav} activeProps={act} onClick={() => setOpen(false)}>{t("nav.explore")}</Link>
      <Link to="/match" className={nav} activeProps={act} onClick={() => setOpen(false)}>{t("nav.find")}</Link>
      <Link to="/artists" className={nav} activeProps={act} activeOptions={{ exact: true }} onClick={() => setOpen(false)}>{t("nav.artists")}</Link>
      <Link to="/about" className={nav} activeProps={act} onClick={() => setOpen(false)}>{t("nav.how")}</Link>
    </>
  );
  const account = !loading && (user ? (
    <>
      <Link to="/favorites" className={nav} activeProps={act} onClick={() => setOpen(false)}>{t("nav.favorites")}</Link>
      <Link to="/requests" className={nav} activeProps={act} onClick={() => setOpen(false)}>{t("nav.requests")}</Link>
      <Link to="/dashboard" className={nav} activeProps={act} onClick={() => setOpen(false)}>{isArtist ? t("nav.studio") : tx("Become an Artist", "เป็นศิลปิน")}</Link>
      <button type="button" onClick={signOut} className={`${nav} text-left`}>{t("nav.logout")}</button>
    </>
  ) : (
    <Link to="/auth" className="btn-primary !px-5 !py-2" onClick={() => setOpen(false)}>{t("nav.login")}</Link>
  ));

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="bg-secondary px-4 py-1.5 text-center text-[11px] tracking-wide text-secondary-foreground/80">{t("banner")}</div>
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 lg:grid-cols-[1fr_auto_1fr] lg:px-8">
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">{primary}</nav>
        <Link to="/" className="min-w-0 truncate font-display text-2xl tracking-tight lg:text-center lg:text-[28px]">
          Online Art Marketplace
        </Link>
        <div className="flex items-center justify-end gap-5">
          <div className="hidden items-center gap-5 lg:flex">{account}</div>
          <LangSwitch />
          <button type="button" className="shrink-0 lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-border bg-background px-5 py-6 lg:hidden">
          <nav className="flex flex-col gap-4 text-base" aria-label="Mobile">{primary}<hr className="border-border" />{account}</nav>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[2fr_1fr_1fr] lg:px-8">
        <div>
          <p className="font-display text-3xl">Online Art Marketplace</p>
          <p className="mt-2 font-display text-lg italic text-muted-foreground">{t("home.tagline")}</p>
          <p className="mt-6 max-w-sm text-xs text-muted-foreground">{t("footer.note")}</p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <p className="eyebrow mb-2">{t("footer.discover")}</p>
          <Link to="/explore" className="link-underline w-fit">{t("nav.explore")}</Link>
          <Link to="/match" className="link-underline w-fit">{t("nav.find")}</Link>
          <Link to="/artists" className="link-underline w-fit">{t("nav.artists")}</Link>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <p className="eyebrow mb-2">{t("footer.platform")}</p>
          <Link to="/about" className="link-underline w-fit">{t("nav.how")}</Link>
          <Link to="/auth" className="link-underline w-fit">{t("home.artistBtn")}</Link>
        </div>
      </div>
    </footer>
  );
}

export function TagPill({ name, active }: { name: string; active?: boolean }) {
  return <span className={active ? "tag tag-active" : "tag"}>{name}</span>;
}

export function DemoBadge() {
  const { tx } = useI18n();
  return <span className="rounded-full bg-foreground px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-background">{tx("Demo · fictional", "ตัวอย่าง · สมมติ")}</span>;
}

export function AvailabilityBadge({ value }: { value: Availability }) {
  const { tx } = useI18n();
  const label = value === "available" ? tx("Available", "พร้อมขาย") : value === "reserved" ? tx("Reserved", "จองแล้ว") : tx("Not available", "ไม่พร้อมขาย");
  return <span className={value === "available" ? "tag tag-active" : "tag"}>{label}</span>;
}

export function PortfolioLabel() {
  const { tx } = useI18n();
  return <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">{tx("Portfolio only", "ผลงานสำหรับแสดงเท่านั้น")}</span>;
}

export function ArtworkCard({ a, imageUrl }: { a: Artwork; imageUrl?: string | undefined }) {
  const { tagName } = useI18n();
  const kind = a.tags.find((t) => t.category === "medium");
  return (
    <Link to="/artworks/$id" params={{ id: a.id }} className="group block">
      <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-xl bg-secondary/70 p-[10%]">
        {imageUrl ? (
          <img src={imageUrl} alt={a.title} loading="lazy" width={768} height={960}
            className="max-h-full max-w-full object-contain shadow-[0_18px_40px_-18px_color-mix(in_oklab,var(--foreground)_45%,transparent)] transition-transform duration-700 group-hover:scale-[1.04]" />
        ) : (
          a.isDemo ? <div className="h-2/3 w-1/2 rounded-sm border border-foreground/15 bg-card shadow-sm" aria-hidden /> : <ImageIcon className="h-10 w-10 text-subtle" aria-hidden />
        )}
        <span className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {kind && <span className="rounded-full bg-card/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider">{tagName(kind)}</span>}
          {a.isDemo && <DemoBadge />}
        </span>
        <HeartButton kind="artwork" id={a.id} className="absolute right-3 top-3" />
        {a.purpose === "for_sale" && a.availability !== "available" && <span className="absolute bottom-3 right-3"><AvailabilityBadge value={a.availability} /></span>}
      </div>
      <p className="eyebrow mt-4">{a.artistName}</p>
      <div className="mt-1 flex items-baseline justify-between gap-3">
        <h3 className="min-w-0 truncate font-display text-xl leading-tight link-underline">{a.title}</h3>
        <p className="shrink-0 text-sm">{a.purpose === "portfolio" ? <PortfolioLabel /> : formatTHB(a.price)}</p>
      </div>
      {a.tags.length > 0 && (
        <p className="mt-1.5 truncate text-xs text-muted-foreground">{a.tags.filter((t) => t.category !== "medium").map((t) => tagName(t)).join(" · ")}</p>
      )}
    </Link>
  );
}

/** Clearly labeled empty slot shown until real artist uploads fill the gallery. */
export function PlaceholderCard({ kind }: { kind: "traditional" | "digital" }) {
  const { t } = useI18n();
  return (
    <div className="block" aria-label={t("ph.label")}>
      <div className="relative flex aspect-[4/5] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-foreground/15 bg-secondary/40 p-6 text-center">
        <span className="absolute left-3 top-3 rounded-full bg-foreground px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-background">{t("ph.label")}</span>
        <div className="h-16 w-12 rounded-sm border border-foreground/20 bg-card" aria-hidden />
        <p className="text-xs text-muted-foreground">{t("ph.text")}</p>
      </div>
      <p className="eyebrow mt-4">{kind === "digital" ? t("match.digital") : t("match.traditional")}</p>
      <p className="mt-1 font-display text-xl text-muted-foreground">{t("ph.title")}</p>
    </div>
  );
}

export function EmptyMarketplace({ signedIn }: { signedIn: boolean }) {
  const { tx } = useI18n();
  return (
    <div className="rounded-2xl border border-dashed border-border p-12 text-center">
      <ImageIcon className="mx-auto h-12 w-12 text-subtle" aria-hidden />
      <p className="mt-4 font-display text-2xl">{tx("Artwork will appear here when artists upload their work.", "ผลงานจะแสดงที่นี่เมื่อศิลปินอัปโหลด")}</p>
      <p className="mt-2 text-sm text-muted-foreground">
        {tx("Every real listing is uploaded by a registered artist. Demo listings are clearly labeled.", "ทุกรายการจริงอัปโหลดโดยศิลปินที่ลงทะเบียน รายการตัวอย่างมีป้ายกำกับชัดเจน")}
      </p>
      {signedIn ? (
        <Link to="/upload" className="btn-primary mt-6">{tx("Upload your first artwork", "อัปโหลดผลงานแรก")}</Link>
      ) : (
        <Link to="/auth" className="btn-primary mt-6">{tx("Sign up as an artist", "สมัครเป็นศิลปิน")}</Link>
      )}
    </div>
  );
}
