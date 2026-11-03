import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchArtwork, fetchArtistProfile, formatTHB, signedUrlMap } from "@/lib/marketplace";
import { useSession } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { AvailabilityBadge, DemoBadge, PortfolioLabel, TagPill } from "@/components/site";
import { InquiryForm } from "@/components/inquiries";

export const Route = createFileRoute("/artworks/$id")({
  head: () => ({
    meta: [
      { title: "Artwork — Online Art Marketplace" },
      { name: "description", content: "View artwork details, tags, price and the artist behind it." },
      { property: "og:title", content: "Artwork — Online Art Marketplace" },
      { property: "og:description", content: "View artwork details, tags, price and the artist behind it." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ArtworkPage,
});

function ArtworkPage() {
  const { id } = Route.useParams();
  const { user } = useSession();
  const { tx, tagName } = useI18n();
  const queryClient = useQueryClient();
  const [inquiring, setInquiring] = useState(false);

  const artworkQ = useQuery({ queryKey: ["artwork", id], queryFn: () => fetchArtwork(id) });
  const artwork = artworkQ.data;
  const artistQ = useQuery({ queryKey: ["artist", artwork?.artistId], queryFn: () => fetchArtistProfile(artwork!.artistId), enabled: !!artwork });
  const urlQ = useQuery({ queryKey: ["signed-urls", [artwork?.imagePath]], queryFn: () => signedUrlMap([artwork!.imagePath]), enabled: !!artwork?.imagePath });
  const favQ = useQuery({
    queryKey: ["favorite", user?.id, id],
    queryFn: async () => {
      const { data } = await supabase.from("favorites").select("artwork_id").eq("user_id", user!.id).eq("artwork_id", id).maybeSingle();
      return !!data;
    },
    enabled: !!user,
  });

  if (artworkQ.isLoading) return <main className="mx-auto max-w-5xl px-5 py-16 text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</main>;
  if (!artwork || (artwork.status !== "published" && artwork.artistId !== user?.id)) {
    return (
      <main className="mx-auto max-w-xl px-5 py-16 text-center">
        <h1 className="font-display text-4xl">{tx("Artwork not found", "ไม่พบผลงาน")}</h1>
        <p className="mt-3 text-muted-foreground">{tx("This listing may have been unpublished or removed.", "รายการนี้อาจถูกยกเลิกการเผยแพร่หรือถูกลบแล้ว")}</p>
        <Link to="/explore" className="btn-primary mt-6">{tx("Back to artworks", "กลับไปหน้าผลงาน")}</Link>
      </main>
    );
  }

  const isFav = favQ.data ?? false;
  const toggleFav = async () => {
    if (!user) return;
    const { error } = isFav
      ? await supabase.from("favorites").delete().eq("user_id", user.id).eq("artwork_id", id)
      : await supabase.from("favorites").insert({ user_id: user.id, artwork_id: id });
    if (error) toast.error(tx("Could not update favorites", "อัปเดตรายการโปรดไม่สำเร็จ"));
    else { queryClient.invalidateQueries({ queryKey: ["favorite", user.id, id] }); queryClient.invalidateQueries({ queryKey: ["fav-ids", "artwork", user.id] }); }
  };

  const artist = artistQ.data;
  const isOwner = user?.id === artwork.artistId;
  const img = artwork.imagePath ? urlQ.data?.[artwork.imagePath] : undefined;
  const canInquire = !isOwner && artwork.purpose === "for_sale" && artwork.availability !== "unavailable";

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-5 lg:px-8 lg:py-14">
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div className="relative flex aspect-[4/5] items-center justify-center rounded-2xl bg-secondary p-[8%] sm:aspect-[4/3] lg:aspect-auto lg:min-h-[640px]">
          {img ? (
            <img src={img} alt={artwork.title} className="max-h-full max-w-full object-contain shadow-[0_30px_60px_-25px_color-mix(in_oklab,var(--foreground)_50%,transparent)]" />
          ) : (
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="h-32 w-24 rounded-sm border border-foreground/20 bg-card" aria-hidden />
              <p className="text-sm text-muted-foreground">{tx("Neutral placeholder — no real image", "ภาพตัวอย่าง — ไม่ใช่ภาพผลงานจริง")}</p>
            </div>
          )}
          {artwork.isDemo && <span className="absolute left-4 top-4"><DemoBadge /></span>}
        </div>
        <div className="min-w-0">
          <Link to="/artists/$id" params={{ id: artwork.artistId }} className="eyebrow link-underline">{artwork.artistName}</Link>
          <h1 className="mt-4 font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.95] tracking-tight break-words">{artwork.title}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {artwork.purpose === "portfolio" ? (
              <><PortfolioLabel /><p className="text-sm text-muted-foreground">{tx("Shown as an example of the artist's work — not for sale.", "แสดงเป็นตัวอย่างผลงานของศิลปิน — ไม่ได้วางขาย")}</p></>
            ) : (<>
            <p className="font-display text-4xl">{formatTHB(artwork.price)}</p>
            <AvailabilityBadge value={artwork.availability} /></>)}
            {isOwner && <span className="tag">{tx("Your artwork", "ผลงานของคุณ")}</span>}
          </div>
          <div className="mt-6 flex flex-wrap gap-1.5">{artwork.tags.map((t) => <TagPill key={t.id} name={tagName(t)} />)}</div>
          {artwork.description && <p className="mt-6 whitespace-pre-line leading-relaxed">{artwork.description}</p>}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {canInquire && (
              user ? (
                <button type="button" className="btn-primary" onClick={() => setInquiring((v) => !v)} aria-expanded={inquiring}>
                  {tx("Interested in Buying", "สนใจซื้อ")}
                </button>
              ) : (
                <Link to="/auth" search={{ redirect: `/artworks/${id}` }} className="btn-primary">{tx("Sign in to ask about buying", "เข้าสู่ระบบเพื่อสอบถามการซื้อ")}</Link>
              )
            )}
            {user ? (
              <button type="button" onClick={toggleFav} className="btn-ghost" aria-pressed={isFav}>
                <Heart className={`h-4 w-4 ${isFav ? "fill-primary text-primary" : ""}`} aria-hidden />
                {isFav ? tx("Saved to favorites", "บันทึกเป็นรายการโปรดแล้ว") : tx("Save to favorites", "บันทึกเป็นรายการโปรด")}
              </button>
            ) : (
              <Link to="/auth" search={{ redirect: `/artworks/${id}` }} className="btn-ghost">{tx("Sign in to save favorites", "เข้าสู่ระบบเพื่อบันทึกรายการโปรด")}</Link>
            )}
            {artist?.commissionOpen && !isOwner && (
              <Link to="/commission" search={{ artist: artwork.artistId, tags: artwork.tags.filter((t) => t.category !== "medium").map((t) => t.id) }} className="btn-ghost">
                {tx("Request a commission", "ขอจ้างงาน")}
              </Link>
            )}
          </div>
          {inquiring && user && (
            <InquiryForm artworkId={artwork.id} artistId={artwork.artistId} customerId={user.id} onDone={() => setInquiring(false)} />
          )}
          {artist?.commissionOpen && (
            <p className="mt-4 text-sm text-muted-foreground">
              {tx("This artist accepts commissions", "ศิลปินคนนี้เปิดรับงานวาดตามสั่ง")}{artist.commissionMin !== null && ` (${tx("from", "เริ่มต้น")} ${formatTHB(artist.commissionMin)})`}
            </p>
          )}
          <p className="mt-6 border-t border-border pt-6 text-xs text-muted-foreground">
            {tx("Demo notice: purchases and payments are not processed on this site.", "หมายเหตุ: เว็บไซต์สาธิตนี้ไม่มีการซื้อขายหรือชำระเงินจริง")}
          </p>
        </div>
      </div>
    </main>
  );
}
