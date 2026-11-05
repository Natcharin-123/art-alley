
import { HeartButton } from "@/components/favorites";
import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Heart,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  Search,
  UserRound,
  X,
  ClipboardList,
  CircleHelp,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  fetchArtistProfile,
  formatTHB,
  type Artwork,
  type Availability,
} from "@/lib/marketplace";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

function LangSwitch() {
  const { lang, setLang } = useI18n();

  return (
    <div
      className="flex rounded-full border border-foreground/15 p-0.5 text-[11px] font-semibold tracking-wider"
      role="group"
      aria-label="Language"
    >
      {(["th", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`rounded-full px-2.5 py-1 transition ${
            lang === l
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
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

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [findOpen, setFindOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const accountRef = useRef<HTMLDivElement | null>(null);
  const findRef = useRef<HTMLDivElement | null>(null);

  const artistQ = useQuery({
    queryKey: ["artist", user?.id ?? ""],
    queryFn: () => fetchArtistProfile(user!.id),
    enabled: !!user,
  });

  const isArtist = !!artistQ.data;

  const nav =
    "shrink-0 whitespace-nowrap text-sm text-muted-foreground transition-colors hover:text-foreground";

  const active = {
    className:
      "!text-foreground underline underline-offset-8 decoration-primary decoration-2",
  };

  const closeMenus = () => {
    setMobileOpen(false);
    setAccountOpen(false);
    setFindOpen(false);
  };

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        accountRef.current &&
        !accountRef.current.contains(target)
      ) {
        setAccountOpen(false);
      }

      if (
        findRef.current &&
        !findRef.current.contains(target)
      ) {
        setFindOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenus();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const signOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      closeMenus();
      await navigate({ to: "/" });
    } catch {
      toast.error(tx("Could not sign out. Please try again.", "ออกจากระบบไม่สำเร็จ กรุณาลองอีกครั้ง"));
    } finally {
      setSigningOut(false);
    }
  };

  const dropdownLink =
    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-secondary";

  const mobileLink =
    "flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-foreground transition-colors hover:bg-secondary";

  const artistLabel = artistQ.isLoading
    ? tx("Artist", "ศิลปิน")
    : isArtist
      ? tx("Artist Dashboard", "แดชบอร์ดศิลปิน")
      : tx("Join as an Artist", "สมัครเป็นศิลปิน");

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/95 backdrop-blur-md">
      {/* Existing announcement banner */}
      <div className="bg-secondary px-4 py-1.5 text-center text-[11px] tracking-wide text-secondary-foreground/80">
        {t("banner")}
      </div>

      <div className="mx-auto flex w-full items-center justify-between gap-4 px-4 py-4 sm:px-5 lg:px-8">
        {/* Website name */}
        <Link
          to="/"
          className="min-w-0 shrink font-display text-xl tracking-tight sm:text-2xl xl:text-[28px]"
          onClick={closeMenus}
        >
          Online Art Marketplace
        </Link>

        {/* Desktop navigation */}
        <nav
          className="hidden items-center justify-end gap-5 lg:flex xl:gap-7"
          aria-label="Main navigation"
        >
          <Link
            to="/"
            className={nav}
            activeProps={active}
            activeOptions={{ exact: true }}
            onClick={closeMenus}
          >
            {tx("Home", "หน้าแรก")}
          </Link>

          <Link
            to="/explore"
            className={nav}
            activeProps={active}
            onClick={closeMenus}
          >
            {tx("Explore Art", "สำรวจผลงาน")}
          </Link>

          {/* Find an Artist dropdown */}
          <div ref={findRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setFindOpen((current) => !current);
                setAccountOpen(false);
              }}
              aria-expanded={findOpen}
              aria-haspopup="menu"
              className={`${nav} flex items-center gap-1.5`}
            >
              {tx("Find an Artist", "ค้นหาศิลปิน")}
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  findOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {findOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full z-50 mt-4 w-72 rounded-xl border border-border bg-card p-2 shadow-xl"
              >
                <Link
                  to="/match"
                  role="menuitem"
                  className={dropdownLink}
                  onClick={closeMenus}
                >
                  <Sparkles className="h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <p className="font-medium">
                      {tx("Find Your Artist", "จับคู่ศิลปิน")}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {tx(
                        "Match artists using your preferences",
                        "ค้นหาศิลปินจากประเภทงานและแท็กที่เลือก",
                      )}
                    </p>
                  </div>
                </Link>

                <Link
                  to="/artists"
                  role="menuitem"
                  className={dropdownLink}
                  onClick={closeMenus}
                >
                  <Search className="h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <p className="font-medium">
                      {tx("Artist Search", "ค้นหารายชื่อศิลปิน")}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {tx(
                        "Browse the artist directory",
                        "สำรวจรายชื่อและโปรไฟล์ศิลปิน",
                      )}
                    </p>
                  </div>
                </Link>
              </div>
            )}
          </div>

          {/* Account dropdown or login */}
          {!loading &&
            (user ? (
              <div ref={accountRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen((current) => !current);
                    setFindOpen(false);
                  }}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-full border border-border px-3 py-2 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-secondary/50"
                >
                  <UserRound className="h-4 w-4" />
                  <span>{tx("My Account", "บัญชีของฉัน")}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      accountOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-50 mt-4 w-64 rounded-xl border border-border bg-card p-2 shadow-xl"
                  >
                    <div className="px-3 py-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {tx("My Account", "บัญชีของฉัน")}
                      </p>
                    </div>

                    <Link
                      to="/favorites"
                      role="menuitem"
                      className={dropdownLink}
                      onClick={closeMenus}
                    >
                      <Heart className="h-4 w-4 text-muted-foreground" />
                      {tx("Favorites", "รายการโปรด")}
                    </Link>

                    <Link
                      to="/requests"
                      role="menuitem"
                      className={dropdownLink}
                      onClick={closeMenus}
                    >
                      <ClipboardList className="h-4 w-4 text-muted-foreground" />
                      {tx("My Requests", "คำขอของฉัน")}
                    </Link>

                    <Link
                      to="/dashboard"
                      role="menuitem"
                      className={dropdownLink}
                      onClick={closeMenus}
                    >
                      {isArtist ? (
                        <LayoutDashboard className="h-4 w-4 text-primary" />
                      ) : (
                        <Palette className="h-4 w-4 text-primary" />
                      )}
                      {artistLabel}
                    </Link>

                    <div className="my-2 border-t border-border" />

                    <Link
                      to="/about"
                      role="menuitem"
                      className={dropdownLink}
                      onClick={closeMenus}
                    >
                      <CircleHelp className="h-4 w-4 text-muted-foreground" />
                      {tx("How It Works", "วิธีใช้งาน")}
                    </Link>

                    <div className="my-2 border-t border-border" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void signOut()}
                      disabled={signingOut}
                      className={`${dropdownLink} text-left disabled:opacity-50`}
                    >
                      <LogOut className="h-4 w-4 text-muted-foreground" />
                      {tx("Sign Out", "ออกจากระบบ")}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="btn-primary !px-5 !py-2"
                onClick={closeMenus}
              >
                {t("nav.login")}
              </Link>
            ))}

          {/* Keep language switch in the header */}
          <LangSwitch />
        </nav>

        {/* Tablet and mobile controls */}
        <div className="flex shrink-0 items-center gap-3 lg:hidden">
          <LangSwitch />

          <button
            type="button"
            className="rounded-lg p-1 text-foreground"
            aria-label={
              mobileOpen
                ? tx("Close menu", "ปิดเมนู")
                : tx("Open menu", "เปิดเมนู")
            }
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((current) => !current)}
          >
            {mobileOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {mobileOpen && (
        <div className="max-h-[calc(100vh-110px)] overflow-y-auto border-t border-border bg-background px-4 py-4 lg:hidden">
          <nav
            className="mx-auto flex max-w-xl flex-col gap-1"
            aria-label="Mobile navigation"
          >
            <Link
              to="/"
              className={mobileLink}
              activeOptions={{ exact: true }}
              onClick={closeMenus}
            >
              {tx("Home", "หน้าแรก")}
            </Link>

            <Link
              to="/explore"
              className={mobileLink}
              onClick={closeMenus}
            >
              {tx("Explore Art", "สำรวจผลงาน")}
            </Link>

            <div className="mt-2 px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {tx("Find an Artist", "ค้นหาศิลปิน")}
            </div>

            <Link
              to="/match"
              className={mobileLink}
              onClick={closeMenus}
            >
              <Sparkles className="h-4 w-4 text-primary" />
              {tx("Find Your Artist", "จับคู่ศิลปิน")}
            </Link>

            <Link
              to="/artists"
              className={mobileLink}
              onClick={closeMenus}
            >
              <Search className="h-4 w-4 text-primary" />
              {tx("Artist Search", "ค้นหารายชื่อศิลปิน")}
            </Link>

            <div className="my-3 border-t border-border" />

            {!loading &&
              (user ? (
                <>
                  <div className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {tx("My Account", "บัญชีของฉัน")}
                  </div>

                  <Link
                    to="/favorites"
                    className={mobileLink}
                    onClick={closeMenus}
                  >
                    <Heart className="h-4 w-4 text-muted-foreground" />
                    {tx("Favorites", "รายการโปรด")}
                  </Link>

                  <Link
                    to="/requests"
                    className={mobileLink}
                    onClick={closeMenus}
                  >
                    <ClipboardList className="h-4 w-4 text-muted-foreground" />
                    {tx("My Requests", "คำขอของฉัน")}
                  </Link>

                  <Link
                    to="/dashboard"
                    className={mobileLink}
                    onClick={closeMenus}
                  >
                    {isArtist ? (
                      <LayoutDashboard className="h-4 w-4 text-primary" />
                    ) : (
                      <Palette className="h-4 w-4 text-primary" />
                    )}
                    {artistLabel}
                  </Link>

                  <div className="my-3 border-t border-border" />

                  <Link
                    to="/about"
                    className={mobileLink}
                    onClick={closeMenus}
                  >
                    <CircleHelp className="h-4 w-4 text-muted-foreground" />
                    {tx("How It Works", "วิธีใช้งาน")}
                  </Link>

                  <button
                    type="button"
                    onClick={() => void signOut()}
                    disabled={signingOut}
                    className={`${mobileLink} w-full text-left disabled:opacity-50`}
                  >
                    <LogOut className="h-4 w-4 text-muted-foreground" />
                    {tx("Sign Out", "ออกจากระบบ")}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/about"
                    className={mobileLink}
                    onClick={closeMenus}
                  >
                    <CircleHelp className="h-4 w-4 text-muted-foreground" />
                    {tx("How It Works", "วิธีใช้งาน")}
                  </Link>

                  <Link
                    to="/auth"
                    className="btn-primary mt-3 text-center"
                    onClick={closeMenus}
                  >
                    {t("nav.login")}
                  </Link>
                </>
              ))}
          </nav>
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
          <p className="font-display text-3xl">
            Online Art Marketplace
          </p>
          <p className="mt-2 font-display text-lg italic text-muted-foreground">
            {t("home.tagline")}
          </p>
          <p className="mt-6 max-w-sm text-xs text-muted-foreground">
            {t("footer.note")}
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <p className="eyebrow mb-2">
            {t("footer.discover")}
          </p>
          <Link
            to="/explore"
            className="link-underline w-fit"
          >
            {t("nav.explore")}
          </Link>
          <Link
            to="/match"
            className="link-underline w-fit"
          >
            {t("nav.find")}
          </Link>
          <Link
            to="/artists"
            className="link-underline w-fit"
          >
            {t("nav.artists")}
          </Link>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <p className="eyebrow mb-2">
            {t("footer.platform")}
          </p>
          <Link
            to="/about"
            className="link-underline w-fit"
          >
            {t("nav.how")}
          </Link>
          <Link
            to="/auth"
            className="link-underline w-fit"
          >
            {t("home.artistBtn")}
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function TagPill({
  name,
  active,
}: {
  name: string;
  active?: boolean;
}) {
  return (
    <span className={active ? "tag tag-active" : "tag"}>
      {name}
    </span>
  );
}

export function DemoBadge() {
  const { tx } = useI18n();

  return (
    <span className="rounded-full bg-foreground px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-background">
      {tx("Demo · fictional", "ตัวอย่าง · สมมติ")}
    </span>
  );
}

export function AvailabilityBadge({
  value,
}: {
  value: Availability;
}) {
  const { tx } = useI18n();

  const label =
    value === "available"
      ? tx("Available", "พร้อมขาย")
      : value === "reserved"
        ? tx("Reserved", "จองแล้ว")
        : tx("Not available", "ไม่พร้อมขาย");

  return (
    <span
      className={
        value === "available" ? "tag tag-active" : "tag"
      }
    >
      {label}
    </span>
  );
}

export function PortfolioLabel() {
  const { tx } = useI18n();

  return (
    <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">
      {tx(
        "Portfolio only",
        "ผลงานสำหรับแสดงเท่านั้น",
      )}
    </span>
  );
}

export function ArtworkCard({
  a,
  imageUrl,
}: {
  a: Artwork;
  imageUrl?: string | undefined;
}) {
  const { tagName } = useI18n();
  const kind = a.tags.find((t) => t.category === "medium");

  return (
    <div className="group block">
      <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-xl bg-secondary/70 p-[10%]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={a.title}
            loading="lazy"
            width={768}
            height={960}
            className="max-h-full max-w-full object-contain shadow-[0_18px_40px_-18px_color-mix(in_oklab,var(--foreground)_45%,transparent)] transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : a.isDemo ? (
          <div
            className="h-2/3 w-1/2 rounded-sm border border-foreground/15 bg-card shadow-sm"
            aria-hidden
          />
        ) : (
          <ImageIcon
            className="h-10 w-10 text-subtle"
            aria-hidden
          />
        )}

        <Link
          to="/artworks/$id"
          params={{ id: a.id }}
          className="absolute inset-0 z-10"
          aria-label={a.title}
        />

        <span className="pointer-events-none absolute left-3 top-3 z-20 flex flex-wrap gap-1.5">
          {kind && (
            <span className="rounded-full bg-card/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider">
              {tagName(kind)}
            </span>
          )}

          {a.isDemo && <DemoBadge />}
        </span>

        <HeartButton
          kind="artwork"
          id={a.id}
          className="absolute right-3 top-3 z-20"
        />

        {a.purpose === "for_sale" &&
          a.availability !== "available" && (
            <span className="pointer-events-none absolute bottom-3 right-3 z-20">
              <AvailabilityBadge value={a.availability} />
            </span>
          )}
      </div>

      <p className="eyebrow mt-4">{a.artistName}</p>

      <div className="mt-1 flex items-baseline justify-between gap-3">
        <h3 className="min-w-0 truncate font-display text-xl leading-tight">
          <Link to="/artworks/$id" params={{ id: a.id }} className="link-underline">
            {a.title}
          </Link>
        </h3>

        <p className="shrink-0 text-sm">
          {a.purpose === "portfolio" ? (
            <PortfolioLabel />
          ) : (
            formatTHB(a.price)
          )}
        </p>
      </div>

      {a.tags.length > 0 && (
        <p className="mt-1.5 truncate text-xs text-muted-foreground">
          {a.tags
            .filter((t) => t.category !== "medium")
            .map((t) => tagName(t))
            .join(" · ")}
        </p>
      )}
    </div>
  );
}

/** Clearly labeled empty slot shown until real artist uploads fill the gallery. */
export function PlaceholderCard({
  kind,
}: {
  kind: "traditional" | "digital";
}) {
  const { t } = useI18n();

  return (
    <div className="block" aria-label={t("ph.label")}>
      <div className="relative flex aspect-[4/5] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-foreground/15 bg-secondary/40 p-6 text-center">
        <span className="absolute left-3 top-3 rounded-full bg-foreground px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-background">
          {t("ph.label")}
        </span>

        <div
          className="h-16 w-12 rounded-sm border border-foreground/20 bg-card"
          aria-hidden
        />

        <p className="text-xs text-muted-foreground">
          {t("ph.text")}
        </p>
      </div>

      <p className="eyebrow mt-4">
        {kind === "digital"
          ? t("match.digital")
          : t("match.traditional")}
      </p>

      <p className="mt-1 font-display text-xl text-muted-foreground">
        {t("ph.title")}
      </p>
    </div>
  );
}

export function EmptyMarketplace({
  signedIn,
}: {
  signedIn: boolean;
}) {
  const { tx } = useI18n();

  return (
    <div className="rounded-2xl border border-dashed border-border p-12 text-center">
      <ImageIcon
        className="mx-auto h-12 w-12 text-subtle"
        aria-hidden
      />

      <p className="mt-4 font-display text-2xl">
        {tx(
          "Artwork will appear here when artists upload their work.",
          "ผลงานจะแสดงที่นี่เมื่อศิลปินอัปโหลด",
        )}
      </p>

      <p className="mt-2 text-sm text-muted-foreground">
        {tx(
          "Every real listing is uploaded by a registered artist. Demo listings are clearly labeled.",
          "ทุกรายการจริงอัปโหลดโดยศิลปินที่ลงทะเบียน รายการตัวอย่างมีป้ายกำกับชัดเจน",
        )}
      </p>

      {signedIn ? (
        <Link to="/upload" className="btn-primary mt-6">
          {tx(
            "Upload your first artwork",
            "อัปโหลดผลงานแรก",
          )}
        </Link>
      ) : (
        <Link to="/auth" className="btn-primary mt-6">
          {tx(
            "Sign up as an artist",
            "สมัครเป็นศิลปิน",
          )}
        </Link>
      )}
    </div>
  );
}
