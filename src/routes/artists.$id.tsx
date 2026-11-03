import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { artworksBy, formatTHB, getArtist } from "@/lib/data";
import { ArtworkCard, Tag } from "@/components/site";

export const Route = createFileRoute("/artists/$id")({
  loader: ({ params }) => {
    const artist = getArtist(params.id);
    if (!artist) throw notFound();
    return { artist };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.artist.name} — Artist profile` : "Artist not found" },
      { name: "description", content: loaderData?.artist.bio ?? "Artist profile" },
      { property: "og:title", content: loaderData?.artist.name ?? "Artist" },
      { property: "og:description", content: loaderData?.artist.bio ?? "Artist profile" },
    ],
  }),
  notFoundComponent: () => <div className="p-16 text-center">Artist not found. <Link to="/" className="underline">Back to gallery</Link></div>,
  component: ArtistPage,
});

function ArtistPage() {
  const { artist } = Route.useLoaderData();
  const works = artworksBy(artist.id);
  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <section className="flex flex-col gap-6 border-b border-border pb-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm text-muted-foreground">{artist.city} · fictional sample artist</p>
          <h1 className="mt-2 font-display text-4xl md:text-5xl">{artist.name}</h1>
          <p className="mt-4">{artist.bio}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">{artist.styleTags.map((t) => <Tag key={t} t={t} />)}</div>
          <p className="mt-4 text-sm text-muted-foreground">Commissions from {formatTHB(artist.commissionMin)}</p>
        </div>
        <Link to="/commission" search={{ artist: artist.id }} className="btn-primary self-start md:self-auto">Commission Request</Link>
      </section>
      <h2 className="mt-10 mb-6 font-display text-2xl">Portfolio</h2>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {works.map((a) => <ArtworkCard key={a.id} a={a} />)}
      </div>
    </main>
  );
}
