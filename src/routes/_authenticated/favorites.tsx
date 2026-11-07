import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { mapTag, signedUrlMap, type Artwork, type Tag } from "@/lib/marketplace";
import { ArtworkCard } from "@/components/site";
import { useI18n } from "@/lib/i18n";
import { Link } from "@tanstack/react-router";
import { HeartButton } from "@/components/favorites";

export const Route = createFileRoute("/_authenticated/favorites")({
  head: () => ({
    meta: [
      { title: "Favorites — Online Art Marketplace" },
      { name: "description", content: "Artwork you saved for later." },
    ],
  }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const { tx, tagName, locale } = useI18n();
  const userId = user?.id ?? "";

  const favsQ = useQuery({
    queryKey: ["favorites", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("favorites")
        .select("artwork_id, artworks(id,title,description,price,image_path,status,created_at,artist_id,profiles!artworks_artist_id_fkey(display_name),is_demo,availability,purpose,artwork_tags(tags(id,name,name_th,slug,category)))")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (data ?? []).map((row: any) => row.artworks).filter(Boolean).map((a: any): Artwork => ({
        id: a.id, title: a.title, description: a.description, price: Number(a.price),
        imagePath: a.image_path, status: a.status, createdAt: a.created_at, artistId: a.artist_id,
        artistName: a.profiles?.display_name || "Unnamed artist",
        tags: (a.artwork_tags ?? []).map((at: any) => at.tags).filter(Boolean).map(mapTag) as Tag[],
        isDemo: !!a.is_demo, availability: a.availability ?? "available", purpose: a.purpose ?? "for_sale",
      }));
    },
    enabled: !!user,
  });

  const artistsQ = useQuery({
    queryKey: ["favorite-artists", userId],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("favorite_artists")
        .select("artist_id, profiles!favorite_artists_artist_id_fkey(display_name,is_demo)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (data ?? []).map((r: any) => ({ id: r.artist_id as string, name: (r.profiles?.display_name as string) || "Unnamed artist", isDemo: !!r.profiles?.is_demo }));
    },
  });
  const favs = favsQ.data ?? [];
  const paths = favs.map((a) => a.imagePath);
  const urlsQ = useQuery({ queryKey: ["signed-urls", paths], queryFn: () => signedUrlMap(paths), enabled: paths.length > 0 });

  if (!user) return <main className="mx-auto max-w-6xl px-5 py-16 text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</main>;

  const remove = async (artworkId: string) => {
    const { error } = await supabase.from("favorites").delete().eq("user_id", userId).eq("artwork_id", artworkId);
    if (error) { toast.error(tx("Could not remove favorite", "ลบรายการโปรดไม่สำเร็จ")); return; }
    queryClient.invalidateQueries({ queryKey: ["favorites", userId] });
    queryClient.invalidateQueries({ queryKey: ["fav-ids", "artwork", userId] });
  };

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="font-display text-4xl">{tx("My Favorites", "รายการโปรดของฉัน")}</h1>
      <h2 className="mt-10 font-display text-2xl">{tx("Saved artists", "ศิลปินที่บันทึกไว้")}</h2>
      {(artistsQ.data ?? []).length === 0 ? (
        <p className="mt-3 text-muted-foreground">{tx("No saved artists yet. Tap the heart on an artist profile.", "ยังไม่มีศิลปินที่บันทึกไว้ กดรูปหัวใจในหน้าโปรไฟล์ศิลปิน")}</p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(artistsQ.data ?? []).map((a) => (
            <li key={a.id} className="group flex min-w-0 items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
              <Link to="/artists/$id" params={{ id: a.id }} className="min-w-0 break-words font-display text-xl link-underline">{a.name}</Link>
              <HeartButton kind="artist" id={a.id} />
            </li>
          ))}
        </ul>
      )}
      <h2 className="mt-12 font-display text-2xl">{tx("Saved artworks", "ผลงานที่บันทึกไว้")}</h2>
      {favsQ.isLoading ? (
        <p className="mt-6 text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</p>
      ) : favs.length === 0 ? (
        <p className="mt-3 text-muted-foreground">{tx("No saved artworks yet. Tap the heart on any artwork.", "ยังไม่มีผลงานที่บันทึกไว้ กดรูปหัวใจบนผลงาน")}</p>
      ) : (
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {favs.map((a) => (
            <div key={a.id}>
              <ArtworkCard a={a} imageUrl={urlsQ.data?.[a.imagePath]} />
              {a.status !== "published" && <p className="mt-1 text-xs text-destructive">{tx("This listing is no longer published.", "รายการนี้ไม่ได้เผยแพร่แล้ว")}</p>}
              <button type="button" onClick={() => remove(a.id)} className="mt-2 text-sm underline text-muted-foreground">{tx("Remove", "ลบ")}</button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
