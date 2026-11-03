import { useI18n } from "@/lib/i18n";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { QuotePanel } from "@/components/quote-panel";
import { RequestThread } from "@/components/request-thread";
import { InquiryList } from "@/components/inquiries";
import { useSession } from "@/lib/auth";
import {
  fetchArtistProfile, fetchTags, fetchIncomingRequests, fetchMyArtworks, formatTHB, type CommissionRequest,
} from "@/lib/marketplace";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Artist Studio — Online Art Marketplace" },
      { name: "description", content: "Manage your artist profile, listings and commission requests." },
    ],
  }),
  component: DashboardPage,
});

const STATUS_TEXT: Record<string, [string, string]> = {
  pending: ["Pending", "รอดำเนินการ"],
  accepted: ["Accepted", "รับงานแล้ว"],
  declined: ["Declined", "ปฏิเสธ"],
  cancelled: ["Cancelled", "ยกเลิก"],
  delivered: ["Delivered — awaiting confirmation", "ส่งมอบแล้ว — รอยืนยัน"],
  completed: ["Completed", "เสร็จสมบูรณ์"],
  draft: ["Draft", "ฉบับร่าง"],
  published: ["Published", "เผยแพร่"],
  unpublished: ["Unpublished", "ไม่เผยแพร่"],
  new: ["New", "ใหม่"],
  replied: ["Replied", "ตอบแล้ว"],
  closed: ["Closed", "ปิดแล้ว"],
};

const STATUS_STYLES: Record<string, string> = {
  published: "tag tag-active",
  draft: "tag",
  unpublished: "tag",
};

function DashboardPage() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const { tx, tagName, locale, fmtDate } = useI18n();
  const userId = user?.id ?? "";

  const profileQ = useQuery({ queryKey: ["artist", userId], queryFn: () => fetchArtistProfile(userId), enabled: !!user });
  const artworksQ = useQuery({ queryKey: ["my-artworks", userId], queryFn: () => fetchMyArtworks(userId), enabled: !!user });
  const requestsQ = useQuery({ queryKey: ["incoming-requests", userId], queryFn: () => fetchIncomingRequests(userId), enabled: !!user });
  const nameQ = useQuery({
    queryKey: ["profile-name", userId],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("display_name").eq("id", userId).single();
      return data?.display_name ?? "";
    },
    enabled: !!user,
  });

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [commissionOpen, setCommissionOpen] = useState(false);
  const [commissionMin, setCommissionMin] = useState("");
  const [saving, setSaving] = useState(false);
  const [artTypes, setArtTypes] = useState<("traditional" | "digital")[]>([]);
  const [prefTags, setPrefTags] = useState<string[]>([]);
  const tagsQ = useQuery({ queryKey: ["tags"], queryFn: fetchTags });

  useEffect(() => {
    if (nameQ.data !== undefined && displayName === "") setDisplayName(nameQ.data);
  }, [nameQ.data]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const p = profileQ.data;
    if (p) {
      setBio(p.bio);
      setCity(p.city ?? "");
      setCommissionOpen(p.commissionOpen);
      setCommissionMin(p.commissionMin === null ? "" : String(p.commissionMin));
      setArtTypes(p.artTypes);
      setPrefTags(p.tags.map((x) => x.id));
    }
  }, [profileQ.data]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) { toast.error(tx("Display name is required", "กรุณากรอกชื่อที่แสดง")); return; }
    const min = commissionMin.trim() === "" ? null : Number(commissionMin);
    if (min !== null && (isNaN(min) || min < 0)) { toast.error(tx("Minimum commission must be a positive number", "ราคาจ้างขั้นต่ำต้องเป็นตัวเลขบวก")); return; }
    setSaving(true);
    const { error: nameErr } = await supabase.from("profiles").update({ display_name: displayName.trim() }).eq("id", userId);
    const { error: profileErr } = await supabase.from("artist_profiles").upsert({
      user_id: userId,
      bio: bio.trim(),
      city: city.trim() || null,
      commission_open: commissionOpen,
      commission_min: min,
      art_types: artTypes,
    });
    let tagErr = null;
    if (!profileErr) {
      const del = await supabase.from("artist_profile_tags").delete().eq("artist_id", userId);
      tagErr = del.error;
      if (!tagErr && prefTags.length) tagErr = (await supabase.from("artist_profile_tags").insert(prefTags.map((tag_id) => ({ artist_id: userId, tag_id })))).error;
    }
    setSaving(false);
    if (nameErr || profileErr || tagErr) { toast.error(tx("Could not save profile", "บันทึกโปรไฟล์ไม่สำเร็จ")); return; }
    toast.success(tx("Profile saved", "บันทึกโปรไฟล์แล้ว"));
    queryClient.invalidateQueries({ queryKey: ["artist", userId] });
    queryClient.invalidateQueries({ queryKey: ["profile-name", userId] });
  };

  const setStatus = async (artworkId: string, status: "published" | "unpublished") => {
    const { error } = await supabase.from("artworks").update({ status, updated_at: new Date().toISOString() }).eq("id", artworkId);
    if (error) { toast.error(tx("Could not update listing", "อัปเดตรายการไม่สำเร็จ")); return; }
    queryClient.invalidateQueries({ queryKey: ["my-artworks", userId] });
  };

  const removeArtwork = async (artworkId: string, title: string) => {
    if (!window.confirm(tx(`Delete "${title}"? This cannot be undone.`, `ลบ "${title}"? ไม่สามารถย้อนกลับได้`))) return;
    const { error } = await supabase.from("artworks").delete().eq("id", artworkId);
    if (error) { toast.error(tx("Could not delete listing", "ลบรายการไม่สำเร็จ")); return; }
    toast.success(tx("Listing deleted", "ลบรายการแล้ว"));
    queryClient.invalidateQueries({ queryKey: ["my-artworks", userId] });
  };

  const respond = async (req: CommissionRequest, status: "accepted" | "declined" | "delivered") => {
    const { error } = await supabase
      .from("commission_requests")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", req.id);
    if (error) { toast.error(tx("Could not update the request", "อัปเดตคำขอไม่สำเร็จ")); return; }
    toast.success(status === "delivered" ? tx("Marked as delivered", "ยืนยันการส่งมอบงานแล้ว") : status === "accepted" ? tx("Request accepted", "รับงานแล้ว") : tx("Request declined", "ปฏิเสธคำขอแล้ว"));
    queryClient.invalidateQueries({ queryKey: ["incoming-requests", userId] });
  };

  const hasProfile = !!profileQ.data;

  if (!user) return <main className="mx-auto max-w-5xl px-5 py-16 text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</main>;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 space-y-14 sm:px-5">
      <section>
        <h1 className="font-display text-4xl">{hasProfile || profileQ.isLoading ? tx("Artist dashboard", "แดชบอร์ดศิลปิน") : tx("Become an Artist", "เป็นศิลปิน")}</h1>
        <p className="mt-2 text-muted-foreground">{tx("Your public profile, listings, purchase inquiries and commission requests.", "โปรไฟล์สาธารณะ รายการผลงาน คำถามการซื้อ และคำขอจ้างงานของคุณ")}</p>

        <form onSubmit={saveProfile} className="mt-8 max-w-xl space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="font-display text-2xl">{tx("Artist profile", "โปรไฟล์ศิลปิน")}</h2>
          {!hasProfile && !profileQ.isLoading && (
            <p className="text-sm rounded-md bg-secondary p-3">{tx("Use this same account to sell. Your favorites, requests and inquiries as a customer stay exactly as they are.", "ใช้บัญชีเดิมนี้เพื่อขายผลงานได้เลย รายการโปรด คำขอ และคำถามการซื้อในฐานะลูกค้ายังอยู่ครบ")}</p>
          )}
          <div>
            <label className="label" htmlFor="dn">{tx("Display name *", "ชื่อที่แสดง *")}</label>
            <input id="dn" className="field" maxLength={100} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="bio">{tx("Biography", "ประวัติ")}</label>
            <textarea id="bio" rows={4} className="field" maxLength={1000} value={bio} onChange={(e) => setBio(e.target.value)} placeholder={tx("Your background, techniques, themes…", "ประวัติ เทคนิค แนวงานของคุณ…")} />
          </div>
          <div>
            <label className="label" htmlFor="city">{tx("City", "เมือง")}</label>
            <input id="city" className="field" maxLength={100} value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <div>
            <p className="label">{tx("Artwork types I make", "ประเภทงานที่ทำ")}</p>
            <div className="flex flex-wrap gap-2">
              {(["traditional", "digital"] as const).map((k) => (
                <button key={k} type="button" aria-pressed={artTypes.includes(k)} className={artTypes.includes(k) ? "tag tag-active" : "tag"}
                  onClick={() => setArtTypes((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))}>
                  {k === "traditional" ? tx("Traditional", "แบบดั้งเดิม") : tx("Digital", "ดิจิทัล")}
                </button>
              ))}
            </div>
          </div>
          {(["style", "type"] as const).map((c) => (
            <div key={c}>
              <p className="label">{c === "style" ? tx("Styles I work in", "สไตล์ที่ทำ") : tx("Subjects I accept", "หัวข้อที่รับ")}</p>
              <div className="flex flex-wrap gap-1.5">
                {(tagsQ.data ?? []).filter((x) => x.category === c).map((x) => (
                  <button key={x.id} type="button" aria-pressed={prefTags.includes(x.id)} className={prefTags.includes(x.id) ? "tag tag-active" : "tag"}
                    onClick={() => setPrefTags((p) => (p.includes(x.id) ? p.filter((y) => y !== x.id) : [...p, x.id]))}>{tagName(x)}</button>
                ))}
              </div>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">{tx("Find Your Artist uses these types, tags and your starting price for rule-based matching.", "ค้นหาศิลปินของคุณใช้ประเภท แท็ก และราคาเริ่มต้นเหล่านี้ในการจับคู่ตามกฎ")}</p>
          <div className="flex items-center gap-3">
            <input id="co" type="checkbox" className="h-4 w-4" checked={commissionOpen} onChange={(e) => setCommissionOpen(e.target.checked)} />
            <label htmlFor="co" className="text-sm">{tx("I am open for commission requests", "ฉันเปิดรับงานวาดตามสั่ง")}</label>
          </div>
          {commissionOpen && (
            <div>
              <label className="label" htmlFor="cm">{tx("Starting commission price (THB)", "ราคาจ้างเริ่มต้น (บาท)")}</label>
              <input id="cm" type="number" min={0} className="field" value={commissionMin} onChange={(e) => setCommissionMin(e.target.value)} />
              <p className="mt-1 text-xs text-muted-foreground">{tx("Shown as “from” on your profile. The final quote is agreed with each customer before you accept.", "แสดงเป็น “เริ่มต้น” ในโปรไฟล์ ราคาสุดท้ายตกลงกับลูกค้าแต่ละรายก่อนรับงาน")}</p>
            </div>
          )}
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? tx("Saving…", "กำลังบันทึก…") : hasProfile ? tx("Save profile", "บันทึกโปรไฟล์") : tx("Create artist profile", "สร้างโปรไฟล์ศิลปิน")}</button>
          {hasProfile && (
            <Link to="/artists/$id" params={{ id: userId }} className="ml-4 text-sm underline">{tx("View public profile", "ดูโปรไฟล์สาธารณะ")}</Link>
          )}
        </form>
      </section>

      {hasProfile && (<>
      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl">{tx("Your listings", "รายการผลงานของคุณ")}</h2>
          <Link to="/upload" className="btn-primary">{tx("Upload artwork", "อัปโหลดผลงาน")}</Link>
        </div>
        {artworksQ.isLoading ? (
          <p className="mt-4 text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</p>
        ) : (artworksQ.data ?? []).length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-border p-10 text-center">
            <p className="font-display text-xl">{tx("No listings yet", "ยังไม่มีรายการ")}</p>
            <p className="mt-2 text-sm text-muted-foreground">{tx("Upload your first artwork to appear in the marketplace.", "อัปโหลดผลงานแรกเพื่อแสดงในมาร์เก็ตเพลส")}</p>
            <Link to="/upload" className="btn-primary mt-5 inline-flex">{tx("Upload your first artwork", "อัปโหลดผลงานแรก")}</Link>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-border rounded-lg border border-border bg-card">
            {(artworksQ.data ?? []).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium">{a.title}</p>
                  <p className="text-sm text-muted-foreground">{a.purpose === "portfolio" ? tx("Portfolio only", "ผลงานสำหรับแสดงเท่านั้น") : formatTHB(a.price)} · <span className={STATUS_STYLES[a.status]}>{tx(...(STATUS_TEXT[a.status] ?? [a.status, a.status]))}</span></p>
                </div>
                <div className="flex flex-wrap gap-2 text-sm">
                  <Link to="/edit/$id" params={{ id: a.id }} className="btn-ghost !px-3 !py-1.5">{tx("Edit", "แก้ไข")}</Link>
                  {a.status !== "published" ? (
                    <button type="button" onClick={() => setStatus(a.id, "published")} className="btn-ghost !px-3 !py-1.5">{tx("Publish", "เผยแพร่")}</button>
                  ) : (
                    <button type="button" onClick={() => setStatus(a.id, "unpublished")} className="btn-ghost !px-3 !py-1.5">{tx("Unpublish", "ยกเลิกเผยแพร่")}</button>
                  )}
                  <button type="button" onClick={() => removeArtwork(a.id, a.title)} className="btn-ghost !px-3 !py-1.5 text-destructive">{tx("Delete", "ลบ")}</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl">{tx("Incoming commission requests", "คำขอจ้างงานที่ได้รับ")}</h2>
        {requestsQ.isLoading ? (
          <p className="mt-4 text-muted-foreground">{tx("Loading…", "กำลังโหลด…")}</p>
        ) : (requestsQ.data ?? []).length === 0 ? (
          <p className="mt-4 text-muted-foreground">{tx("No requests yet. Open your profile for commissions to receive them.", "ยังไม่มีคำขอ เปิดรับงานวาดตามสั่งในโปรไฟล์เพื่อรับคำขอ")}</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {(requestsQ.data ?? []).map((r) => (
              <li key={r.id} className="rounded-lg border border-border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{r.customerName}</p>
                  <span className="flex gap-1.5">{r.isTest && <span className="tag">{tx("Test record", "ข้อมูลทดสอบ")}</span>}<span className={r.status === "pending" ? "tag" : "tag tag-active"}>{tx(...(STATUS_TEXT[r.status] ?? [r.status, r.status]))}</span></span>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm">{r.description}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {tx("Budget", "งบประมาณ")} {formatTHB(r.budget)}{r.deadline && ` · ${tx("deadline", "กำหนดส่ง")} ${fmtDate(r.deadline)}`}
                </p>
                {r.tags.length > 0 && (
                  <p className="mt-1 text-xs text-muted-foreground">{tx("Tags", "แท็ก")}: {r.tags.map((t) => tagName(t)).join(", ")}</p>
                )}
                <QuotePanel request={r} role="artist" onChanged={() => queryClient.invalidateQueries({ queryKey: ["incoming-requests", userId] })} />
                <RequestThread request={r} userId={userId} />
                {r.status === "accepted" && (
                  <button type="button" onClick={() => respond(r, "delivered")} className="btn-primary mt-4 !px-4 !py-1.5">{tx("Mark as delivered", "ยืนยันการส่งมอบงาน")}</button>
                )}
                {r.status === "pending" && (
                  <div className="mt-4 flex gap-2">
                    <button type="button" disabled={r.quoteStatus !== "agreed"} title={r.quoteStatus !== "agreed" ? tx("The customer must agree to your quote first", "ลูกค้าต้องตกลงใบเสนอราคาก่อน") : undefined} onClick={() => respond(r, "accepted")} className="btn-primary !px-4 !py-1.5 disabled:opacity-50">{tx("Accept", "รับงาน")}</button>
                    <button type="button" onClick={() => respond(r, "declined")} className="btn-ghost !px-4 !py-1.5">{tx("Decline", "ปฏิเสธ")}</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <InquiryList role="artist" userId={userId} />
      </>)}
    </main>
  );
}
