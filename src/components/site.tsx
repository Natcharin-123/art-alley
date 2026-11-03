import { Link } from "@tanstack/react-router";
import { type Artwork, formatTHB, getArtist, tagLabel } from "@/lib/data";

export function SiteHeader() {
  const nav = "text-sm text-muted-foreground hover:text-foreground transition-colors";
  return (
    <header className="border-b border-border bg-background/90 backdrop-blur sticky top-0 z-10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
        <Link to="/" className="font-display text-xl">Online Art Marketplace</Link>
        <nav className="flex gap-5">
          <Link to="/" className={nav} activeProps={{ className: "text-foreground" }} activeOptions={{ exact: true }}>Discover</Link>
          <Link to="/match" className={nav} activeProps={{ className: "text-foreground" }}>Find an artist</Link>
          <Link to="/commission" className={nav} activeProps={{ className: "text-foreground" }}>Commission</Link>
        </nav>
      </div>
      <div className="bg-secondary text-secondary-foreground text-center text-xs py-1.5 px-4">
        University demo · all artists and artworks are fictional sample data · no real purchases
      </div>
    </header>
  );
}

export function Tag({ t, active }: { t: string; active?: boolean }) {
  return <span className={active ? "tag tag-active" : "tag"}>{tagLabel(t)}</span>;
}

export function ArtworkCard({ a }: { a: Artwork }) {
  const artist = getArtist(a.artistId);
  return (
    <Link to="/artworks/$id" params={{ id: a.id }} className="group block">
      <div className="overflow-hidden rounded-lg bg-muted">
        <img src={a.image} alt={a.title} loading="lazy" width={768} height={960}
          className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg leading-tight">{a.title}</h3>
          <p className="text-sm text-muted-foreground">{artist?.name}</p>
        </div>
        <p className="text-sm font-medium whitespace-nowrap">{formatTHB(a.price)}</p>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">{a.tags.map((t) => <Tag key={t} t={t} />)}</div>
    </Link>
  );
}
