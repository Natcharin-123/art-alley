
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, RefreshCw } from "lucide-react";
import {
  fetchPublishedArtworks,
  fetchTags,
  signedUrlMap,
} from "@/lib/marketplace";
import { filterArtworks } from "@/lib/matching";
import { ArtworkCard, EmptyMarketplace } from "@/components/site";
import { useSession } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Explore Artworks — Online Art Marketplace" },
      {
        name: "description",
        content:
          "Discover artworks from artists. Explore hand-drawn and digital art by style, subject and budget.",
      },
      {
        property: "og:title",
        content: "Explore Artworks — Online Art Marketplace",
      },
      {
        property: "og:description",
        content:
          "Discover artworks from artists. Explore hand-drawn and digital art by style, subject and budget.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const num = (s: string) =>
  s.trim() === "" || isNaN(Number(s)) ? null : Number(s);

type Sort = "newest" | "price-asc" | "price-desc";

function Index() {
  const { user } = useSession();
  const { tx, tagName, locale } = useI18n();

  const tagsQ = useQuery({
    queryKey: ["tags"],
    queryFn: fetchTags,
  });

  const artworksQ = useQuery({
    queryKey: ["artworks", "published"],
    queryFn: fetchPublishedArtworks,
  });

  const paths = (artworksQ.data ?? [])
    .filter((a) => a.purpose === "for_sale" && !!a.imagePath)
    .map((a) => a.imagePath);

  const urlsQ = useQuery({
    queryKey: ["signed-urls", paths],
    queryFn: () => signedUrlMap(paths),
    enabled: paths.length > 0,
  });

  const [query, setQuery] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [medium, setMedium] = useState("");
  const [type, setType] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [sort, setSort] = useState<Sort>("newest");

  const artworks = (artworksQ.data ?? []).filter(
    (a) => a.purpose === "for_sale",
  );
  const tags = tagsQ.data ?? [];

  const styleTags = tags.filter((t) => t.category === "style");
  const mediumTags = tags.filter((t) => t.category === "medium");
  const typeTags = tags.filter((t) => t.category === "type");

  const results = useMemo(() => {
    const filtered = filterArtworks(
      artworks,
      {
        query,
        tagIds,
        medium,
        type,
        min: num(min),
        max: num(max),
      }
    );

    const sorted = [...filtered];

    if (sort === "price-asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      sorted.sort((a, b) => b.price - a.price);
    }

    return sorted;
  }, [artworks, query, tagIds, medium, type, min, max, sort]);

  const toggle = (id: string) => {
    setTagIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const reset = () => {
    setQuery("");
    setTagIds([]);
    setMedium("");
    setType("");
    setMin("");
    setMax("");
    setSort("newest");
  };

  const badRange =
    num(min) !== null &&
    num(max) !== null &&
    num(min)! > num(max)!;
  const badBudget =
    (num(min) !== null && num(min)! < 0) ||
    (num(max) !== null && num(max)! < 0);

  const mediumLabel = (tag: (typeof mediumTags)[number]) => {
    const name = tagName(tag);

    if (locale.startsWith("th")) {
      if (/traditional|ดั้งเดิม/i.test(name)) return "งานวาดมือ";
      if (/digital|ดิจิทัล/i.test(name)) return "งานดิจิทัล";
    }

    return name;
  };

  const dropdownClass =
    "field !w-full appearance-none !pr-11 cursor-pointer";

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:py-14 lg:px-8">
      <section className="mb-10 max-w-2xl">
        <h1 className="font-display text-[clamp(2.5rem,6vw,5rem)] leading-[1.12] tracking-tight">
          {tx("Explore Artworks", "สำรวจผลงาน")}
        </h1>

        <p className="mt-3 leading-relaxed text-muted-foreground">
          {tx(
            "Search or filter artworks by style, art type, subject and budget. Demo listings are clearly labeled.",
            "ค้นหาผลงานหรือเลือกตัวกรองตามสไตล์ ประเภทงานศิลปะ หมวดหมู่ และงบประมาณ โดยผลงานตัวอย่างจะมีป้ายกำกับชัดเจน"
          )}
        </p>
      </section>

      {artworksQ.isLoading ? (
        <div role="status" aria-live="polite" className="space-y-6">
          <p className="text-sm text-muted-foreground">
            {tx("Loading artwork…", "กำลังโหลดผลงาน…")}
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="animate-pulse space-y-3" aria-hidden="true">
                <div className="aspect-[3/4] rounded-2xl bg-secondary" />
                <div className="h-4 w-3/4 rounded bg-secondary" />
                <div className="h-3 w-1/2 rounded bg-secondary" />
              </div>
            ))}
          </div>
        </div>
      ) : artworksQ.isError ? (
        <div role="alert" className="rounded-2xl border border-border p-8 text-center">
          <p className="text-destructive">
            {tx(
              "Could not load artwork. Please try again.",
              "โหลดผลงานไม่สำเร็จ กรุณาลองอีกครั้ง"
            )}
          </p>
          <button
            type="button"
            className="btn-primary mt-5 inline-flex items-center gap-2"
            onClick={() => void artworksQ.refetch()}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {tx("Try again", "ลองอีกครั้ง")}
          </button>
        </div>
      ) : artworks.length === 0 ? (
        <EmptyMarketplace signedIn={!!user} />
      ) : (
        <div className="grid gap-10 md:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
          <aside
            aria-label={tx("Artwork filters", "ตัวกรองผลงาน")}
            className="min-w-0 space-y-6 rounded-2xl border border-border p-5 md:rounded-none md:border-0 md:p-0"
          >
            <div>
              <label className="label" htmlFor="q">
                {tx("Search", "ค้นหา")}
              </label>

              <input
                id="q"
                className="field"
                placeholder={tx(
                  "Title or artist",
                  "ชื่อผลงานหรือศิลปิน"
                )}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                maxLength={80}
              />
            </div>

            <div>
              <p className="label">
                {tx("Style tags", "แท็กสไตล์")}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {styleTags.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggle(tag.id)}
                    className={
                      tagIds.includes(tag.id)
                        ? "tag tag-active"
                        : "tag"
                    }
                    aria-pressed={tagIds.includes(tag.id)}
                  >
                    {tagName(tag)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label" htmlFor="medium">
                {tx("Art type", "ประเภทงานศิลปะ")}
              </label>

              <div className="relative">
                <select
                  id="medium"
                  className={dropdownClass}
                  value={medium}
                  onChange={(e) => setMedium(e.target.value)}
                >
                  <option value="">
                    {tx("All art types", "ทุกประเภท")}
                  </option>

                  {mediumTags.map((tag) => (
                    <option key={tag.id} value={tag.id}>
                      {mediumLabel(tag)}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={17}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="type">
                {tx("Subject", "หมวดหมู่ผลงาน")}
              </label>

              <div className="relative">
                <select
                  id="type"
                  className={dropdownClass}
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="">
                    {tx("All subjects", "ทุกหมวดหมู่")}
                  </option>

                  {typeTags.map((tag) => (
                    <option key={tag.id} value={tag.id}>
                      {tagName(tag)}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={17}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            </div>

            <div>
              <p className="label">
                {tx("Budget (THB)", "งบประมาณ (บาท)")}
              </p>

              <div className="grid grid-cols-2 gap-2">
                <input
                  className="field min-w-0"
                  type="number"
                  min={0}
                  placeholder={tx("Min", "ขั้นต่ำ")}
                  value={min}
                  onChange={(e) => setMin(e.target.value)}
                  aria-label={tx(
                    "Minimum budget",
                    "งบประมาณขั้นต่ำ"
                  )}
                />

                <input
                  className="field min-w-0"
                  type="number"
                  min={0}
                  placeholder={tx("Max", "สูงสุด")}
                  value={max}
                  onChange={(e) => setMax(e.target.value)}
                  aria-label={tx(
                    "Maximum budget",
                    "งบประมาณสูงสุด"
                  )}
                />
              </div>

              {badRange && (
                <p role="alert" className="mt-2 text-xs text-destructive">
                  {tx(
                    "Minimum budget cannot exceed maximum budget.",
                    "งบประมาณขั้นต่ำต้องไม่มากกว่างบประมาณสูงสุด"
                  )}
                </p>
              )}
              {badBudget && (
                <p role="alert" className="mt-2 text-xs text-destructive">
                  {tx(
                    "Budget cannot be negative.",
                    "งบประมาณต้องไม่ติดลบ"
                  )}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={reset}
              className="btn-ghost w-full"
            >
              {tx("Reset filters", "ล้างตัวกรอง")}
            </button>
          </aside>

          <section className="min-w-0">
            {tagsQ.isError && (
              <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4 text-sm">
                <p className="text-muted-foreground">
                  {tx(
                    "Some filters are unavailable right now.",
                    "ขณะนี้ตัวกรองบางรายการไม่พร้อมใช้งาน"
                  )}
                </p>
                <button type="button" className="link-underline" onClick={() => void tagsQ.refetch()}>
                  {tx("Try again", "ลองอีกครั้ง")}
                </button>
              </div>
            )}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p
                className="text-sm text-muted-foreground"
                aria-live="polite"
              >
                {results.length} / {artworks.length}{" "}
                {tx("artworks", "ผลงาน")}
              </p>

              <div className="relative min-w-[170px]">
                <select
                  className={dropdownClass}
                  value={sort}
                  onChange={(e) =>
                    setSort(e.target.value as Sort)
                  }
                  aria-label={tx(
                    "Sort results",
                    "เรียงผลลัพธ์"
                  )}
                >
                  <option value="newest">
                    {tx("Newest first", "ใหม่ล่าสุด")}
                  </option>
                  <option value="price-asc">
                    {tx(
                      "Price: low to high",
                      "ราคา: ต่ำไปสูง"
                    )}
                  </option>
                  <option value="price-desc">
                    {tx(
                      "Price: high to low",
                      "ราคา: สูงไปต่ำ"
                    )}
                  </option>
                </select>

                <ChevronDown
                  size={17}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            </div>

            {badRange || badBudget ? (
              <div className="rounded-2xl border border-dashed border-border p-8 text-center sm:p-10">
                <p className="font-display text-xl">
                  {tx("Check your budget range", "กรุณาตรวจสอบช่วงงบประมาณ")}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {tx(
                    "Enter a valid minimum and maximum budget to view results.",
                    "กรอกงบประมาณขั้นต่ำและสูงสุดให้ถูกต้องเพื่อดูผลลัพธ์"
                  )}
                </p>
              </div>
            ) : results.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border p-8 text-center sm:p-10">
                <p className="font-display text-xl">
                  {tx(
                    "No artworks match these filters",
                    "ไม่พบผลงานที่ตรงกับตัวกรอง"
                  )}
                </p>

                <p className="mt-2 text-sm text-muted-foreground">
                  {tx(
                    "Try removing a tag or widening the budget.",
                    "ลองยกเลิกแท็กบางรายการหรือเพิ่มช่วงงบประมาณ"
                  )}
                </p>

                <button
                  type="button"
                  onClick={reset}
                  className="btn-primary mt-5"
                >
                  {tx("Reset filters", "ล้างตัวกรอง")}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-8">
                {results.map((artwork) => (
                  <ArtworkCard
                    key={artwork.id}
                    a={artwork}
                    imageUrl={
                      urlsQ.data?.[artwork.imagePath]
                    }
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
