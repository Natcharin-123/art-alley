import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { ARTISTS, STYLE_TAGS, formatTHB, getArtist, tagLabel } from "@/lib/data";

export const Route = createFileRoute("/commission")({
  validateSearch: (s: Record<string, unknown>): { artist?: string | undefined } => ({ artist: typeof s["artist"] === "string" ? s["artist"] : undefined }),
  head: () => ({
    meta: [
      { title: "Commission Request — Online Art Marketplace (Demo)" },
      { name: "description", content: "Send a commission request to a Thai artist (demo, stored locally)." },
      { property: "og:title", content: "Commission Request" },
      { property: "og:description", content: "Describe the artwork you want and your budget." },
    ],
  }),
  component: CommissionPage,
});

const schema = z.object({
  artistId: z.string().refine((v) => !!getArtist(v), "Please choose an artist"),
  style: z.string().refine((v) => (STYLE_TAGS as readonly string[]).includes(v), "Please choose a style"),
  description: z.string().trim().min(20, "Please describe your idea (at least 20 characters)").max(1000, "Max 1000 characters"),
  budget: z.coerce.number({ message: "Enter a budget" }).positive("Budget must be greater than 0").max(10_000_000),
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Enter a valid email").max(255),
});
type Form = Record<keyof z.infer<typeof schema>, string>;

function CommissionPage() {
  const artist = Route.useSearch().artist ?? "";
  const [form, setForm] = useState<Form>({
    artistId: getArtist(artist) ? artist : "", style: getArtist(artist)?.styleTags[0] ?? "", description: "", budget: "", name: "", email: "",
  });
  const [errors, setErrors] = useState<Partial<Form>>({});
  const [done, setDone] = useState<z.infer<typeof schema> | null>(null);
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) {
      const errs: Partial<Form> = {};
      r.error.issues.forEach((i) => { const k = i.path[0] as keyof Form; errs[k] ??= i.message; });
      setErrors(errs);
      return;
    }
    setErrors({});
    const saved = JSON.parse(localStorage.getItem("demo-commissions") ?? "[]");
    localStorage.setItem("demo-commissions", JSON.stringify([...saved, { ...r.data, createdAt: new Date().toISOString() }]));
    setDone(r.data);
  };

  if (done) {
    const a = getArtist(done.artistId)!;
    const below = done.budget < a.commissionMin;
    return (
      <main className="mx-auto max-w-xl px-5 py-16 text-center">
        <h1 className="font-display text-4xl">Request saved</h1>
        <p className="mt-4 text-muted-foreground">Your request to <strong className="text-foreground">{a.name}</strong> for a <strong className="text-foreground">{tagLabel(done.style)}</strong> piece with a budget of {formatTHB(done.budget)} was saved in this browser only.</p>
        <p className="mt-3 text-sm rounded-md bg-secondary p-3">Demo notice: this request has <strong>not</strong> been sent to the artist. A real version would need a database and messaging.</p>
        {below && <p className="mt-3 text-sm text-destructive">Note: your budget is below this artist's usual minimum of {formatTHB(a.commissionMin)}.</p>}
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/artists/$id" params={{ id: a.id }} className="btn-ghost">Back to artist</Link>
          <button onClick={() => { setDone(null); setForm({ ...form, description: "", budget: "" }); }} className="btn-primary">New request</button>
        </div>
      </main>
    );
  }

  const err = (k: keyof Form) => errors[k] && <p className="mt-1 text-xs text-destructive">{errors[k]}</p>;
  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <h1 className="font-display text-4xl">Commission Request</h1>
      <p className="mt-2 text-muted-foreground">Describe what you'd like made. Not sure who to ask? <Link to="/match" className="underline">Find a matching artist</Link>.</p>
      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <div>
          <label className="label" htmlFor="artist">Artist *</label>
          <select id="artist" className="field" value={form.artistId} onChange={set("artistId")}>
            <option value="">Choose an artist</option>
            {ARTISTS.map((a) => <option key={a.id} value={a.id}>{a.name} (from {formatTHB(a.commissionMin)})</option>)}
          </select>{err("artistId")}
        </div>
        <div>
          <label className="label" htmlFor="style">Desired style *</label>
          <select id="style" className="field" value={form.style} onChange={set("style")}>
            <option value="">Choose a style</option>
            {STYLE_TAGS.map((t) => <option key={t} value={t}>{tagLabel(t)}</option>)}
          </select>{err("style")}
        </div>
        <div>
          <label className="label" htmlFor="desc">Description *</label>
          <textarea id="desc" rows={5} className="field" maxLength={1000} value={form.description} onChange={set("description")} placeholder="Subject, size, colors, deadline…" />{err("description")}
        </div>
        <div>
          <label className="label" htmlFor="budget">Budget (THB) *</label>
          <input id="budget" type="number" min={1} className="field" value={form.budget} onChange={set("budget")} />{err("budget")}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="name">Your name *</label><input id="name" className="field" maxLength={100} value={form.name} onChange={set("name")} />{err("name")}</div>
          <div><label className="label" htmlFor="email">Email *</label><input id="email" type="email" className="field" maxLength={255} value={form.email} onChange={set("email")} />{err("email")}</div>
        </div>
        <button type="submit" className="btn-primary w-full">Submit request</button>
        <p className="text-xs text-muted-foreground text-center">Demo only: requests are stored in your browser and not delivered to artists.</p>
      </form>
    </main>
  );
}
