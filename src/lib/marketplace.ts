import { supabase } from "@/integrations/supabase/client";

export interface Tag {
  id: string;
  name: string;
  slug: string;
  category: "style" | "type" | "medium";
  nameTh?: string | null;
}

export type Purpose = "for_sale" | "portfolio";
export type Availability = "available" | "reserved" | "unavailable";

export interface PurchaseInquiry {
  id: string;
  artworkId: string;
  artworkTitle: string;
  customerId: string;
  customerName: string;
  artistId: string;
  artistName: string;
  message: string;
  contact: string;
  status: "new" | "replied" | "closed";
  createdAt: string;
}

export type ArtworkStatus = "draft" | "published" | "unpublished";

export interface Artwork {
  id: string;
  title: string;
  description: string;
  price: number;
  imagePath: string;
  status: ArtworkStatus;
  createdAt: string;
  artistId: string;
  artistName: string;
  tags: Tag[];
  isDemo: boolean;
  availability: Availability;
  purpose: Purpose;
}

export interface ArtistProfile {
  userId: string;
  displayName: string;
  bio: string;
  city: string | null;
  commissionOpen: boolean;
  commissionMin: number | null;
  isDemo: boolean;
  artTypes: ("traditional" | "digital")[];
  tags: Tag[];
}

export type RequestStatus = "pending" | "accepted" | "declined" | "cancelled" | "delivered" | "completed";

export interface CommissionRequest {
  id: string;
  customerId: string;
  customerName: string;
  artistId: string;
  artistName: string;
  description: string;
  budget: number;
  deadline: string | null;
  status: RequestStatus;
  createdAt: string;
  tags: Tag[];
  artType: "traditional" | "digital" | null;
  deliveryMethod: DeliveryMethod | null;
  referenceImagePath: string | null;
  quotePrice: number | null;
  quoteDeadline: string | null;
  quoteStatus: "none" | "proposed" | "agreed";
  quoteAgreedAt: string | null;
  isTest: boolean;
}

export type DeliveryMethod = "digital_file" | "physical_shipping" | "pickup";

export interface MarketplaceArtist {
  id: string;
  name: string;
  bio: string;
  city: string | null;
  commissionOpen: boolean;
  commissionMin: number | null;
  startingPrice: number | null;
  artworkCount: number;
  tags: Tag[];
  tagIds: string[];
  artTypes: ("traditional" | "digital")[];
  coverPath: string | null;
  isDemo: boolean;
}

export const formatTHB = (n: number) =>
  `฿${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

const ARTWORK_SELECT =
  "id,title,description,price,image_path,status,created_at,artist_id,is_demo,availability,purpose,profiles!artworks_artist_id_fkey(display_name),artwork_tags(tags(id,name,name_th,slug,category))";

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapArtwork(row: any): Artwork {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: Number(row.price),
    imagePath: row.image_path,
    status: row.status,
    createdAt: row.created_at,
    artistId: row.artist_id,
    artistName: row.profiles?.display_name || "Unnamed artist",
    tags: (row.artwork_tags ?? []).map((at: any) => at.tags).filter(Boolean).map(mapTag),
    isDemo: !!row.is_demo,
    availability: row.availability ?? "available",
    purpose: row.purpose ?? "for_sale",
  };
}

export function mapTag(t: any): Tag {
  return { id: t.id, name: t.name, slug: t.slug, category: t.category, nameTh: t.name_th ?? t.nameTh ?? null };
}

function mapRequest(row: any): CommissionRequest {
  return {
    id: row.id,
    customerId: row.customer_id,
    customerName: row.customer?.display_name || "Customer",
    artistId: row.artist_id,
    artistName: row.artist?.display_name || "Artist",
    description: row.description,
    budget: Number(row.budget),
    deadline: row.deadline,
    status: row.status,
    createdAt: row.created_at,
    tags: (row.commission_request_tags ?? []).map((ct: any) => ct.tags).filter(Boolean).map(mapTag),
    artType: row.art_type ?? null,
    deliveryMethod: row.delivery_method ?? null,
    referenceImagePath: row.reference_image_path ?? null,
    quotePrice: row.quote_price == null ? null : Number(row.quote_price),
    quoteDeadline: row.quote_deadline ?? null,
    quoteStatus: row.quote_status ?? "none",
    quoteAgreedAt: row.quote_agreed_at ?? null,
    isTest: !!row.is_test,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function fetchTags(): Promise<Tag[]> {
  const { data, error } = await supabase
    .from("tags")
    .select("id,name,name_th,slug,category")
    .order("category")
    .order("name");
  if (error) throw error;
  return (data ?? []).map(mapTag);
}

export async function fetchPublishedArtworks(): Promise<Artwork[]> {
  const { data, error } = await supabase
    .from("artworks")
    .select(ARTWORK_SELECT)
    .eq("status", "published")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapArtwork);
}

export async function fetchArtwork(id: string): Promise<Artwork | null> {
  const { data, error } = await supabase
    .from("artworks")
    .select(ARTWORK_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? mapArtwork(data) : null;
}

export async function fetchMyArtworks(userId: string): Promise<Artwork[]> {
  const { data, error } = await supabase
    .from("artworks")
    .select(ARTWORK_SELECT)
    .eq("artist_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapArtwork);
}

const PROFILE_SELECT = "user_id,bio,city,commission_open,commission_min,art_types,artist_profile_tags(tags(id,name,name_th,slug,category)),profiles!artist_profiles_user_id_fkey(display_name,is_demo)";

export async function fetchArtistProfile(userId: string): Promise<ArtistProfile | null> {
  const { data, error } = await supabase
    .from("artist_profiles")
    .select(PROFILE_SELECT)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const row = data as any;
  return {
    userId: row.user_id,
    displayName: row.profiles?.display_name || "Unnamed artist",
    bio: row.bio,
    city: row.city,
    commissionOpen: row.commission_open,
    commissionMin: row.commission_min === null ? null : Number(row.commission_min),
    isDemo: !!row.profiles?.is_demo,
    artTypes: row.art_types ?? [],
    tags: (row.artist_profile_tags ?? []).map((x: any) => x.tags).filter(Boolean).map(mapTag),
  };
}

const REQUEST_SELECT =
  "id,customer_id,artist_id,description,budget,deadline,status,created_at,art_type,delivery_method,reference_image_path,quote_price,quote_deadline,quote_status,quote_agreed_at,is_test,customer:profiles!commission_requests_customer_id_fkey(display_name),artist:profiles!commission_requests_artist_id_fkey(display_name),commission_request_tags(tags(id,name,name_th,slug,category))";

export async function fetchIncomingRequests(artistId: string): Promise<CommissionRequest[]> {
  const { data, error } = await supabase
    .from("commission_requests")
    .select(REQUEST_SELECT)
    .eq("artist_id", artistId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapRequest);
}

export async function fetchMyRequests(customerId: string): Promise<CommissionRequest[]> {
  const { data, error } = await supabase
    .from("commission_requests")
    .select(REQUEST_SELECT)
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapRequest);
}

/** Private bucket: create short-lived signed URLs for image display. */
export async function signedUrlMap(paths: string[]): Promise<Record<string, string>> {
  const unique = [...new Set(paths)].filter(Boolean);
  if (unique.length === 0) return {};
  const { data, error } = await supabase.storage.from("artworks").createSignedUrls(unique, 3600);
  if (error) throw error;
  const map: Record<string, string> = {};
  for (const d of data ?? []) {
    if (d.path && d.signedUrl) map[d.path] = d.signedUrl;
  }
  return map;
}

/** All artists with a profile, aggregated from their published listings (tags, art types, prices). */
export async function fetchMarketplaceArtists(): Promise<MarketplaceArtist[]> {
  const [{ data: profs, error: e1 }, artworks] = await Promise.all([
    supabase
      .from("artist_profiles")
      .select(PROFILE_SELECT),
    fetchPublishedArtworks(),
  ]);
  if (e1) throw e1;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (profs ?? []).map((row: any) => {
    const mine = artworks.filter((a) => a.artistId === row.user_id);
    // Artist-defined settings win; profiles without settings fall back to their listings.
    const own: Tag[] = (row.artist_profile_tags ?? []).map((x: any) => x.tags).filter(Boolean).map(mapTag);
    const tagMap = new Map<string, Tag>();
    (own.length ? own : mine.flatMap((a) => a.tags)).forEach((t) => tagMap.set(t.id, t));
    const tags = [...tagMap.values()];
    const declared: ("traditional" | "digital")[] = row.art_types ?? [];
    const artTypes = declared.length ? declared : (["traditional", "digital"] as const).filter((k) => mine.some((a) => a.tags.some((t) => t.slug === k)));
    const commissionMin = row.commission_min === null ? null : Number(row.commission_min);
    const forSale = mine.filter((a) => a.purpose === "for_sale");
    const minArtwork = forSale.length ? Math.min(...forSale.map((a) => a.price)) : null;
    return {
      id: row.user_id,
      name: row.profiles?.display_name || "Unnamed artist",
      bio: row.bio,
      city: row.city,
      commissionOpen: row.commission_open,
      commissionMin,
      startingPrice: commissionMin ?? minArtwork,
      artworkCount: mine.length,
      tags,
      tagIds: tags.map((t) => t.id),
      artTypes: [...artTypes],
      coverPath: mine.find((a) => a.imagePath)?.imagePath ?? null,
      isDemo: !!row.profiles?.is_demo,
    };
  });
}

/**
 * Commission reference images are private: storage policies only let the
 * requesting customer and the receiving artist create a link, and the link
 * expires after 5 minutes.
 */
export async function referenceImageUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from("artworks").createSignedUrl(path, 300);
  if (error) return null;
  return data.signedUrl;
}

const INQUIRY_SELECT =
  "id,artwork_id,customer_id,artist_id,message,contact,status,created_at,artworks(title),customer:profiles!purchase_inquiries_customer_id_fkey(display_name),artist:profiles!purchase_inquiries_artist_id_fkey(display_name)";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapInquiry(r: any): PurchaseInquiry {
  return {
    id: r.id, artworkId: r.artwork_id, artworkTitle: r.artworks?.title ?? "", customerId: r.customer_id,
    customerName: r.customer?.display_name || "Customer", artistId: r.artist_id, artistName: r.artist?.display_name || "Artist",
    message: r.message, contact: r.contact, status: r.status, createdAt: r.created_at,
  };
}

export async function fetchInquiries(column: "artist_id" | "customer_id", userId: string): Promise<PurchaseInquiry[]> {
  const { data, error } = await supabase.from("purchase_inquiries").select(INQUIRY_SELECT).eq(column, userId).order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapInquiry);
}

export async function fetchRequestMessages(requestId: string) {
  const { data, error } = await supabase
    .from("request_messages")
    .select("id,body,created_at,sender_id,profiles!request_messages_sender_id_fkey(display_name)")
    .eq("request_id", requestId)
    .order("created_at");
  if (error) throw error;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((m: any) => ({
    id: m.id as string,
    body: m.body as string,
    createdAt: m.created_at as string,
    senderId: m.sender_id as string,
    senderName: (m.profiles?.display_name as string) || "User",
  }));
}
