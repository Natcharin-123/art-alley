import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { fetchTags } from "@/lib/marketplace";

export const Route = createFileRoute("/_authenticated/upload")({
  head: () => ({
    meta: [
      { title: "Upload Artwork — Online Art Marketplace" },
      { name: "description", content: "Upload your own artwork, tag it and publish it to the marketplace." },
    ],
  }),
  component: UploadPage,
});

const MAX_BYTES = 10 * 1024 * 1024;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateImageFile(file: File): string | null {
  if (!OK_TYPES.includes(file.type)) return "Only JPG, PNG or WebP images are allowed.";
  if (file.size > MAX_BYTES) return "The image must be 10 MB or smaller.";
  return null;
}

function UploadPage() {
  const { user } = useSession();
  const navigate = useNavigate();
  const tagsQ = useQuery({ queryKey: ["tags"], queryFn: fetchTags });

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [declared, setDeclared] = useState(false);
  const [busy, setBusy] = useState(false);

  const pickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    if (!f) { setFile(null); setPreview(""); return; }
    const err = validateImageFile(f);
    if (err) { toast.error(err); e.target.value = ""; return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const toggle = (id: string) => setTagIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const save = async (status: "draft" | "published") => {
    if (!user) { toast.error("Please sign in again"); return; }
    if (!user) { toast.error("Please sign in again"); return; }
    if (!file) { toast.error("Choose an image file first"); return; }
    if (!title.trim()) { toast.error("A title is required"); return; }
    const priceNum = Number(price);
    if (price.trim() === "" || isNaN(priceNum) || priceNum < 0) { toast.error("Enter a valid price in THB"); return; }
    if (tagIds.length === 0) { toast.error("Select at least one tag"); return; }
    if (!declared) { toast.error("Please confirm you own the artwork or have permission to display it"); return; }

    setBusy(true);
    try {
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `${user!.id}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("artworks").upload(path, file, { contentType: file.type });
      if (upErr) throw upErr;

      const { data: row, error: insErr } = await supabase
        .from("artworks")
        .insert({
          artist_id: user!.id,
          title: title.trim(),
          description: description.trim(),
          price: priceNum,
          image_path: path,
          status,
        })
        .select("id")
        .single();
      if (insErr) throw insErr;

      const { error: tagErr } = await supabase
        .from("artwork_tags")
        .insert(tagIds.map((tag_id) => ({ artwork_id: row.id, tag_id })));
      if (tagErr) throw tagErr;

      toast.success(status === "published" ? "Artwork published" : "Draft saved");
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const tags = tagsQ.data ?? [];
  const byCategory = (c: string) => tags.filter((t) => t.category === c);

  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <h1 className="font-display text-4xl">Upload artwork</h1>
      <p className="mt-2 text-muted-foreground">Upload only work you created or have permission to display.</p>

      <form onSubmit={(e) => { e.preventDefault(); save("published"); }} noValidate className="mt-8 space-y-6">
        <div>
          <label className="label" htmlFor="image">Image file (JPG, PNG or WebP, max 10 MB) *</label>
          <input id="image" type="file" accept="image/jpeg,image/png,image/webp" className="field" onChange={pickFile} />
          {preview && (
            <img src={preview} alt="Preview of the selected artwork" className="mt-3 max-h-72 rounded-lg border border-border object-contain" />
          )}
        </div>
        <div>
          <label className="label" htmlFor="title">Title *</label>
          <input id="title" className="field" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="desc">Description</label>
          <textarea id="desc" rows={4} className="field" maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Materials, size, story behind the piece…" />
        </div>
        <div>
          <label className="label" htmlFor="price">Price (THB) *</label>
          <input id="price" type="number" min={0} step="0.01" className="field" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div className="space-y-4">
          <p className="label">Tags * (choose at least one)</p>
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
        <div className="flex items-start gap-3 rounded-md bg-secondary p-3">
          <input id="decl" type="checkbox" className="mt-0.5 h-4 w-4" checked={declared} onChange={(e) => setDeclared(e.target.checked)} />
          <label htmlFor="decl" className="text-sm">
            I confirm that I created this artwork or have permission to display and offer it here.
          </label>
        </div>
        <div className="flex gap-3">
          <button type="submit" className="btn-primary flex-1" disabled={busy}>{busy ? "Uploading…" : "Publish"}</button>
          <button type="button" onClick={() => save("draft")} className="btn-ghost" disabled={busy}>Save as draft</button>
        </div>
      </form>
    </main>
  );
}
