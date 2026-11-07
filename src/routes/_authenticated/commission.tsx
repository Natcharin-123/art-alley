import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { CalendarDays, ChevronDown, ChevronUp, ImagePlus, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { parseMatchSearch, posNum } from "@/lib/match-search";
import type { DeliveryMethod } from "@/lib/marketplace";
import { fetchArtistProfile, fetchTags, formatTHB } from "@/lib/marketplace";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/commission")({

  validateSearch: (s: Record<string, unknown>): {

    artist?: string | undefined;

    tags?: string[] | undefined;

    type?: "traditional" | "digital" | undefined;

    budget?: number | undefined;

  } => {

    const m = parseMatchSearch(s);

    return {

      artist: typeof s["artist"] === "string" ? s["artist"] : undefined,

      tags: m.tags,

      type: m.type,

      budget: posNum(s["budget"]),

    };

  },

  head: () => ({

    meta: [

      { title: "Commission Request — Online Art Marketplace" },

      { name: "description", content: "Send a commission request to an artist." },

    ],

  }),

  component: CommissionPage,

});



const makeSchema = (tx: (en: string, th: string) => string) =>

  z.object({

    description: z

      .string()

      .trim()

      .min(

        20,

        tx(

          "Please describe your idea (at least 20 characters)",

          "กรุณาอธิบายไอเดียอย่างน้อย 20 ตัวอักษร",

        ),

      )

      .max(2000, tx("Max 2000 characters", "ไม่เกิน 2000 ตัวอักษร")),

    budget: z.coerce

      .number({ message: tx("Enter a budget", "กรุณากรอกงบประมาณ") })

      .positive(tx("Budget must be greater than 0", "งบประมาณต้องมากกว่า 0"))

      .max(10_000_000),

    deadline: z.string().optional(),

  });



function CommissionPage() {

  const {

    artist: artistId,

    tags: carriedTags,

    type: carriedType,

    budget: carriedBudget,

  } = Route.useSearch();



  const { user } = useSession();

  const navigate = useNavigate();

  const { tx, tagName } = useI18n();



  const artistQ = useQuery({

    queryKey: ["artist", artistId],

    queryFn: () => fetchArtistProfile(artistId!),

    enabled: !!artistId,

  });



  const tagsQ = useQuery({

    queryKey: ["tags"],

    queryFn: fetchTags,

  });



  const [description, setDescription] = useState("");

  const [budget, setBudget] = useState(

    carriedBudget !== undefined ? String(carriedBudget) : "",

  );

  const [artType, setArtType] = useState<"" | "traditional" | "digital">(

    carriedType ?? "",

  );

  const [delivery, setDelivery] = useState<DeliveryMethod>(

    carriedType === "traditional" ? "physical_shipping" : "digital_file",

  );

  const [refFile, setRefFile] = useState<File | null>(null);

  const [deadline, setDeadline] = useState("");

  const deadlineInputRef = useRef<HTMLInputElement>(null);

  const [tagIds, setTagIds] = useState<string[]>(carriedTags ?? []);

  const [errors, setErrors] = useState<{

    description?: string;

    budget?: string;

  }>({});

  const [busy, setBusy] = useState(false);

  const submittingRef = useRef(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileError, setFileError] = useState("");

  const [deadlineError, setDeadlineError] = useState("");



  if (!artistId) {

    return (

      <main className="mx-auto max-w-xl px-5 py-16 text-center">

        <h1 className="font-display text-3xl">

          {tx("Choose an artist first", "กรุณาเลือกศิลปินก่อน")}

        </h1>

        <p className="mt-3 text-muted-foreground">

          {tx(

            "Use Find Your Artist or Artist Search to pick who you'd like to work with.",

            "ใช้ ค้นหาศิลปินของคุณ หรือ ค้นหาศิลปิน เพื่อเลือกศิลปินที่ต้องการ",

          )}

        </p>

        <Link to="/match" className="btn-primary mt-6 inline-flex">

          {tx("Find your artist", "ค้นหาศิลปินของคุณ")}

        </Link>

      </main>

    );

  }



  const artist = artistQ.data;



  const toggle = (id: string) =>

    setTagIds((p) =>

      p.includes(id) ? p.filter((x) => x !== id) : [...p, id],

    );



  const submit = async (e: React.FormEvent) => {

    e.preventDefault();

    if (submittingRef.current || busy) return;

    if (!artistQ.isSuccess || !artistQ.data || !artistQ.data.commissionOpen || artistId === user?.id) {

      toast.error(tx("This artist is not available for commission requests", "ศิลปินรายนี้ไม่เปิดรับคำขอจ้างงาน"));

      return;

    }



    if (!user) {

      toast.error(tx("Please sign in again", "กรุณาเข้าสู่ระบบอีกครั้ง"));

      return;

    }



    const check = makeSchema(tx).safeParse({

      description,

      budget,

      deadline,

    });



    if (!check.success) {

      const errs: { description?: string; budget?: string } = {};



      check.error.issues.forEach((i) => {

        const k = i.path[0] === "budget" ? "budget" : "description";

        errs[k] ??= i.message;

      });



      setErrors(errs);

      return;

    }



    setErrors({});

    const today = new Date();

    const todayLocal = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    if (deadline && deadline < todayLocal) {

      setDeadlineError(tx("Please choose today or a future date", "กรุณาเลือกวันนี้หรือวันที่ในอนาคต"));

      return;

    }

    setDeadlineError("");



    if (

      refFile &&

      (!refFile.type.startsWith("image/") ||

        refFile.size > 5 * 1024 * 1024)

    ) {

      setFileError(tx("Reference must be an image under 5 MB", "ภาพอ้างอิงต้องเป็นไฟล์ภาพขนาดไม่เกิน 5 MB"));

      return;

    }



    setFileError("");

    submittingRef.current = true;

    setBusy(true);



    try {

      let reference_image_path: string | null = null;



      if (refFile) {

        const ext =

          refFile.name

            .split(".")

            .pop()

            ?.toLowerCase()

            .replace(/[^a-z0-9]/g, "") || "jpg";



        const path = `${user!.id}/references/${crypto.randomUUID()}.${ext}`;



        const { error: upErr } = await supabase.storage

          .from("artworks")

          .upload(path, refFile, {

            contentType: refFile.type,

          });



        if (upErr) throw upErr;



        reference_image_path = path;

      }



      const { data: row, error: insErr } = await supabase

        .from("commission_requests")

        .insert({

          customer_id: user!.id,

          artist_id: artistId,

          description: check.data.description,

          budget: check.data.budget,

          deadline: check.data.deadline || null,

          art_type: artType || null,

          delivery_method: delivery,

          reference_image_path,

        })

        .select("id")

        .single();



      if (insErr) throw insErr;



      if (tagIds.length > 0) {

        const { error: tagErr } = await supabase

          .from("commission_request_tags")

          .insert(

            tagIds.map((tag_id) => ({

              request_id: row.id,

              tag_id,

            })),

          );



        if (tagErr) throw tagErr;

      }



      toast.success(

        tx("Request sent to the artist", "ส่งคำขอถึงศิลปินแล้ว"),

      );



      navigate({ to: "/requests" });

    } catch (err) {

      toast.error(

        err instanceof Error

          ? err.message

          : tx("Could not send the request", "ส่งคำขอไม่สำเร็จ"),

      );

    } finally {

      submittingRef.current = false;

      setBusy(false);

    }

  };



  const tags = tagsQ.data ?? [];



  const byCategory = (c: string) =>

    tags.filter((t) => t.category === c);



  return (

    <main className="mx-auto max-w-xl px-4 py-10 sm:px-5">

      <h1 className="font-display text-5xl leading-none">

        {tx("Commission request", "คำขอจ้างงาน")}

      </h1>



      {artistQ.isLoading ? (

        <p className="mt-4 text-muted-foreground">

          {tx("Loading artist…", "กำลังโหลดข้อมูลศิลปิน…")}

        </p>

      ) : artistQ.isError ? (

        <div className="mt-4 rounded-2xl border border-border p-5" role="alert">

          <p className="text-destructive">{tx("Could not load artist information.", "โหลดข้อมูลศิลปินไม่สำเร็จ")}</p>

          <button type="button" className="btn-ghost mt-3" onClick={() => void artistQ.refetch()}>{tx("Try again", "ลองอีกครั้ง")}</button>

        </div>

      ) : !artist ? (

        <p className="mt-4 text-destructive" role="alert">{tx("Artist not found", "ไม่พบศิลปิน")}</p>

      ) : !artist.commissionOpen ? (

        <p className="mt-4 rounded-2xl border border-border p-4 text-muted-foreground" role="status">{tx("This artist is not accepting commissions right now.", "ศิลปินรายนี้ยังไม่เปิดรับงานจ้างในขณะนี้")}</p>

      ) : user?.id === artistId ? (

        <p className="mt-4 text-muted-foreground" role="status">{tx("You cannot send a commission request to yourself.", "คุณไม่สามารถส่งคำขอจ้างงานให้ตัวเองได้")}</p>

      ) : (

        <p className="mt-2 text-muted-foreground">

          {tx("To", "ถึง")}{" "}

          <strong className="text-foreground">

            {artist?.displayName ??

              tx("this artist", "ศิลปินคนนี้")}

          </strong>

          {artist?.commissionMin !== null &&

            artist?.commissionMin !== undefined &&

            ` · ${tx("usual minimum", "ราคาขั้นต่ำ")} ${formatTHB(

              artist.commissionMin,

            )}`}

        </p>

      )}



      <form onSubmit={submit} noValidate className="mt-8 space-y-5">

        <div>

          <label className="label" htmlFor="desc">

            {tx("Project description *", "รายละเอียดงาน *")}

          </label>

          <textarea

            id="desc"

            aria-invalid={!!errors.description}

            aria-describedby={errors.description ? "desc-error" : undefined}

            rows={5}

            className="field"

            maxLength={2000}

            value={description}

            onChange={(e) => setDescription(e.target.value)}

            placeholder={tx(

              "Subject, size, colors, how you plan to use the piece…",

              "หัวข้อ ขนาด สี และการนำไปใช้…",

            )}

          />

          {errors.description && (

            <p id="desc-error" role="alert" className="mt-1 text-xs text-destructive">

              {errors.description}

            </p>

          )}

        </div>



        <div>

          <label className="label" htmlFor="budget">

            {tx("Proposed budget (THB) *", "งบประมาณที่เสนอ (บาท) *")}

          </label>

          <div className="relative">
            <input
              id="budget"
              aria-invalid={!!errors.budget}
              aria-describedby={errors.budget ? "budget-error" : undefined}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              className="field !pr-14"
              value={budget}
              onChange={(e) => {
                const next = e.target.value;
                if (/^\d*(?:\.\d{0,2})?$/.test(next)) setBudget(next);
              }}
            />
            <div className="absolute inset-y-1 right-2 flex w-8 flex-col justify-center gap-0.5">
              <button
                type="button"
                aria-label={tx("Increase budget by 100 baht", "เพิ่มงบประมาณ 100 บาท")}
                className="flex h-4 items-center justify-center rounded-t-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                onClick={() => setBudget((previous) => String(Math.min(10_000_000, Math.round(((Number(previous) || 0) + 100) * 100) / 100)))}
              >
                <ChevronUp aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={tx("Decrease budget by 100 baht", "ลดงบประมาณ 100 บาท")}
                className="flex h-4 items-center justify-center rounded-b-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                onClick={() => setBudget((previous) => String(Math.max(0, Math.round(((Number(previous) || 0) - 100) * 100) / 100)))}
              >
                <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {errors.budget && (

            <p id="budget-error" role="alert" className="mt-1 text-xs text-destructive">

              {errors.budget}

            </p>

          )}

          {artist?.commissionMin !== null &&

            artist?.commissionMin !== undefined &&

            Number(budget) > 0 &&

            Number(budget) < artist.commissionMin && (

              <p className="mt-1 text-xs text-destructive">

                {tx(

                  "Below this artist's usual minimum of",

                  "ต่ำกว่าราคาขั้นต่ำของศิลปิน",

                )}{" "}

                {formatTHB(artist.commissionMin)}

              </p>

            )}

        </div>



        <div>

          <p className="label">

            {tx("Artwork type", "ประเภทงาน")}

          </p>



          <div className="flex gap-1.5" role="group">

            {(["traditional", "digital"] as const).map((v) => (

              <button

                key={v}

                type="button"

                aria-pressed={artType === v}

                onClick={() =>

                  setArtType(artType === v ? "" : v)

                }

                className={

                  artType === v ? "tag tag-active" : "tag"

                }

              >

                {v === "digital"

                  ? tx("Digital Art", "งานดิจิทัล")

                  : tx("Hand-drawn Art", "งานวาดมือ")}

              </button>

            ))}

          </div>

        </div>



        <div>

          <label className="label" htmlFor="delivery">

            {tx(

              "Preferred delivery method *",

              "วิธีส่งมอบที่ต้องการ *",

            )}

          </label>



          <div className="relative">

          <select

            id="delivery"

            className="field appearance-none !pr-12"

            value={delivery}

            onChange={(e) =>

              setDelivery(e.target.value as DeliveryMethod)

            }

          >

            <option value="digital_file">

              {tx("Digital file", "ไฟล์ดิจิทัล")}

            </option>

            <option value="physical_shipping">

              {tx("Physical shipping", "จัดส่งชิ้นงานจริง")}

            </option>

            <option value="pickup">

              {tx("Pickup in person", "รับด้วยตนเอง")}

            </option>

          </select>

          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          </div>

        </div>



        <div>

          <label className="label" htmlFor="ref">

            {tx(

              "Reference image (optional, max 5 MB, private)",

              "ภาพอ้างอิง (ไม่บังคับ ไม่เกิน 5 MB เห็นเฉพาะคุณและศิลปิน)",

            )}

          </label>



          <input

            ref={fileInputRef}

            id="ref"

            type="file"

            accept="image/*"

            className="sr-only"

            onChange={(e) => {

              const file = e.target.files?.[0] ?? null;

              setRefFile(file);

              setFileError(file && (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024)

                ? tx("Reference must be an image under 5 MB", "ภาพอ้างอิงต้องเป็นไฟล์ภาพขนาดไม่เกิน 5 MB")

                : "");

            }}

          />

          <div className="flex items-center gap-2">

            <button

              type="button"

              className="field flex min-h-11 flex-1 items-center gap-3 text-left"

              onClick={() => fileInputRef.current?.click()}

              aria-describedby={fileError ? "ref-error" : undefined}

            >

              <ImagePlus className="h-4 w-4 shrink-0 text-primary" />

              <span className={`min-w-0 flex-1 truncate text-sm ${refFile ? "text-foreground" : "text-muted-foreground"}`}>

                {refFile ? refFile.name : tx("Choose reference image", "เลือกรูปภาพอ้างอิง")}

              </span>

            </button>

            {refFile && (

              <button

                type="button"

                aria-label={tx("Remove selected image", "นำรูปภาพที่เลือกออก")}

                className="rounded-full border border-border p-2 text-muted-foreground hover:text-foreground"

                onClick={() => {

                  setRefFile(null);

                  setFileError("");

                  if (fileInputRef.current) fileInputRef.current.value = "";

                }}

              >

                <X className="h-4 w-4" />

              </button>

            )}

          </div>

          {fileError && <p id="ref-error" className="mt-1 text-xs text-destructive" role="alert">{fileError}</p>}

        </div>



        <div>

          <label className="label" htmlFor="deadline">

            {tx("Deadline (optional)", "กำหนดส่ง (ไม่บังคับ)")}

          </label>



          <div className="relative">

            <input

              ref={deadlineInputRef}

              id="deadline"

              type="date"

              lang={tx("en", "th")}

              className="pointer-events-none absolute left-0 top-0 h-full w-full opacity-0"

              tabIndex={-1}

              value={deadline}

              onChange={(e) => { setDeadline(e.target.value); setDeadlineError(""); }}

              aria-label={tx("Deadline (optional)", "กำหนดส่ง (ไม่บังคับ)")}

            />

            <button

              type="button"

              className="field flex min-h-11 items-center justify-between gap-3 text-left"

              aria-label={tx("Choose deadline date", "เลือกวันที่กำหนดส่ง")}

              aria-describedby={deadlineError ? "deadline-error" : undefined}

              onClick={() => {

                const input = deadlineInputRef.current;

                if (!input) return;

                try { input.showPicker(); } catch { input.focus(); input.click(); }

              }}

            >

              <span className={`text-sm ${deadline ? "text-foreground" : "text-muted-foreground"}`}>

                {deadline

                  ? `${deadline.slice(8, 10)}/${deadline.slice(5, 7)}/${deadline.slice(0, 4)}`

                  : "DD/MM/YYYY"}

              </span>

              <CalendarDays className="h-4 w-4 shrink-0 text-primary" />

            </button>

          </div>

          {deadlineError && <p id="deadline-error" className="mt-1 text-xs text-destructive" role="alert">{deadlineError}</p>}

        </div>



        <div className="space-y-4">

          <p className="label">

            {tx(

              "Selected tags (from your match — edit if needed)",

              "แท็กที่เลือก (จากการจับคู่ แก้ไขได้)",

            )}

          </p>



          {(["style", "type"] as const).map((c) => (

            <div key={c}>

              <p className="mb-1 text-xs text-muted-foreground">

                {c === "style"

                  ? tx("Style", "สไตล์")

                  : tx("Subject", "หัวข้อ")}

              </p>



              <div className="flex flex-wrap gap-1.5">

                {byCategory(c).map((t) => (

                  <button

                    key={t.id}

                    type="button"

                    onClick={() => toggle(t.id)}

                    className={

                      tagIds.includes(t.id)

                        ? "tag tag-active"

                        : "tag"

                    }

                    aria-pressed={tagIds.includes(t.id)}

                  >

                    {tagName(t)}

                  </button>

                ))}

              </div>

            </div>

          ))}

        </div>



        <button

          type="submit"

          className="btn-primary w-full"

          disabled={busy || !artistQ.isSuccess || !artist?.commissionOpen || user?.id === artistId || !!fileError}

        >

          {busy

            ? tx("Sending…", "กำลังส่ง…")

            : tx("Send request", "ส่งคำขอ")}

        </button>



        <p className="text-center text-xs text-muted-foreground">

          {tx(

            "After sending, you and the artist can discuss details on your requests page before they accept or decline. No payment is taken on this demo site.",

            "หลังส่งคำขอ คุณและศิลปินคุยรายละเอียดกันได้ที่หน้าคำขอของฉันก่อนศิลปินตอบรับหรือปฏิเสธ เว็บไซต์นี้ไม่มีการชำระเงิน",

          )}

        </p>

      </form>

    </main>

  );

}
