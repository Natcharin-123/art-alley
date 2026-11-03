import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { fetchArtwork, fetchTags, signedUrlMap } from "@/lib/marketplace";
import { validateImageFile } from "./upload";

export const Route = createFileRoute("/_authenticated/edit/$id")({
  head: () => ({
    meta: [
      { title: "Edit Artwork — Online Art Marketplace" },
      { name: "description", content: "Edit your artwork listing." },
    ],
  }),
  component: EditPage,
});

function EditPage() {
  const { id } = Route.useParams();
  const { user } = useSession();
  const navigate = useNavigate();

  const artworkQ = useQuery({ queryKey: ["artwork", id], queryFn: () => fetchArtwork(id) });
  const tagsQ = useQuery({ queryKey: ["tags"], queryFn: fetchTags });
  const artwork = artworkQ.data;
  const urlQ = useQuery({
    queryKey: ["signed-urls", [artwork?.imagePath]],
    queryFn: () => signedUrlMap([artwork!.imagePath]),
    enabled: !!artwork,
  });

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (artwork) {
      setTitle(artwork.title);
      setDescription(artwork.description);
      setPrice(String(artwork.price));
      setTagIds(artwork.tags.map((t) => t.id));
    }
  }, [artwork]);

  if (artworkQ.isLoading) return <main className="mx-auto max-w-xl px-5 py-16 text-muted-foreground">Loading…</main>;
  if (!artwork || artwork.artistId !== user?.id) {
    return (
      <main className="mx-auto max-w-xl px-5 py-16 text-center">
        <h1 className="font-display text-3xl">Listing not found</h1>
        <p className="mt-3 text-muted-foreground">You can only edit your own listings.</p>
      </main>
    );
  }

  const pickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    if (!f) { setFile(null); setPreview(""); return; }
    const err = validateImageFile(f);
    if (err) { toast.error(err); e.target.value = ""; return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const toggle = (tid: string) => setTagIds((p) => (p.includes(tid) ? p.filter((x) => x !== tid) : [...p, tid]));

  const save = async () => {
    if (!user) { toast.error("Please sign in again"); return; }
    if (!title.trim()) { toast.error("A title is required"); return; }
    const priceNum = Number(price);
    if (price.trim() === "" || isNaN(priceNum) || priceNum < 0) { toast.error("Enter a valid price in THB"); return; }
    if (tagIds.length === 0) { toast.error("Select at least one tag"); return; }

    setBusy(true);
    try {
      let imagePath = artwork.imagePath;
      if (file) {
        const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
        imagePath = `${user!.id}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("artworks").upload(imagePath, file, { contentType: file.type });
        if (upErr) throw upErr;
      }
      const { error: updErr } = await supabase
        .from("artworks")
        .update({ title: title.trim(), description: description.trim(), price: priceNum, image_path: imagePath, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (updErr) throw updErr;

      const { error: delErr } = await supabase.from("artwork_tags").delete().eq("artwork_id", id);
      if (delErr) throw delErr;
      const { error: tagErr } = await supabase.from("artwork_tags").insert(tagIds.map((tag_id) => ({ artwork_id: id, tag_id })));
      if (tagErr) throw tagErr;

      toast.success("Listing updated");
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save changes");
    } finally {
      setBusy(false);
    }
  };

  const tags = tagsQ.data ?? [];
  const byCategory = (c: string) => tags.filter((t) => t.category === c);

  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <h1 className="font-display text-4xl">Edit listing</h1>
      <form onSubmit={(e) => { e.preventDefault(); save(); }} noValidate className="mt-8 space-y-6">
        <div>
          <label className="label" htmlFor="image">Replace image (optional)</label>
          <input id="image" type="file" accept="image/jpeg,image/png,image/webp" className="field" onChange={pickFile} />
          {(preview || urlQ.data?.[artwork.imagePath]) && (
            <img src={preview || urlQ.data![artwork.imagePath]} alt="Current artwork" className="mt-3 max-h-72 rounded-lg border border-border object-contain" />
          )}
        </div>
        <div>
          <label className="label" htmlFor="title">Title *</label>
          <input id="title" className="field" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="desc">Description</label>
          <textarea id="desc" rows={4} className="field" maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="price">Price (THB) *</label>
          <input id="price" type="number" min={0} step="0.01" className="field" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div className="space-y-4">
          <p className="label">Tags *</p>
          {(["style", "type", "medium"] as const).map((c) => (
            <div key={c}>
              <p className="mb-1 text-xs capitalize text-muted-foreground">{c}</p>
              <div className="flex flex-wrap gap-1.5">
                {byCategory(c).map((t) => (
                  <button key={t.id} type="button" onClick={() => toggle(t.id)} className={tagIds.includes(t.id) ? "tag tag-active" : "tag"} aria-pressed={tagIds.includes(t.id)}>{t.name}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
      </form>
    </main>
  );
}
