import { Heart } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

type Kind = "artwork" | "artist";

/** Set of ids the signed-in user has saved, shared by every heart on the page. */
export function useFavoriteIds(kind: Kind) {
  const { user } = useSession();
  const uid = user?.id ?? "";
  return useQuery({
    queryKey: ["fav-ids", kind, uid],
    enabled: !!uid,
    queryFn: async () => {
      if (kind === "artwork") {
        const { data, error } = await supabase.from("favorites").select("artwork_id").eq("user_id", uid);
        if (error) throw error;
        return new Set((data ?? []).map((r) => r.artwork_id));
      }
      const { data, error } = await supabase.from("favorite_artists").select("artist_id").eq("user_id", uid);
      if (error) throw error;
      return new Set((data ?? []).map((r) => r.artist_id));
    },
  });
}

export function HeartButton({ kind, id, className = "", withLabel = false }: { kind: Kind; id: string; className?: string; withLabel?: boolean }) {
  const { user } = useSession();
  const { tx } = useI18n();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const idsQ = useFavoriteIds(kind);
  const saved = !!idsQ.data?.has(id);
  if (kind === "artist" && user?.id === id) return null;

  const toggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate({ to: "/auth", search: { redirect: window.location.pathname } });
      return;
    }
    const { error } = saved
      ? kind === "artwork"
        ? await supabase.from("favorites").delete().eq("user_id", user.id).eq("artwork_id", id)
        : await supabase.from("favorite_artists").delete().eq("user_id", user.id).eq("artist_id", id)
      : kind === "artwork"
        ? await supabase.from("favorites").upsert({ user_id: user.id, artwork_id: id }, { ignoreDuplicates: true })
        : await supabase.from("favorite_artists").upsert({ user_id: user.id, artist_id: id }, { ignoreDuplicates: true });
    if (error) { toast.error(tx("Could not update favorites", "อัปเดตรายการโปรดไม่สำเร็จ")); return; }
    qc.invalidateQueries({ queryKey: ["fav-ids", kind, user.id] });
    qc.invalidateQueries({ queryKey: ["favorites", user.id] });
    qc.invalidateQueries({ queryKey: ["favorite-artists", user.id] });
  };

  const label = saved ? tx("Remove from favorites", "ลบออกจากรายการโปรด") : tx("Save to favorites", "บันทึกเป็นรายการโปรด");
  return (
    <button type="button" onClick={toggle} aria-pressed={saved} aria-label={label} title={label}
      className={`inline-flex items-center gap-2 rounded-full border border-border bg-card/90 text-foreground backdrop-blur transition-colors hover:border-primary ${withLabel ? "px-4 py-2 text-sm" : "h-9 w-9 justify-center"} ${className}`}>
      <Heart className={`h-4 w-4 ${saved ? "fill-primary text-primary" : ""}`} aria-hidden />
      {withLabel && <span>{saved ? tx("Saved", "บันทึกแล้ว") : tx("Save artist", "บันทึกศิลปิน")}</span>}
    </button>
  );
}
