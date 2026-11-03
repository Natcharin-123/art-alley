import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { mapTag, signedUrlMap, type Artwork, type Tag } from "@/lib/marketplace";
import { ArtworkCard } from "@/components/site";
import { useI18n } from "@/lib/i18n";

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
        .select("artwork_id, artworks(id,title,description,price,image_path,status,created_at,artist_id,profiles!artworks_artist_id_fkey(display_name),is_demo,availability,artwork_tags(tags(id,name,name_th,slug,category)))")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (data ?? []).map((row: any) => row.artworks).filter(Boolean).map((a: any): Artwork => ({
        id: a.id, title: a.title, description: a.description, price: Number(a.price),
        imagePath: a.image_path, status: a.status, createdAt: a.created_at, artistId: a.artist_id,
        artistName: a.profiles?.display_name || "Unnamed artist",
        tags: (a.artwork_tags ?? []).map((at: any) => at.tags).filter(Boolean).map(mapTag) as Tag[],
        isDemo: !!a.is_demo, availability: a.availability ?? "available",
      }));
    },
    enabled: !!user,
  });

  const favs = favsQ.data ?? [];
  const paths = favs.map((a) => a.imagePath);
  const urlsQ = useQuery({ queryKey: ["signed-urls", paths], queryFn: () => signedUrlMap(paths), enabled: paths.length > 0 });

  if (!user) return <main className="mx-auto max-w-6xl px-5 py-16 text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</main>;

  const remove = async (artworkId: string) => {
    const { error } = await supabase.from("favorites").delete().eq("user_id", userId).eq("artwork_id", artworkId);
    if (error) { toast.error(tx("Could not remove favorite", "ลบรายการโปรดไม่สำเร็จ")); return; }
    queryClient.invalidateQueries({ queryKey: ["favorites", userId] });
  };

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="font-display text-4xl">{tx("Your favorites", "รายการโปรดของคุณ")}</h1>
      {favsQ.isLoading ? (
        <p className="mt-6 text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</p>
      ) : favs.length === 0 ? (
        <p className="mt-6 text-muted-foreground">{tx("Nothing saved yet. Open an artwork and choose “Save to favorites”.", "ยังไม่มีรายการ เปิดผลงานแล้วกด “บันทึกเป็นรายการโปรด”")}</p>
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
