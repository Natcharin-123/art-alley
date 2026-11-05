
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Lang = "en" | "th";

const dict = {
  "nav.explore": { en: "Explore Art", th: "สำรวจผลงาน" },
  "nav.find": { en: "Find Your Artist", th: "ค้นหาศิลปินของคุณ" },
  "nav.artists": { en: "Artist Search", th: "ค้นหาศิลปิน" },
  "nav.how": { en: "How It Works", th: "วิธีใช้งาน" },
  "nav.login": { en: "Login / Register", th: "เข้าสู่ระบบ / สมัคร" },
  "nav.logout": { en: "Sign out", th: "ออกจากระบบ" },
  "nav.favorites": { en: "Favorites", th: "รายการโปรด" },
  "nav.requests": { en: "My requests", th: "คำขอของฉัน" },
  "nav.studio": { en: "Artist dashboard", th: "แดชบอร์ดศิลปิน" },

  "banner": {
    en: "University demo · no real purchases or payments · a proposed 15% platform commission is shown for information only",
    th: "เว็บไซต์สาธิตเพื่อการศึกษา · ไม่มีการซื้อขายหรือชำระเงินจริง · ค่าธรรมเนียมแพลตฟอร์ม 15% เป็นเพียงข้อเสนอเพื่อการนำเสนอ",
  },

  "home.title": {
    en: "Discover Art That Matches Your Style.",
    th: "ค้นพบงานศิลปะที่ตรงกับสไตล์ของคุณ",
  },
  "home.sub": {
    en: "Explore original artworks and connect with Thai artists through simple, transparent tag-based discovery.",
    th: "สำรวจผลงานต้นฉบับและเชื่อมต่อกับศิลปินไทยผ่านระบบค้นหาด้วยแท็กที่เรียบง่ายและโปร่งใส",
  },
  "home.tagline": {
    en: "A Platform Where Art Finds Its People.",
    th: "แพลตฟอร์มที่ศิลปะได้พบกับผู้คนของมัน",
  },
  "home.ctaExplore": {
    en: "Explore Artworks",
    th: "สำรวจผลงาน",
  },
  "home.ctaFind": {
    en: "Find Your Artist",
    th: "ค้นหาศิลปินของคุณ",
  },
  "home.search": {
    en: "Search artists by name",
    th: "ค้นหาศิลปินด้วยชื่อ",
  },
  "home.searchBtn": {
    en: "Search",
    th: "ค้นหา",
  },
  "home.styles": {
    en: "Browse by style",
    th: "เลือกดูตามสไตล์",
  },
  "home.recent": {
    en: "Recently listed",
    th: "ผลงานล่าสุด",
  },
  "home.recentEmpty": {
    en: "Artwork will appear here when artists upload their work.",
    th: "ผลงานจะแสดงที่นี่เมื่อศิลปินอัปโหลด",
  },
  "home.how": {
    en: "How It Works",
    th: "วิธีใช้งาน",
  },
  "home.step1": {
    en: "Choose hand-drawn or digital art, styles, tags and a budget.",
    th: "เลือกงานวาดมือหรืองานดิจิทัล สไตล์ แท็ก และงบประมาณ",
  },
  "home.step2": {
    en: "See artists ranked by how many of your tags they match.",
    th: "ดูศิลปินที่เรียงตามจำนวนแท็กที่ตรงกับคุณ",
  },
  "home.step3": {
    en: "Review portfolios and prices, then pick an artist.",
    th: "ดูผลงานและราคา แล้วเลือกศิลปิน",
  },
  "home.step4": {
    en: "Send a commission request and agree on details together.",
    th: "ส่งคำขอจ้างงานและตกลงรายละเอียดร่วมกัน",
  },
  "home.types": {
    en: "Hand-drawn and Digital Art",
    th: "งานวาดมือและงานดิจิทัล",
  },
  "home.trad": {
    en: "Handmade work — pencil, watercolor, acrylic, oil, ink. Delivered as a physical piece or a scan.",
    th: "งานทำมือ — ดินสอ สีน้ำ อะคริลิก สีน้ำมัน หมึก ส่งเป็นชิ้นงานจริงหรือไฟล์สแกน",
  },
  "home.digi": {
    en: "Created on screen — illustration, character and anime art, digital portraits. Delivered as files.",
    th: "สร้างบนหน้าจอ — ภาพประกอบ ตัวละคร อนิเมะ ภาพเหมือนดิจิทัล ส่งเป็นไฟล์",
  },
  "home.commission": {
    en: "Commissions, on your terms",
    th: "จ้างงานได้ตามที่คุณต้องการ",
  },
  "home.commissionText": {
    en: "You don't need a full brief to start. Match first, pick an artist, then describe your idea. You and the artist discuss details before they accept.",
    th: "ไม่ต้องเตรียมรายละเอียดทั้งหมดก่อน จับคู่ก่อน เลือกศิลปิน แล้วอธิบายไอเดีย คุณและศิลปินคุยรายละเอียดกันก่อนศิลปินรับงาน",
  },
  "home.artistCta": {
    en: "Are you an artist? Create a free profile and list your work.",
    th: "คุณเป็นศิลปินใช่ไหม? สร้างโปรไฟล์ฟรีและลงผลงานของคุณ",
  },
  "home.artistBtn": {
    en: "Join as an artist",
    th: "สมัครเป็นศิลปิน",
  },

  "match.title": {
    en: "Find Your Artist",
    th: "ค้นหาศิลปินของคุณ",
  },
  "match.sub": {
    en: "Choose what you like. Artists are ranked by how many of your tags they match — a simple, transparent rule, not AI.",
    th: "เลือกสิ่งที่คุณชอบ ศิลปินจะเรียงตามจำนวนแท็กที่ตรงกัน — กฎที่เรียบง่ายและโปร่งใส ไม่ใช่ AI",
  },
  "match.type": {
    en: "Artwork type",
    th: "ประเภทงาน",
  },
  "match.any": {
    en: "Any",
    th: "ทั้งหมด",
  },
  "match.traditional": {
    en: "Hand-drawn Art",
    th: "งานวาดมือ",
  },
  "match.digital": {
    en: "Digital Art",
    th: "งานดิจิทัล",
  },
  "match.styles": {
    en: "Preferred styles",
    th: "สไตล์ที่ชอบ",
  },
  "match.tags": {
    en: "Subject tags",
    th: "แท็กหัวข้อ",
  },
  "match.budget": {
    en: "Budget (THB)",
    th: "งบประมาณ (บาท)",
  },
  "match.min": {
    en: "Min",
    th: "ต่ำสุด",
  },
  "match.max": {
    en: "Max",
    th: "สูงสุด",
  },
  "match.clear": {
    en: "Clear",
    th: "ล้าง",
  },
  "match.results": {
    en: "matching artists",
    th: "ศิลปินที่ตรงกัน",
  },
  "match.none": {
    en: "No artists match yet",
    th: "ยังไม่มีศิลปินที่ตรงกัน",
  },
  "match.noneHint": {
    en: "Try fewer tags, another art type, or a higher maximum budget.",
    th: "ลองเลือกแท็กน้อยลง เปลี่ยนประเภท หรือเพิ่มงบสูงสุด",
  },
  "match.noArtists": {
    en: "No artists are open for commissions yet.",
    th: "ยังไม่มีศิลปินที่เปิดรับงาน",
  },
  "match.from": {
    en: "from",
    th: "เริ่มต้น",
  },
  "match.priceUnknown": {
    en: "Price on request",
    th: "สอบถามราคา",
  },
  "match.viewProfile": {
    en: "View profile",
    th: "ดูโปรไฟล์",
  },
  "match.select": {
    en: "Select this artist",
    th: "เลือกศิลปินนี้",
  },
  "match.knowArtist": {
    en: "Already know who you want?",
    th: "รู้แล้วว่าต้องการศิลปินคนไหน?",
  },
  "match.tagsWord": {
    en: "tags",
    th: "แท็ก",
  },

  "artists.title": {
    en: "Artist Search",
    th: "ค้นหาศิลปิน",
  },
  "artists.sub": {
    en: "Search directly by artist name or city.",
    th: "ค้นหาโดยตรงด้วยชื่อศิลปินหรือเมือง",
  },
  "artists.placeholder": {
    en: "Artist name or city",
    th: "ชื่อศิลปินหรือเมือง",
  },
  "artists.none": {
    en: "No artists found.",
    th: "ไม่พบศิลปิน",
  },
  "artists.open": {
    en: "Open for commissions",
    th: "เปิดรับงาน",
  },
  "artists.closed": {
    en: "Not taking commissions",
    th: "ไม่รับงานตอนนี้",
  },
  "artists.works": {
    en: "listed works",
    th: "ผลงาน",
  },

  "footer.note": {
    en: "Online Art Marketplace — university pitch prototype. Rule-based tag matching only; no AI.",
    th: "Online Art Marketplace — ต้นแบบสำหรับนำเสนอในมหาวิทยาลัย ใช้การจับคู่ด้วยแท็กเท่านั้น ไม่ใช้ AI",
  },
  "footer.discover": {
    en: "Discover",
    th: "สำรวจ",
  },
  "footer.platform": {
    en: "Platform",
    th: "แพลตฟอร์ม",
  },

  "ph.label": {
    en: "Demo Placeholder",
    th: "ตัวอย่างสาธิต",
  },
  "ph.text": {
    en: "Reserved for an authorized artist upload.",
    th: "พื้นที่สำหรับผลงานที่ศิลปินอนุญาตให้อัปโหลด",
  },
  "ph.title": {
    en: "Artwork coming soon",
    th: "ผลงานเร็ว ๆ นี้",
  },

  "home.eyebrow": {
    en: "Discover Art · Hand-drawn & Digital",
    th: "ค้นพบงานศิลปะ · งานวาดมือและงานดิจิทัล",
  },
  "home.featured": {
    en: "Featured Artworks",
    th: "ผลงานแนะนำ",
  },
  "home.viewAll": {
    en: "View all",
    th: "ดูทั้งหมด",
  },
  "home.styleTitle": {
    en: "Discover Your Style",
    th: "ค้นพบสไตล์ของคุณ",
  },
  "home.styleSub": {
    en: "Start from a style or medium — we'll show artists who work that way.",
    th: "เริ่มจากสไตล์หรือประเภทงาน แล้วเราจะแสดงศิลปินที่ทำงานแบบนั้น",
  },
  "home.findEyebrow": {
    en: "Rule-based matching",
    th: "การจับคู่ตามกฎ",
  },
  "home.findTitle": {
    en: "Tell us what you love. We'll show who makes it.",
    th: "บอกเราว่าคุณชอบอะไร แล้วเราจะแสดงศิลปินที่สร้างมัน",
  },
  "home.findText": {
    en: "Pick an art type, styles, tags and a budget. Artists are ranked by how many of your tags they match, then alphabetically — every result explains why it appears.",
    th: "เลือกประเภทงาน สไตล์ แท็ก และงบประมาณ ศิลปินจะเรียงตามจำนวนแท็กที่ตรงกัน แล้วตามตัวอักษร ทุกผลลัพธ์อธิบายเหตุผลที่แสดง",
  },
  "home.findRule1": {
    en: "Count matching tags",
    th: "นับแท็กที่ตรงกัน",
  },
  "home.findRule2": {
    en: "Keep chosen art type",
    th: "คัดตามประเภทงาน",
  },
  "home.findRule3": {
    en: "Stay within budget",
    th: "อยู่ในงบประมาณ",
  },
  "home.artistsTitle": {
    en: "Featured Artists",
    th: "ศิลปินแนะนำ",
  },
  "home.artistsEmpty": {
    en: "Artist portfolios will appear here as artists join.",
    th: "โปรไฟล์ศิลปินจะแสดงที่นี่เมื่อศิลปินเข้าร่วม",
  },
  "home.joinEyebrow": {
    en: "For emerging Thai artists",
    th: "สำหรับศิลปินไทยรุ่นใหม่",
  },
  "home.joinTitle": {
    en: "Your work deserves to be found.",
    th: "ผลงานของคุณควรได้รับการค้นพบ",
  },
  "home.joinText": {
    en: "Create a portfolio, tag your work with our shared style vocabulary, and receive commission requests from people already looking for what you make.",
    th: "สร้างพอร์ตโฟลิโอ ติดแท็กผลงานด้วยคำศัพท์สไตล์กลาง และรับคำขอจ้างงานจากผู้ที่กำลังมองหาสิ่งที่คุณสร้าง",
  },

  "artist.request": {
    en: "Request Commission",
    th: "ขอจ้างงาน",
  },
  "artist.portfolio": {
    en: "Portfolio",
    th: "พอร์ตโฟลิโอ",
  },
  "artist.specialties": {
    en: "Specialties",
    th: "ความเชี่ยวชาญ",
  },
  "artist.starting": {
    en: "Starting commission",
    th: "ราคาจ้างเริ่มต้น",
  },
  "artist.about": {
    en: "About the artist",
    th: "เกี่ยวกับศิลปิน",
  },
  "artist.noWork": {
    en: "This artist has not published any artwork yet.",
    th: "ศิลปินยังไม่ได้เผยแพร่ผลงาน",
  },
} as const;

export type TKey = keyof typeof dict;

const Ctx = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
}>({
  lang: "th",
  setLang: () => {},
});

export function LanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  // Read the saved language on first render to avoid briefly showing Thai
  // before switching to the user's preferred language.
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "th";
    try {
      const saved = window.localStorage.getItem("lang");
      return saved === "th" || saved === "en" ? saved : "th";
    } catch {
      return "th";
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem("lang", l);
    } catch {
      // Language switching still works when storage is unavailable.
    }
  };

  return (
    <Ctx.Provider value={{ lang, setLang }}>
      {children}
    </Ctx.Provider>
  );
}

export function useI18n() {
  const { lang, setLang } = useContext(Ctx);

  const t = (k: TKey) => dict[k][lang];

  /** Inline bilingual string: tx("English", "ไทย"). */
  const tx = (en: string, th: string) =>
    lang === "th" ? th : en;
  
  /**
   * Localized predefined tag label.
   * Normalize display labels only.
   * Database values and tag IDs remain unchanged.
   */
  
  const tagName = (tag: {
    name: string;
    nameTh?: string | null | undefined;
  }) => {
    const english = tag.name.trim().toLowerCase();
    const thai = tag.nameTh?.trim().toLowerCase() ?? "";

    if (
      english === "traditional" ||
      english === "hand-drawn art" ||
      thai === "แบบดั้งเดิม" ||
      thai === "งานวาดมือ"
    ) {
      return lang === "th" ? "งานวาดมือ" : "Hand-drawn Art";
    }

    if (
      english === "digital" ||
      english === "digital art" ||
      thai === "ดิจิทัล" ||
      thai === "งานดิจิทัล"
    ) {
      return lang === "th" ? "งานดิจิทัล" : "Digital Art";
    }

    if (
      english === "realism" ||
      thai === "สมจริง" ||
      thai === "สไตล์สมจริง"
    ) {
      return lang === "th" ? "สไตล์สมจริง" : "Realism";
    }

    if (
      english === "portrait" ||
      english === "portraits" ||
      thai === "ภาพเหมือนบุคคล" ||
      thai === "ภาพพอร์ตเทรต"
    ) {
      return lang === "th" ? "ภาพพอร์ตเทรต" : "Portrait";
    }

    return lang === "th" && tag.nameTh
      ? tag.nameTh
      : tag.name;
  };


  const locale = lang === "th" ? "th-TH" : "en-US";
  const dateLocale = lang === "th" ? "th-TH" : "en-GB";

  /**
   * "20 พ.ย. 2569" / "20 Nov 2026".
   * Date-only strings are displayed without timezone shift.
   */
  const fmtDate = (v: string | null | undefined) => {
    if (!v) return "";

    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(v);

    const d = new Date(
      dateOnly ? `${v}T00:00:00Z` : v,
    );
    if (Number.isNaN(d.getTime())) return "";

    return d.toLocaleDateString(dateLocale, {
      day: "numeric",
      month: "short",
      year: "numeric",
      ...(dateOnly ? { timeZone: "UTC" } : {}),
    });
  };

  const fmtDateTime = (v: string) => {
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return "";
    return `${fmtDate(v)} ${d.toLocaleTimeString(dateLocale, {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  };

  return {
    lang,
    setLang,
    t,
    tx,
    tagName,
    locale,
    fmtDate,
    fmtDateTime,
  };
}
