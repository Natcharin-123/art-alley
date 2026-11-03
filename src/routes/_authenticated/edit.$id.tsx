import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { fetchArtwork, fetchTags, signedUrlMap, type Availability, type Purpose } from "@/lib/marketplace";
import { validateImageFile } from "./upload";
import { useI18n } from "@/lib/i18n";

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
  const { tx, tagName, locale } = useI18n();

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
  const [availability, setAvailability] = useState<Availability>("available");
  const [purpose, setPurpose] = useState<Purpose>("for_sale");

  useEffect(() => {
    if (artwork) {
      setTitle(artwork.title);
      setDescription(artwork.description);
      setPrice(String(artwork.price));
      setTagIds(artwork.tags.map((t) => t.id));
      setAvailability(artwork.availability);
      setPurpose(artwork.purpose);
    }
  }, [artwork]);

  if (artworkQ.isLoading) return <main className="mx-auto max-w-xl px-5 py-16 text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</main>;
  if (!artwork || artwork.artistId !== user?.id) {
    return (
      <main className="mx-auto max-w-xl px-5 py-16 text-center">
        <h1 className="font-display text-3xl">{tx("Listing not found", "ไม่พบรายการ")}</h1>
        <p className="mt-3 text-muted-foreground">{tx("You can only edit your own listings.", "คุณแก้ไขได้เฉพาะรายการของคุณเอง")}</p>
      </main>
    );
  }

  const pickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    if (!f) { setFile(null); setPreview(""); return; }
    const err = validateImageFile(f, tx);
    if (err) { toast.error(err); e.target.value = ""; return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const toggle = (tid: string) => setTagIds((p) => (p.includes(tid) ? p.filter((x) => x !== tid) : [...p, tid]));

  const save = async () => {
    if (!user) { toast.error(tx("Please sign in again", "กรุณาเข้าสู่ระบบอีกครั้ง")); return; }
    if (!title.trim()) { toast.error(tx("A title is required", "กรุณากรอกชื่อผลงาน")); return; }
    const priceNum = purpose === "portfolio" ? (Number(price) || 0) : Number(price);
    if (purpose === "for_sale" && price.trim() === "" || isNaN(priceNum) || priceNum < 0) { toast.error(tx("Enter a valid price in THB", "กรุณากรอกราคาเป็นบาทให้ถูกต้อง")); return; }
    if (tagIds.length === 0) { toast.error(tx("Select at least one tag", "กรุณาเลือกแท็กอย่างน้อยหนึ่งแท็ก")); return; }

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
        .update({ title: title.trim(), description: description.trim(), price: priceNum, image_path: imagePath, availability, purpose, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (updErr) throw updErr;

      const { error: delErr } = await supabase.from("artwork_tags").delete().eq("artwork_id", id);
      if (delErr) throw delErr;
      const { error: tagErr } = await supabase.from("artwork_tags").insert(tagIds.map((tag_id) => ({ artwork_id: id, tag_id })));
      if (tagErr) throw tagErr;

      toast.success(tx("Listing updated", "อัปเดตรายการแล้ว"));
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tx("Could not save changes", "บันทึกการเปลี่ยนแปลงไม่สำเร็จ"));
    } finally {
      setBusy(false);
    }
  };

  const tags = tagsQ.data ?? [];
  const byCategory = (c: string) => tags.filter((t) => t.category === c);

  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <h1 className="font-display text-4xl">{tx("Edit listing", "แก้ไขรายการ")}</h1>
      <form onSubmit={(e) => { e.preventDefault(); save(); }} noValidate className="mt-8 space-y-6">
        <div>
          <label className="label" htmlFor="image">{tx("Replace image (optional)", "เปลี่ยนภาพ (ไม่บังคับ)")}</label>
          <input id="image" type="file" accept="image/jpeg,image/png,image/webp" className="field" onChange={pickFile} />
          {(preview || urlQ.data?.[artwork.imagePath]) && (
            <img src={preview || urlQ.data![artwork.imagePath]} alt={tx("Current artwork", "ผลงานปัจจุบัน")} className="mt-3 max-h-72 rounded-lg border border-border object-contain" />
          )}
        </div>
        <div>
          <label className="label" htmlFor="title">{tx("Title *", "ชื่อผลงาน *")}</label>
          <input id="title" className="field" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="desc">{tx("Description", "รายละเอียด")}</label>
          <textarea id="desc" rows={4} className="field" maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <p className="label">{tx("Purpose *", "วัตถุประสงค์ *")}</p>
          <div className="flex flex-wrap gap-2">
            {(["for_sale", "portfolio"] as const).map((p) => (
              <button key={p} type="button" aria-pressed={purpose === p} onClick={() => setPurpose(p)} className={purpose === p ? "tag tag-active" : "tag"}>
                {p === "for_sale" ? tx("For Sale", "วางขาย") : tx("Portfolio Only", "แสดงในพอร์ตเท่านั้น")}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{purpose === "portfolio" ? tx("Shown on your portfolio as an example of your work. Customers cannot send purchase inquiries.", "แสดงในพอร์ตเป็นตัวอย่างผลงาน ลูกค้าส่งคำถามการซื้อไม่ได้") : tx("Listed for sale — customers can send purchase inquiries depending on availability.", "วางขาย — ลูกค้าส่งคำถามการซื้อได้ตามสถานะ")}</p>
        </div>
        {purpose === "for_sale" && (<>
        <div>
          <label className="label" htmlFor="price">{tx("Price (THB) *", "ราคา (บาท) *")}</label>
          <input id="price" type="number" min={0} step="0.01" className="field" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="avail">{tx("Availability", "สถานะ")}</label>
          <select id="avail" className="field" value={availability} onChange={(e) => setAvailability(e.target.value as Availability)}>
            <option value="available">{tx("Available", "พร้อมขาย")}</option>
            <option value="reserved">{tx("Reserved", "จองแล้ว")}</option>
            <option value="unavailable">{tx("Not available", "ไม่พร้อมขาย")}</option>
          </select>
        </div>
        </>)}
        <div className="space-y-4">
          <p className="label">{tx("Tags *", "แท็ก *")}</p>
          {(["style", "type", "medium"] as const).map((c) => (
            <div key={c}>
              <p className="mb-1 text-xs text-muted-foreground">{c === "style" ? tx("Style", "สไตล์") : c === "type" ? tx("Subject", "หัวข้อ") : tx("Art type", "ประเภทงาน")}</p>
              <div className="flex flex-wrap gap-1.5">
                {byCategory(c).map((t) => (
                  <button key={t.id} type="button" onClick={() => toggle(t.id)} className={tagIds.includes(t.id) ? "tag tag-active" : "tag"} aria-pressed={tagIds.includes(t.id)}>{tagName(t)}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? tx("Saving…", "กำลังบันทึก…") : tx("Save changes", "บันทึกการเปลี่ยนแปลง")}</button>
      </form>
    </main>
  );
}
