import { supabase } from "@/integrations/supabase/client";

export interface Tag {
  id: string;
  name: string;
  slug: string;
  category: "style" | "type" | "medium";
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
}

export interface ArtistProfile {
  userId: string;
  displayName: string;
  bio: string;
  city: string | null;
  commissionOpen: boolean;
  commissionMin: number | null;
}

export type RequestStatus = "pending" | "accepted" | "declined" | "cancelled";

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
}

export const formatTHB = (n: number) =>
  `฿${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

const ARTWORK_SELECT =
  "id,title,description,price,image_path,status,created_at,artist_id,profiles!artworks_artist_id_fkey(display_name),artwork_tags(tags(id,name,slug,category))";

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
    tags: (row.artwork_tags ?? []).map((at: any) => at.tags).filter(Boolean),
  };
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
    tags: (row.commission_request_tags ?? []).map((ct: any) => ct.tags).filter(Boolean),
    artType: row.art_type ?? null,
    deliveryMethod: row.delivery_method ?? null,
    referenceImagePath: row.reference_image_path ?? null,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function fetchTags(): Promise<Tag[]> {
  const { data, error } = await supabase
    .from("tags")
    .select("id,name,slug,category")
    .order("category")
    .order("name");
  if (error) throw error;
  return (data ?? []) as Tag[];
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

export async function fetchArtistProfile(userId: string): Promise<ArtistProfile | null> {
  const { data, error } = await supabase
    .from("artist_profiles")
    .select("user_id,bio,city,commission_open,commission_min,profiles!artist_profiles_user_id_fkey(display_name)")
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
  };
}

const REQUEST_SELECT =
  "id,customer_id,artist_id,description,budget,deadline,status,created_at,art_type,delivery_method,reference_image_path,customer:profiles!commission_requests_customer_id_fkey(display_name),artist:profiles!commission_requests_artist_id_fkey(display_name),commission_request_tags(tags(id,name,slug,category))";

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
      .select("user_id,bio,city,commission_open,commission_min,profiles!artist_profiles_user_id_fkey(display_name)"),
    fetchPublishedArtworks(),
  ]);
  if (e1) throw e1;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (profs ?? []).map((row: any) => {
    const mine = artworks.filter((a) => a.artistId === row.user_id);
    const tagMap = new Map<string, Tag>();
    mine.forEach((a) => a.tags.forEach((t) => tagMap.set(t.id, t)));
    const tags = [...tagMap.values()];
    const artTypes = (["traditional", "digital"] as const).filter((k) => tags.some((t) => t.slug === k));
    const commissionMin = row.commission_min === null ? null : Number(row.commission_min);
    const minArtwork = mine.length ? Math.min(...mine.map((a) => a.price)) : null;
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
      coverPath: mine[0]?.imagePath ?? null,
    };
  });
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
