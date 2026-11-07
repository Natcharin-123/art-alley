import { useI18n } from "@/lib/i18n";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowRight,
  Check,
  ChevronRight,
  CircleDollarSign,
  FileText,
  ImagePlus,
  Images,
  LayoutDashboard,
  MessageSquare,
  Palette,
  Plus,
  Settings2,
  Sparkles,
  UserRound,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { QuotePanel } from "@/components/quote-panel";
import { RequestThread } from "@/components/request-thread";
import { InquiryList } from "@/components/inquiries";
import { useSession } from "@/lib/auth";
import {
  fetchArtistProfile,
  fetchTags,
  fetchIncomingRequests,
  fetchMyArtworks,
  formatTHB,
  type CommissionRequest,
} from "@/lib/marketplace";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Artist Studio — Online Art Marketplace" },
      {
        name: "description",
        content: "Manage your artist profile, listings and commission requests.",
      },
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

type DashboardTab = "gallery" | "requests" | "settings";

const panelClass =
  "rounded-2xl border border-border bg-card shadow-sm";

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#74171C]">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  detail,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  detail?: string;
}) {
  return (
    <div className={`${panelClass} p-5 sm:p-6`}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#74171C]/[0.07] text-[#74171C]">
          {icon}
        </span>
      </div>
      <p className="mt-4 font-display text-3xl font-semibold tracking-tight">
        {value}
      </p>
      {detail && (
        <p className="mt-2 text-xs text-muted-foreground">{detail}</p>
      )}
    </div>
  );
}

function DashboardPage() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const { tx, tagName, fmtDate } = useI18n();
  const userId = user?.id ?? "";

  const [activeTab, setActiveTab] = useState<DashboardTab>("gallery");

  const profileQ = useQuery({
    queryKey: ["artist", userId],
    queryFn: () => fetchArtistProfile(userId),
    enabled: !!user,
  });

  const artworksQ = useQuery({
    queryKey: ["my-artworks", userId],
    queryFn: () => fetchMyArtworks(userId),
    enabled: !!user,
  });

  const requestsQ = useQuery({
    queryKey: ["incoming-requests", userId],
    queryFn: () => fetchIncomingRequests(userId),
    enabled: !!user,
  });

  const nameQ = useQuery({
    queryKey: ["profile-name", userId],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", userId)
        .single();

      return data?.display_name ?? "";
    },
    enabled: !!user,
  });

  const tagsQ = useQuery({
    queryKey: ["tags"],
    queryFn: fetchTags,
  });

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [commissionOpen, setCommissionOpen] = useState(false);
  const [commissionMin, setCommissionMin] = useState("");
  const [saving, setSaving] = useState(false);
  const [artTypes, setArtTypes] = useState<
    ("traditional" | "digital")[]
  >([]);
  const [prefTags, setPrefTags] = useState<string[]>([]);

  useEffect(() => {
    if (nameQ.data !== undefined && displayName === "") {
      setDisplayName(nameQ.data);
    }
  }, [nameQ.data]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const p = profileQ.data;

    if (p) {
      setBio(p.bio);
      setCity(p.city ?? "");
      setCommissionOpen(p.commissionOpen);
      setCommissionMin(
        p.commissionMin === null ? "" : String(p.commissionMin),
      );
      setArtTypes(p.artTypes);
      setPrefTags(p.tags.map((x) => x.id));
    }
  }, [profileQ.data]);

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();

    if (!displayName.trim()) {
      toast.error(
        tx("Display name is required", "กรุณากรอกชื่อที่แสดง"),
      );
      return;
    }

    const min =
      commissionMin.trim() === ""
        ? null
        : Number(commissionMin);

    if (min !== null && (isNaN(min) || min < 0)) {
      toast.error(
        tx(
          "Minimum commission must be a positive number",
          "ราคาจ้างขั้นต่ำต้องเป็นตัวเลขบวก",
        ),
      );
      return;
    }

    setSaving(true);

    try {
      const { error: nameErr } = await supabase
        .from("profiles")
        .update({ display_name: displayName.trim() })
        .eq("id", userId);

      const { error: profileErr } = await supabase
        .from("artist_profiles")
        .upsert({
          user_id: userId,
          bio: bio.trim(),
          city: city.trim() || null,
          commission_open: commissionOpen,
          commission_min: min,
          art_types: artTypes,
        });

      let tagErr = null;

      if (!profileErr) {
        const del = await supabase
          .from("artist_profile_tags")
          .delete()
          .eq("artist_id", userId);

        tagErr = del.error;

        if (!tagErr && prefTags.length) {
          tagErr = (
            await supabase.from("artist_profile_tags").insert(
              prefTags.map((tag_id) => ({
                artist_id: userId,
                tag_id,
              })),
            )
          ).error;
        }
      }

      if (nameErr || profileErr || tagErr) {
        toast.error(
          tx("Could not save profile", "บันทึกโปรไฟล์ไม่สำเร็จ"),
        );
        return;
      }

      toast.success(tx("Profile saved", "บันทึกโปรไฟล์แล้ว"));

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["artist", userId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["profile-name", userId],
        }),
      ]);

      if (!hasProfile) {
        setActiveTab("gallery");
      }
    } catch {
      toast.error(
        tx("Could not save profile", "บันทึกโปรไฟล์ไม่สำเร็จ"),
      );
    } finally {
      setSaving(false);
    }
  };

  const setStatus = async (
    artworkId: string,
    status: "published" | "unpublished",
  ) => {
    const { error } = await supabase
      .from("artworks")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", artworkId);

    if (error) {
      toast.error(
        tx("Could not update listing", "อัปเดตรายการไม่สำเร็จ"),
      );
      return;
    }

    queryClient.invalidateQueries({
      queryKey: ["my-artworks", userId],
    });
  };

  const removeArtwork = async (
    artworkId: string,
    title: string,
  ) => {
    if (
      !window.confirm(
        tx(
          `Delete "${title}"? This cannot be undone.`,
          `ลบ "${title}"? ไม่สามารถย้อนกลับได้`,
        ),
      )
    ) {
      return;
    }

    const { error } = await supabase
      .from("artworks")
      .delete()
      .eq("id", artworkId);

    if (error) {
      toast.error(
        tx("Could not delete listing", "ลบรายการไม่สำเร็จ"),
      );
      return;
    }

    toast.success(tx("Listing deleted", "ลบรายการแล้ว"));

    queryClient.invalidateQueries({
      queryKey: ["my-artworks", userId],
    });
  };

  const respond = async (
    req: CommissionRequest,
    status: "accepted" | "declined" | "delivered",
  ) => {
    const { error } = await supabase
      .from("commission_requests")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", req.id);

    if (error) {
      toast.error(
        tx("Could not update the request", "อัปเดตคำขอไม่สำเร็จ"),
      );
      return;
    }

    toast.success(
      status === "delivered"
        ? tx(
            "Marked as delivered",
            "ยืนยันการส่งมอบงานแล้ว",
          )
        : status === "accepted"
          ? tx("Request accepted", "รับงานแล้ว")
          : tx("Request declined", "ปฏิเสธคำขอแล้ว"),
    );

    queryClient.invalidateQueries({
      queryKey: ["incoming-requests", userId],
    });
  };

  const hasProfile = !!profileQ.data;
  const artworks = artworksQ.data ?? [];
  const requests = requestsQ.data ?? [];
  const publishedCount = artworks.filter(
    (a) => a.status === "published",
  ).length;
  const pendingCount = requests.filter(
    (r) => r.status === "pending",
  ).length;

  const toggleArtType = (
    value: "traditional" | "digital",
  ) => {
    setArtTypes((previous) =>
      previous.includes(value)
        ? previous.filter((x) => x !== value)
        : [...previous, value],
    );
  };

  const toggleTag = (id: string) => {
    setPrefTags((previous) =>
      previous.includes(id)
        ? previous.filter((x) => x !== id)
        : [...previous, id],
    );
  };

  const profileForm = (
    <form onSubmit={saveProfile} className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="label" htmlFor="dn">
            {tx("Display name *", "ชื่อที่แสดง *")}
          </label>
          <input
            id="dn"
            className="field"
            maxLength={100}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder={tx(
              "Your artist name",
              "ชื่อศิลปินของคุณ",
            )}
          />
        </div>

        <div className="md:col-span-2">
          <label className="label" htmlFor="bio">
            {tx("Biography", "แนะนำตัวศิลปิน")}
          </label>
          <textarea
            id="bio"
            rows={4}
            className="field"
            maxLength={1000}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder={tx(
              "Tell customers about your art and experience...",
              "เล่าเกี่ยวกับผลงาน สไตล์ และประสบการณ์ของคุณ...",
            )}
          />
        </div>

        <div className="md:col-span-2">
          <label className="label" htmlFor="city">
            {tx("City", "เมือง")}
          </label>
          <input
            id="city"
            className="field"
            maxLength={100}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Bangkok, Thailand"
          />
        </div>
      </div>

      <div className="border-t border-border pt-7">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#74171C]/[0.07] text-[#74171C]">
            <Palette size={20} />
          </span>
          <div>
            <h3 className="font-semibold">
              {tx("Your artistic styles and specialties", "สไตล์และความถนัดของคุณ")}
            </h3>
            <p className="text-xs text-muted-foreground">
              {tx(
                "Select your artwork types, styles and subjects to help customers find art that matches their interests.",
                "เลือกประเภทงาน สไตล์ และหัวข้อที่คุณถนัด เพื่อช่วยให้ลูกค้าค้นพบผลงานที่ตรงใจ",
              )}
            </p>
          </div>
        </div>

        <div className="space-y-7">
          <div>
            <p className="label mb-3">
              {tx("Artwork types", "ประเภทงานที่ทำ")}
            </p>

            <div className="flex flex-wrap gap-2">
              {(["traditional", "digital"] as const).map(
                (value) => {
                  const selected = artTypes.includes(value);

                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleArtType(value)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${
                        selected
                          ? "border-[#74171C] bg-[#74171C] text-white"
                          : "border-border bg-background text-foreground hover:border-[#74171C]/40"
                      }`}
                    >
                      {selected && <Check size={14} />}
                      {value === "traditional"
                        ? tx("Hand-drawn Art", "งานวาดมือ")
                        : tx("Digital Art", "งานดิจิทัล")}
                    </button>
                  );
                },
              )}
            </div>
          </div>

          {(["style", "type"] as const).map((category) => (
            <div key={category}>
              <p className="label mb-3">
                {category === "style"
                  ? tx("Styles I work in", "สไตล์ที่ทำ")
                  : tx("Subjects I accept", "หัวข้อที่รับ")}
              </p>

              <div className="flex flex-wrap gap-2">
                {(tagsQ.data ?? [])
                  .filter((tag) => tag.category === category)
                  .map((tag) => {
                    const selected = prefTags.includes(tag.id);

                    return (
                      <button
                        key={tag.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleTag(tag.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition-colors ${
                          selected
                            ? "border-[#74171C] bg-[#74171C] text-white"
                            : "border-border bg-background text-muted-foreground hover:border-[#74171C]/40 hover:text-foreground"
                        }`}
                      >
                        {selected && <Check size={13} />}
                        {tagName(tag)}
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border pt-7">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#74171C]/[0.07] text-[#74171C]">
            <CircleDollarSign size={20} />
          </span>
          <div>
            <h3 className="font-semibold">
              {tx("Commission settings", "ตั้งค่าการรับงานวาด")}
            </h3>
            <p className="text-xs text-muted-foreground">
              {tx(
                "Set your commission availability and starting price for custom artwork.",
                "กำหนดสถานะการเปิดรับงานและราคาเริ่มต้นสำหรับงานวาดตามสั่ง",
              )}
            </p>
          </div>
        </div>

        <label
          htmlFor="co"
          className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border bg-background p-4"
        >
          <span>
            <span className="block text-sm font-medium">
              {tx(
                "Open for commissions",
                "เปิดรับงานวาดตามสั่ง",
              )}
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              {commissionOpen
                ? tx(
                    "Customers can send commission requests.",
                    "ลูกค้าสามารถส่งคำขอจ้างงานได้",
                  )
                : tx(
                    "Commission requests are currently closed.",
                    "ขณะนี้ยังไม่เปิดรับคำขอจ้างงาน",
                  )}
            </span>
          </span>

          <input
            id="co"
            type="checkbox"
            className="h-5 w-5 accent-[#74171C]"
            checked={commissionOpen}
            onChange={(e) =>
              setCommissionOpen(e.target.checked)
            }
          />
        </label>

        {commissionOpen && (
          <div className="mt-5">
            <label className="label" htmlFor="cm">
              {tx(
                "Starting commission price (THB)",
                "ราคาจ้างเริ่มต้น (บาท)",
              )}
            </label>

            <input
              id="cm"
              type="number" onWheel={(e) => e.currentTarget.blur()}
              min={0}
              className="field"
              value={commissionMin}
              onChange={(e) =>
                setCommissionMin(e.target.value)
              }
              placeholder="500"
            />

            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {tx(
                "Shown as “from” on your profile. The final quote is agreed with each customer before you accept.",
                "แสดงเป็นราคาเริ่มต้นบนโปรไฟล์ โดยตกลงราคาสุดท้ายกับลูกค้าก่อนรับงาน",
              )}
            </p>
          </div>
        )}

        <p className="mt-4 text-xs leading-5 text-muted-foreground">
          {tx(
            "Find Your Artist uses your types, tags and starting price for rule-based matching.",
            "ระบบค้นหาศิลปินใช้ประเภทงาน แท็ก และราคาเริ่มต้นเหล่านี้ในการจับคู่ตามกฎ",
          )}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-border pt-6">
        <button
          type="submit"
          className="btn-primary inline-flex items-center gap-2"
          disabled={saving}
        >
          {saving
            ? tx("Saving…", "กำลังบันทึก…")
            : hasProfile
              ? tx("Save changes", "บันทึกการเปลี่ยนแปลง")
              : tx("Create artist profile", "สร้างโปรไฟล์ศิลปิน")}

          {!saving && <ArrowRight size={16} />}
        </button>


      </div>
    </form>
  );

  if (!user || profileQ.isLoading) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-20 text-muted-foreground">
        {tx("Loading…", "กำลังโหลด…")}
      </main>
    );
  }

  if (profileQ.isError) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-20">
        <div className={`${panelClass} p-8 text-center`}>
          <h1 className="font-display text-2xl">
            {tx(
              "Could not load artist profile",
              "ไม่สามารถโหลดโปรไฟล์ศิลปินได้",
            )}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {tx(
              "Please try again.",
              "กรุณาลองใหม่อีกครั้ง",
            )}
          </p>
          <button
            type="button"
            className="btn-primary mt-5"
            onClick={() => profileQ.refetch()}
          >
            {tx("Retry", "ลองอีกครั้ง")}
          </button>
        </div>
      </main>
    );
  }

  if (!hasProfile) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="mb-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#74171C]/15 bg-[#74171C]/[0.05] px-4 py-2 text-xs font-semibold text-[#74171C]">
            <Sparkles size={15} />
            {tx("Become an Artist", "เริ่มต้นเป็นศิลปิน")}
          </div>

          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {tx(
              "Start your creative journey",
              "เริ่มต้นเส้นทางศิลปินของคุณ",
            )}
          </h1>

          <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
            {tx(
              "Create your artist profile, showcase your work and connect with customers who love your style.",
              "สร้างโปรไฟล์ แสดงผลงาน และเชื่อมต่อกับลูกค้าที่ชื่นชอบสไตล์งานของคุณ",
            )}
          </p>
        </div>

        <div className="mb-9 grid gap-4 md:grid-cols-3">
          {[
            {
              number: "01",
              icon: <UserRound size={21} />,
              title: tx("Create your profile", "สร้างโปรไฟล์"),
              text: tx(
                "Introduce yourself and your artistic specialties.",
                "แนะนำตัวและสไตล์งานที่คุณถนัด",
              ),
            },
            {
              number: "02",
              icon: <Images size={21} />,
              title: tx("Build your gallery", "อัปโหลดผลงาน"),
              text: tx(
                "Showcase your art in a personal portfolio.",
                "สร้างแกลเลอรีเพื่อแสดงผลงานของคุณ",
              ),
            },
            {
              number: "03",
              icon: <MessageSquare size={21} />,
              title: tx("Receive requests", "รับคำขอจ้างงาน"),
              text: tx(
                "Connect with customers and discuss commissions.",
                "พูดคุยกับลูกค้าและรับงานวาดตามสั่ง",
              ),
            },
          ].map((step) => (
            <div
              key={step.number}
              className={`${panelClass} p-5 sm:p-6`}
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#74171C]/[0.07] text-[#74171C]">
                  {step.icon}
                </span>
                <span className="font-display text-2xl text-[#74171C]/25">
                  {step.number}
                </span>
              </div>

              <h2 className="mt-5 font-semibold">{step.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {step.text}
              </p>
            </div>
          ))}
        </div>

        <section className={`${panelClass} overflow-hidden`}>
          <div className="border-b border-border bg-[#74171C]/[0.035] px-6 py-6 sm:px-8">
            <h2 className="font-display text-2xl font-semibold">
              {tx("Artist Profile", "โปรไฟล์ศิลปิน")}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {tx(
                "Complete your information to get started.",
                "กรอกข้อมูลของคุณเพื่อเริ่มต้นใช้งาน",
              )}
            </p>
          </div>

          <div className="px-6 py-8 sm:px-8">
            <div className="mb-7 rounded-xl border border-[#74171C]/10 bg-[#74171C]/[0.04] p-4 text-sm leading-6">
              {tx(
                "You can use your existing account as an artist. Your customer favorites and requests will remain available.",
                "คุณสามารถใช้บัญชีเดิมสมัครเป็นศิลปินได้ โดยรายการโปรดและคำขอในฐานะลูกค้าจะยังอยู่ครบ",
              )}
            </div>

            {profileForm}
          </div>
        </section>
      </main>
    );
  }

  const tabs: {
    id: DashboardTab;
    label: string;
    icon: ReactNode;
    count?: number;
  }[] = [
    {
      id: "gallery",
      label: tx("My Gallery", "ผลงานของฉัน"),
      icon: <Images size={18} />,
      count: artworks.length,
    },
    {
      id: "requests",
      label: tx("Commission Requests", "คำขอจ้างงาน"),
      icon: <MessageSquare size={18} />,
      count: requests.length,
    },
    {
      id: "settings",
      label: tx("Artist Settings", "ตั้งค่าโปรไฟล์"),
      icon: <Settings2 size={18} />,
    },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-9 flex flex-wrap items-start justify-between gap-5">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#74171C]">
            <LayoutDashboard size={15} />
            Artist Studio
          </div>

          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {tx("Artist Dashboard", "แดชบอร์ดศิลปิน")}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            {tx(
              "Welcome back! Manage your portfolio, commissions and artist profile in one place.",
              "ยินดีต้อนรับกลับมา จัดการผลงาน คำขอจ้างงาน และโปรไฟล์ศิลปินของคุณได้ในที่เดียว",
            )}
          </p>
        </div>

        <Link
          to="/artists/$id"
          params={{ id: userId }}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-sm font-medium transition-colors hover:border-[#74171C]/40"
        >
          <UserRound size={16} />
          {tx("View public profile", "ดูโปรไฟล์สาธารณะ")}
          <ArrowRight size={15} />
        </Link>
      </div>

      <div className="mb-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<Images size={20} />}
          label={tx("Total artworks", "ผลงานทั้งหมด")}
          value={artworks.length}
          detail={tx("In your gallery", "ในแกลเลอรีของคุณ")}
        />

        <StatCard
          icon={<Check size={20} />}
          label={tx("Published", "เผยแพร่แล้ว")}
          value={publishedCount}
          detail={tx("Visible in marketplace", "แสดงบนมาร์เก็ตเพลส")}
        />

        <StatCard
          icon={<FileText size={20} />}
          label={tx("Pending requests", "คำขอที่รอดำเนินการ")}
          value={pendingCount}
          detail={tx("Waiting for action", "รอการดำเนินการ")}
        />

        <StatCard
          icon={<CircleDollarSign size={20} />}
          label={tx("Starting price", "ราคาเริ่มต้น")}
          value={
            profileQ.data?.commissionMin == null
              ? "—"
              : formatTHB(profileQ.data.commissionMin)
          }
          detail={tx("Commission starting price", "ราคาจ้างงานเริ่มต้น")}
        />
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              commissionOpen ? "bg-emerald-500" : "bg-gray-400"
            }`}
          />

          <div>
            <p className="text-sm font-semibold">
              {commissionOpen
                ? tx("Open for commissions", "กำลังเปิดรับงาน")
                : tx("Commissions closed", "ปิดรับงาน")}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {commissionOpen
                ? tx(
                    "Customers can send you commission requests.",
                    "ลูกค้าสามารถส่งคำขอจ้างงานให้คุณได้",
                  )
                : tx(
                    "Enable commissions in your artist settings.",
                    "เปิดรับงานได้ในหน้าตั้งค่าโปรไฟล์",
                  )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab("settings")}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#74171C] hover:underline"
        >
          <Settings2 size={16} />
          {tx("Manage availability", "จัดการการรับงาน")}
        </button>
      </div>

      <div className={`${panelClass} overflow-hidden`}>
        <div className="border-b border-border px-4 pt-4 sm:px-7 sm:pt-6">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const selected = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-2 rounded-t-xl px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80 ${
                    selected
                      ? "bg-[#74171C] text-white"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>

                  {tab.count !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        selected
                          ? "bg-white/20 text-white"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5 sm:p-7 lg:p-9">
          {activeTab === "gallery" && (
            <section>
              <SectionHeading
                eyebrow={tx("Portfolio", "พอร์ตโฟลิโอ")}
                title={tx("My Gallery", "ผลงานของฉัน")}
                description={tx(
                  "Manage the artwork you showcase in the marketplace.",
                  "จัดการผลงานที่คุณต้องการแสดงบนมาร์เก็ตเพลส",
                )}
                action={artworks.length > 0 ? (
                  <Link
                    to="/upload"
                    className="btn-primary inline-flex items-center gap-2"
                  >
                    <Plus size={17} />
                    {tx("Upload artwork", "อัปโหลดผลงาน")}
                  </Link>
                ) : undefined}
              />

              {artworksQ.isLoading ? (
                <p className="py-10 text-center text-muted-foreground">
                  {tx("Loading…", "กำลังโหลด…")}
                </p>
              ) : artworksQ.isError ? (
                <div className="rounded-xl border border-border p-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    {tx(
                      "Could not load artworks.",
                      "ไม่สามารถโหลดรายการผลงานได้",
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => artworksQ.refetch()}
                    className="btn-ghost mt-4"
                  >
                    {tx("Retry", "ลองอีกครั้ง")}
                  </button>
                </div>
              ) : artworks.length === 0 ? (
                <div className="flex min-h-[270px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-secondary/20 px-5 py-12 text-center">
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#74171C]/[0.07] text-[#74171C]">
                    <ImagePlus size={30} />
                  </div>

                  <h3 className="font-display text-xl font-semibold">
                    {tx(
                      "Your gallery is waiting for its first artwork",
                      "เริ่มสร้างแกลเลอรีผลงานของคุณ",
                    )}
                  </h3>

                  <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
                    {tx(
                      "Upload your first artwork to build your portfolio and let customers discover your creative style.",
                      "อัปโหลดผลงานแรกเพื่อสร้างพอร์ตโฟลิโอ และให้ลูกค้าได้ค้นพบสไตล์งานของคุณ",
                    )}
                  </p>

                  <Link
                    to="/upload"
                    className="btn-primary mt-6 inline-flex items-center gap-2"
                  >
                    <Plus size={17} />
                    {tx(
                      "Upload your first artwork",
                      "อัปโหลดผลงานแรก",
                    )}
                  </Link>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {artworks.map((artwork) => (
                    <article
                      key={artwork.id}
                      className="rounded-xl border border-border bg-background p-5 transition-shadow hover:shadow-sm"
                    >
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="break-words font-semibold">
                            {artwork.title}
                          </h3>

                          <p className="mt-2 text-sm text-muted-foreground">
                            {artwork.purpose === "portfolio"
                              ? tx(
                                  "Portfolio only",
                                  "ผลงานสำหรับแสดงเท่านั้น",
                                )
                              : formatTHB(artwork.price)}
                          </p>
                        </div>

                        <span
                          className={
                            artwork.status === "published"
                              ? "tag tag-active"
                              : "tag"
                          }
                        >
                          {tx(
                            ...(STATUS_TEXT[artwork.status] ?? [
                              artwork.status,
                              artwork.status,
                            ]),
                          )}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 border-t border-border pt-4 text-sm">
                        <Link
                          to="/edit/$id"
                          params={{ id: artwork.id }}
                          className="btn-ghost !px-3 !py-1.5"
                        >
                          {tx("Edit", "แก้ไข")}
                        </Link>

                        {artwork.status !== "published" ? (
                          <button
                            type="button"
                            onClick={() =>
                              setStatus(artwork.id, "published")
                            }
                            className="btn-ghost !px-3 !py-1.5"
                          >
                            {tx("Publish", "เผยแพร่")}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setStatus(artwork.id, "unpublished")
                            }
                            className="btn-ghost !px-3 !py-1.5"
                          >
                            {tx("Unpublish", "ยกเลิกเผยแพร่")}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            removeArtwork(artwork.id, artwork.title)
                          }
                          className="btn-ghost !px-3 !py-1.5 text-destructive"
                        >
                          {tx("Delete", "ลบ")}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === "requests" && (
            <div className="space-y-6">
              <section>
                <SectionHeading
                  eyebrow={tx("Commissions", "งานจ้างวาด")}
                  title={tx(
                    "Incoming Commission Requests",
                    "คำขอจ้างงานที่ได้รับ",
                  )}
                  description={tx(
                    "Review requests, discuss quotes and manage commission progress.",
                    "ตรวจสอบคำขอ พูดคุยเรื่องราคา และจัดการสถานะงานจ้างวาด",
                  )}
                />

                {requestsQ.isLoading ? (
                  <p className="py-8 text-center text-muted-foreground">
                    {tx("Loading…", "กำลังโหลด…")}
                  </p>
                ) : requestsQ.isError ? (
                  <div className="rounded-xl border border-border p-8 text-center">
                    <p className="text-sm text-muted-foreground">
                      {tx(
                        "Could not load requests.",
                        "ไม่สามารถโหลดคำขอจ้างงานได้",
                      )}
                    </p>
                    <button
                      type="button"
                      className="btn-ghost mt-4"
                      onClick={() => requestsQ.refetch()}
                    >
                      {tx("Retry", "ลองอีกครั้ง")}
                    </button>
                  </div>
                ) : requests.length === 0 ? (
                  <div className="flex min-h-[200px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-secondary/20 p-8 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[#74171C]/[0.07] text-[#74171C]">
                      <MessageSquare size={25} />
                    </div>

                    <h3 className="font-semibold">
                      {tx(
                        "No commission requests yet",
                        "ยังไม่มีคำขอจ้างงาน",
                      )}
                    </h3>

                    <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                      {tx(
                        "When customers request custom artwork, their requests will appear here.",
                        "เมื่อลูกค้าส่งคำขอจ้างงาน รายละเอียดจะแสดงในส่วนนี้",
                      )}
                    </p>

                    {!commissionOpen && (
                      <button
                        type="button"
                        onClick={() => setActiveTab("settings")}
                        className="mt-5 text-sm font-semibold text-[#74171C] underline underline-offset-4"
                      >
                        {tx(
                          "Open for commissions",
                          "ตั้งค่าเปิดรับงาน",
                        )}
                      </button>
                    )}
                  </div>
                ) : (
                  <ul className="space-y-5">
                    {requests.map((request) => (
                      <li
                        key={request.id}
                        className="rounded-xl border border-border bg-background p-5 sm:p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold">
                              {request.customerName}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {tx(
                                "Commission request",
                                "คำขอจ้างงาน",
                              )}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {request.isTest && (
                              <span className="tag">
                                {tx("Test record", "ข้อมูลทดสอบ")}
                              </span>
                            )}

                            <span
                              className={
                                request.status === "pending"
                                  ? "tag"
                                  : "tag tag-active"
                              }
                            >
                              {tx(
                                ...(STATUS_TEXT[request.status] ?? [
                                  request.status,
                                  request.status,
                                ]),
                              )}
                            </span>
                          </div>
                        </div>

                        <p className="mt-5 whitespace-pre-line text-sm leading-7">
                          {request.description}
                        </p>

                        <div className="mt-5 rounded-xl bg-secondary/40 p-4">
                          <p className="text-sm text-muted-foreground">
                            {tx("Budget", "งบประมาณ")}{" "}
                            <span className="font-semibold text-foreground">
                              {formatTHB(request.budget)}
                            </span>
                          </p>

                          {request.deadline && (
                            <p className="mt-2 text-sm text-muted-foreground">
                              {tx("Deadline", "กำหนดส่ง")}{" "}
                              {fmtDate(request.deadline)}
                            </p>
                          )}

                          {request.tags.length > 0 && (
                            <p className="mt-2 text-xs leading-6 text-muted-foreground">
                              {tx("Tags", "แท็ก")}:{" "}
                              {request.tags
                                .map((tag) => tagName(tag))
                                .join(", ")}
                            </p>
                          )}
                        </div>

                        <div className="mt-5 space-y-5">
                          <QuotePanel
                            request={request}
                            role="artist"
                            onChanged={() =>
                              queryClient.invalidateQueries({
                                queryKey: [
                                  "incoming-requests",
                                  userId,
                                ],
                              })
                            }
                          />

                          <RequestThread
                            request={request}
                            userId={userId}
                          />
                        </div>

                        {request.status === "accepted" && (
                          <button
                            type="button"
                            onClick={() =>
                              respond(request, "delivered")
                            }
                            className="btn-primary mt-5 !px-4 !py-2"
                          >
                            {tx(
                              "Mark as delivered",
                              "ยืนยันการส่งมอบงาน",
                            )}
                          </button>
                        )}

                        {request.status === "pending" && (
                          <div className="mt-5 flex flex-wrap gap-3">
                            <button
                              type="button"
                              disabled={
                                request.quoteStatus !== "agreed"
                              }
                              title={
                                request.quoteStatus !== "agreed"
                                  ? tx(
                                      "The customer must agree to your quote first",
                                      "ลูกค้าต้องตกลงใบเสนอราคาก่อน",
                                    )
                                  : undefined
                              }
                              onClick={() =>
                                respond(request, "accepted")
                              }
                              className="btn-primary !px-4 !py-2 disabled:opacity-50"
                            >
                              {tx("Accept Commission", "รับงานคอมมิชชัน")}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                respond(request, "declined")
                              }
                              className="btn-ghost !px-4 !py-2"
                            >
                              {tx("Decline", "ปฏิเสธ")}
                            </button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <div className="border-t border-border pt-6">
                <InquiryList role="artist" userId={userId} />
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <section>
              <SectionHeading
                eyebrow={tx("Artist Account", "บัญชีศิลปิน")}
                title={tx(
                  "Artist Profile Settings",
                  "ตั้งค่าโปรไฟล์ศิลปิน",
                )}
                description={tx(
                  "Update your public information, artistic specialties and commission availability.",
                  "แก้ไขข้อมูลสาธารณะ สไตล์งาน และการเปิดรับงานของคุณ",
                )}
              />

              <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,1fr)]">
                <div className="min-w-0">{profileForm}</div>
                <aside className="space-y-5 lg:sticky lg:top-28">
                  <div className="rounded-2xl border border-border bg-secondary/20 p-6">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#74171C]/[0.08] text-[#74171C]">
                      <UserRound size={24} />
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#74171C]">
                      {tx("Profile preview", "ตัวอย่างข้อมูลโปรไฟล์")}
                    </p>
                    <h3 className="mt-2 break-words font-display text-2xl font-semibold">
                      {displayName.trim() || tx("Your artist name", "ชื่อศิลปินของคุณ")}
                    </h3>
                    {city.trim() && (
                      <p className="mt-1 text-sm text-muted-foreground">{city}</p>
                    )}
                    <p className="mt-4 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                      {bio.trim() || tx("Your introduction will appear here.", "คำแนะนำตัวของคุณจะแสดงที่นี่")}
                    </p>
                    <div className="mt-5 border-t border-border pt-4">
                      <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        commissionOpen
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-secondary text-muted-foreground"
                      }`}>
                        <span className={`h-2 w-2 rounded-full ${commissionOpen ? "bg-emerald-600" : "bg-gray-400"}`} />
                        {commissionOpen
                          ? tx("Open for commissions", "เปิดรับงานวาดตามสั่ง")
                          : tx("Commissions closed", "ปิดรับงาน")}
                      </span>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {tx("Starting price", "ราคาเริ่มต้น")}: {commissionMin.trim() !== "" && Number.isFinite(Number(commissionMin)) && Number(commissionMin) >= 0
                          ? formatTHB(Number(commissionMin))
                          : "—"}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {tx("Artwork types", "ประเภทงานที่ทำ")}: {artTypes.map((type) =>
                          type === "traditional"
                            ? tx("Hand-drawn", "งานวาดมือ")
                            : tx("Digital", "งานดิจิทัล")
                        ).join(", ") || "—"}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(tagsQ.data ?? []).filter((tag) => prefTags.includes(tag.id)).map((tag) => (
                          <span key={tag.id} className="rounded-full border border-border bg-background px-2.5 py-1 text-xs">
                            {tagName(tag)}
                          </span>
                        ))}
                      </div>
                    </div>
                    <Link
                      to="/artists/$id"
                      params={{ id: userId }}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#74171C] hover:underline"
                    >
                      {tx("View public profile", "ดูโปรไฟล์สาธารณะ")}
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                  <p className="px-1 text-xs leading-5 text-muted-foreground">
                    {tx(
                      "Preview reflects your current form entries. Save changes to update your public profile.",
                      "ตัวอย่างนี้แสดงข้อมูลที่กำลังแก้ไข กดบันทึกการเปลี่ยนแปลงเพื่ออัปเดตโปรไฟล์สาธารณะ",
                    )}
                  </p>
                </aside>
              </div>
            </section>
          )}
        </div>
      </div>


    </main>
  );
}
