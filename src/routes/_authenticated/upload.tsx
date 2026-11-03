import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { fetchTags, type Availability, type Purpose } from "@/lib/marketplace";
import { useI18n } from "@/lib/i18n";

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

export function validateImageFile(file: File, tx: (en: string, th: string) => string = (en) => en): string | null {
  if (!OK_TYPES.includes(file.type)) return tx("Only JPG, PNG or WebP images are allowed.", "รองรับเฉพาะไฟล์ JPG, PNG หรือ WebP");
  if (file.size > MAX_BYTES) return tx("The image must be 10 MB or smaller.", "ไฟล์ภาพต้องมีขนาดไม่เกิน 10 MB");
  return null;
}

function UploadPage() {
  const { user } = useSession();
  const navigate = useNavigate();
  const { tx, tagName, locale } = useI18n();
  const tagsQ = useQuery({ queryKey: ["tags"], queryFn: fetchTags });

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [declared, setDeclared] = useState(false);
  const [availability, setAvailability] = useState<Availability>("available");
  const [purpose, setPurpose] = useState<Purpose>("for_sale");
  const [busy, setBusy] = useState(false);

  const pickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    if (!f) { setFile(null); setPreview(""); return; }
    const err = validateImageFile(f, tx);
    if (err) { toast.error(err); e.target.value = ""; return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const toggle = (id: string) => setTagIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const save = async (status: "draft" | "published") => {
    if (!user) { toast.error(tx("Please sign in again", "กรุณาเข้าสู่ระบบอีกครั้ง")); return; }
    if (!file) { toast.error(tx("Choose an image file first", "กรุณาเลือกไฟล์ภาพก่อน")); return; }
    if (!title.trim()) { toast.error(tx("A title is required", "กรุณากรอกชื่อผลงาน")); return; }
    const priceNum = purpose === "portfolio" ? 0 : Number(price);
    if (purpose === "for_sale" && price.trim() === "" || isNaN(priceNum) || priceNum < 0) { toast.error(tx("Enter a valid price in THB", "กรุณากรอกราคาเป็นบาทให้ถูกต้อง")); return; }
    if (tagIds.length === 0) { toast.error(tx("Select at least one tag", "กรุณาเลือกแท็กอย่างน้อยหนึ่งแท็ก")); return; }
    if (!declared) { toast.error(tx("Please confirm you own the artwork or have permission to display it", "กรุณายืนยันว่าคุณเป็นเจ้าของผลงานหรือได้รับอนุญาตให้แสดง")); return; }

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
          availability,
          purpose,
        })
        .select("id")
        .single();
      if (insErr) throw insErr;

      const { error: tagErr } = await supabase
        .from("artwork_tags")
        .insert(tagIds.map((tag_id) => ({ artwork_id: row.id, tag_id })));
      if (tagErr) throw tagErr;

      toast.success(status === "published" ? tx("Artwork published", "เผยแพร่ผลงานแล้ว") : tx("Draft saved", "บันทึกฉบับร่างแล้ว"));
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tx("Upload failed", "อัปโหลดไม่สำเร็จ"));
    } finally {
      setBusy(false);
    }
  };

  const tags = tagsQ.data ?? [];
  const byCategory = (c: string) => tags.filter((t) => t.category === c);

  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <h1 className="font-display text-4xl">{tx("Upload artwork", "อัปโหลดผลงาน")}</h1>
      <p className="mt-2 text-muted-foreground">{tx("Upload only work you created or have permission to display.", "อัปโหลดเฉพาะผลงานที่คุณสร้างหรือได้รับอนุญาตให้แสดงเท่านั้น")}</p>

      <form onSubmit={(e) => { e.preventDefault(); save("published"); }} noValidate className="mt-8 space-y-6">
        <div>
          <label className="label" htmlFor="image">{tx("Image file (JPG, PNG or WebP, max 10 MB) *", "ไฟล์ภาพ (JPG, PNG หรือ WebP ไม่เกิน 10 MB) *")}</label>
          <input id="image" type="file" accept="image/jpeg,image/png,image/webp" className="field" onChange={pickFile} />
          {preview && (
            <img src={preview} alt={tx("Preview of the selected artwork", "ตัวอย่างผลงานที่เลือก")} className="mt-3 max-h-72 rounded-lg border border-border object-contain" />
          )}
        </div>
        <div>
          <label className="label" htmlFor="title">{tx("Title *", "ชื่อผลงาน *")}</label>
          <input id="title" className="field" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="desc">{tx("Description", "รายละเอียด")}</label>
          <textarea id="desc" rows={4} className="field" maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder={tx("Materials, size, story behind the piece…", "วัสดุ ขนาด เรื่องราวของผลงาน…")} />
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
          <p className="label">{tx("Tags * (choose at least one)", "แท็ก * (เลือกอย่างน้อยหนึ่ง)")}</p>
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
        <div className="flex items-start gap-3 rounded-md bg-secondary p-3">
          <input id="decl" type="checkbox" className="mt-0.5 h-4 w-4" checked={declared} onChange={(e) => setDeclared(e.target.checked)} />
          <label htmlFor="decl" className="text-sm">
            {tx("I confirm that I created this artwork or have permission to display and offer it here.", "ฉันยืนยันว่าฉันสร้างผลงานนี้หรือได้รับอนุญาตให้แสดงและเสนอขายที่นี่")}
          </label>
        </div>
        <div className="flex gap-3">
          <button type="submit" className="btn-primary flex-1" disabled={busy}>{busy ? tx("Uploading…", "กำลังอัปโหลด…") : tx("Publish", "เผยแพร่")}</button>
          <button type="button" onClick={() => save("draft")} className="btn-ghost" disabled={busy}>{tx("Save as draft", "บันทึกฉบับร่าง")}</button>
        </div>
      </form>
    </main>
  );
}
