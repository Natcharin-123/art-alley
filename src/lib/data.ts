import art1 from "@/assets/art-1.jpg";
import art2 from "@/assets/art-2.jpg";
import art3 from "@/assets/art-3.jpg";
import art4 from "@/assets/art-4.jpg";
import art5 from "@/assets/art-5.jpg";
import art6 from "@/assets/art-6.jpg";

// All artists and artworks below are FICTIONAL sample data for a university demo.

export const STYLE_TAGS = [
  "traditional-thai",
  "gold-leaf",
  "watercolor",
  "landscape",
  "abstract",
  "minimal",
  "illustration",
  "cute",
  "portrait",
  "realistic",
  "ceramic",
  "handmade",
] as const;
export type StyleTag = (typeof STYLE_TAGS)[number];

export const ARTWORK_TYPES = ["painting", "digital", "drawing", "craft"] as const;
export type ArtworkType = (typeof ARTWORK_TYPES)[number];

export interface Artist {
  id: string;
  name: string;
  city: string;
  bio: string;
  styleTags: StyleTag[];
  commissionMin: number; // THB
}

export interface Artwork {
  id: string;
  title: string;
  artistId: string;
  type: ArtworkType;
  tags: StyleTag[];
  price: number; // THB
  image: string;
  description: string;
}

export const ARTISTS: Artist[] = [
  {
    id: "somchai",
    name: "Somchai Kaewdee",
    city: "Bangkok",
    bio: "Fictional sample artist. Paints temple scenes in the Thai mural tradition using lacquer and gold leaf.",
    styleTags: ["traditional-thai", "gold-leaf", "landscape"],
    commissionMin: 8000,
  },
  {
    id: "nalin",
    name: "Nalin Phromma",
    city: "Chiang Mai",
    bio: "Fictional sample artist. Works between soft watercolor landscapes and calm, minimal abstract pieces.",
    styleTags: ["watercolor", "landscape", "abstract", "minimal"],
    commissionMin: 3000,
  },
  {
    id: "ploy",
    name: "Ploy Thanakit",
    city: "Khon Kaen",
    bio: "Fictional sample artist. Digital illustrator drawing cheerful characters and Thai street life.",
    styleTags: ["illustration", "cute"],
    commissionMin: 1500,
  },
  {
    id: "anan",
    name: "Anan Wongsa",
    city: "Phuket",
    bio: "Fictional sample artist. Draws realistic charcoal portraits from life and from photographs.",
    styleTags: ["portrait", "realistic"],
    commissionMin: 2500,
  },
  {
    id: "mali",
    name: "Mali Srisuk",
    city: "Lampang",
    bio: "Fictional sample artist. Throws celadon ceramics by hand, carved with Thai floral motifs.",
    styleTags: ["ceramic", "handmade", "traditional-thai"],
    commissionMin: 4000,
  },
];

export const ARTWORKS: Artwork[] = [
  { id: "golden-dusk", title: "Golden Temple at Dusk", artistId: "somchai", type: "painting", tags: ["traditional-thai", "gold-leaf", "landscape"], price: 18500, image: art1, description: "Lacquer and gold leaf on wood panel, 60 × 75 cm." },
  { id: "misty-fields", title: "Misty Rice Fields", artistId: "nalin", type: "painting", tags: ["watercolor", "landscape"], price: 4200, image: art2, description: "Watercolor on cotton paper, 30 × 40 cm." },
  { id: "terracotta-forms", title: "Terracotta Forms", artistId: "nalin", type: "painting", tags: ["abstract", "minimal"], price: 6800, image: art3, description: "Acrylic on canvas, 50 × 60 cm." },
  { id: "market-cat", title: "Market Cat", artistId: "ploy", type: "digital", tags: ["illustration", "cute"], price: 1200, image: art4, description: "Signed digital print, A3 archival paper." },
  { id: "grandmother", title: "Grandmother's Smile", artistId: "anan", type: "drawing", tags: ["portrait", "realistic"], price: 3500, image: art5, description: "Charcoal on toned paper, 40 × 50 cm." },
  { id: "celadon-vase", title: "Lotus Celadon Vase", artistId: "mali", type: "craft", tags: ["ceramic", "handmade", "traditional-thai"], price: 5400, image: art6, description: "Hand-thrown stoneware, celadon glaze, 32 cm tall." },
];

export const getArtist = (id: string) => ARTISTS.find((a) => a.id === id);
export const getArtwork = (id: string) => ARTWORKS.find((a) => a.id === id);
export const artworksBy = (artistId: string) => ARTWORKS.filter((a) => a.artistId === artistId);
export const formatTHB = (n: number) => `฿${n.toLocaleString("en-US")}`;
export const tagLabel = (t: string) => t.replace(/-/g, " ");
