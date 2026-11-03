import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { formatTHB, getArtist, getArtwork } from "@/lib/data";
import { Tag } from "@/components/site";

export const Route = createFileRoute("/artworks/$id")({
  loader: ({ params }) => {
    const art = getArtwork(params.id);
    if (!art) throw notFound();
    return { art };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.art.title} — Online Art Marketplace` : "Artwork not found" },
      { name: "description", content: loaderData?.art.description ?? "Artwork detail" },
      { property: "og:title", content: loaderData?.art.title ?? "Artwork" },
      { property: "og:description", content: loaderData?.art.description ?? "Artwork detail" },
    ],
  }),
  notFoundComponent: () => <div className="p-16 text-center">Artwork not found. <Link to="/" className="underline">Back to gallery</Link></div>,
  component: ArtworkPage,
});

function ArtworkPage() {
  const { art } = Route.useLoaderData();
  const artist = getArtist(art.artistId)!;
  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-5 py-10 md:grid-cols-2">
      <img src={art.image} alt={art.title} width={768} height={960} className="w-full rounded-lg object-cover" />
      <div className="md:pt-6">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Gallery</Link>
        <h1 className="mt-4 font-display text-4xl">{art.title}</h1>
        <p className="mt-2 text-muted-foreground">by <Link to="/artists/$id" params={{ id: artist.id }} className="underline underline-offset-4 text-foreground">{artist.name}</Link> · {artist.city}</p>
        <p className="mt-6 text-2xl">{formatTHB(art.price)}</p>
        <p className="mt-4">{art.description}</p>
        <p className="mt-2 text-sm text-muted-foreground capitalize">Type: {art.type}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">{art.tags.map((t) => <Tag key={t} t={t} />)}</div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/commission" search={{ artist: artist.id }} className="btn-primary">Request a commission</Link>
          <Link to="/artists/$id" params={{ id: artist.id }} className="btn-ghost">View artist</Link>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Purchasing is not available in this demo.</p>
      </div>
    </main>
  );
}
