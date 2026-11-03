import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { signedUrlMap, type Artwork, type Tag } from "@/lib/marketplace";
import { ArtworkCard } from "@/components/site";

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
  const userId = user?.id ?? "";

  const favsQ = useQuery({
    queryKey: ["favorites", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("favorites")
        .select("artwork_id, artworks(id,title,description,price,image_path,status,created_at,artist_id,profiles!artworks_artist_id_fkey(display_name),artwork_tags(tags(id,name,slug,category)))")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (data ?? []).map((row: any) => row.artworks).filter(Boolean).map((a: any): Artwork => ({
        id: a.id, title: a.title, description: a.description, price: Number(a.price),
        imagePath: a.image_path, status: a.status, createdAt: a.created_at, artistId: a.artist_id,
        artistName: a.profiles?.display_name || "Unnamed artist",
        tags: (a.artwork_tags ?? []).map((at: any) => at.tags).filter(Boolean) as Tag[],
      }));
    },
    enabled: !!user,
  });

  const favs = favsQ.data ?? [];
  const paths = favs.map((a) => a.imagePath);
  const urlsQ = useQuery({ queryKey: ["signed-urls", paths], queryFn: () => signedUrlMap(paths), enabled: paths.length > 0 });

  if (!user) return <main className="mx-auto max-w-6xl px-5 py-16 text-muted-foreground">Loading…</main>;

  const remove = async (artworkId: string) => {
    const { error } = await supabase.from("favorites").delete().eq("user_id", userId).eq("artwork_id", artworkId);
    if (error) { toast.error("Could not remove favorite"); return; }
    queryClient.invalidateQueries({ queryKey: ["favorites", userId] });
  };

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="font-display text-4xl">Your favorites</h1>
      {favsQ.isLoading ? (
        <p className="mt-6 text-muted-foreground">Loading…</p>
      ) : favs.length === 0 ? (
        <p className="mt-6 text-muted-foreground">Nothing saved yet. Open an artwork and choose “Save to favorites”.</p>
      ) : (
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {favs.map((a) => (
            <div key={a.id}>
              <ArtworkCard a={a} imageUrl={urlsQ.data?.[a.imagePath]} />
              {a.status !== "published" && <p className="mt-1 text-xs text-destructive">This listing is no longer published.</p>}
              <button type="button" onClick={() => remove(a.id)} className="mt-2 text-sm underline text-muted-foreground">Remove</button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
