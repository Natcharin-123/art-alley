-- Profiles: one per auth user, auto-created on signup
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now()
);
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Profiles are viewable by everyone" on public.profiles for select to anon, authenticated using (true);
create policy "Users insert own profile" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "Users update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', ''));
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Artist profiles (optional extension of a profile)
create table public.artist_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  bio text not null default '',
  city text,
  commission_open boolean not null default false,
  commission_min numeric(10,2) check (commission_min is null or commission_min >= 0),
  created_at timestamptz not null default now()
);
grant select on public.artist_profiles to anon, authenticated;
grant insert, update, delete on public.artist_profiles to authenticated;
grant all on public.artist_profiles to service_role;
alter table public.artist_profiles enable row level security;
create policy "Artist profiles are viewable by everyone" on public.artist_profiles for select to anon, authenticated using (true);
create policy "Artists insert own profile" on public.artist_profiles for insert to authenticated with check (user_id = auth.uid());
create policy "Artists update own profile" on public.artist_profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Artists delete own profile" on public.artist_profiles for delete to authenticated using (user_id = auth.uid());

-- Centrally maintained predefined tags
create table public.tags (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('style', 'type', 'medium')),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);
grant select on public.tags to anon, authenticated;
grant all on public.tags to service_role;
alter table public.tags enable row level security;
create policy "Tags are viewable by everyone" on public.tags for select to anon, authenticated using (true);

insert into public.tags (category, name, slug) values
  ('style', 'Anime', 'anime'),
  ('style', 'Realistic', 'realistic'),
  ('style', 'Cartoon', 'cartoon'),
  ('style', 'Minimalist', 'minimalist'),
  ('style', 'Watercolor', 'watercolor'),
  ('style', 'Pixel Art', 'pixel-art'),
  ('type', 'Portrait', 'portrait'),
  ('type', 'Character Design', 'character-design'),
  ('type', 'Illustration', 'illustration'),
  ('type', 'Landscape', 'landscape'),
  ('type', 'Fan Art', 'fan-art'),
  ('type', 'Original Character', 'original-character'),
  ('medium', 'Digital', 'digital'),
  ('medium', 'Traditional', 'traditional');

-- Artworks
create table public.artworks (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 2000),
  image_path text not null,
  price numeric(10,2) not null check (price >= 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'unpublished')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.artworks to anon, authenticated;
grant insert, update, delete on public.artworks to authenticated;
grant all on public.artworks to service_role;
alter table public.artworks enable row level security;
create policy "Published artworks are viewable by everyone" on public.artworks for select to anon, authenticated using (status = 'published');
create policy "Artists view own artworks" on public.artworks for select to authenticated using (artist_id = auth.uid());
create policy "Artists insert own artworks" on public.artworks for insert to authenticated with check (artist_id = auth.uid());
create policy "Artists update own artworks" on public.artworks for update to authenticated using (artist_id = auth.uid()) with check (artist_id = auth.uid());
create policy "Artists delete own artworks" on public.artworks for delete to authenticated using (artist_id = auth.uid());

-- Artwork <-> tag links
create table public.artwork_tags (
  artwork_id uuid not null references public.artworks(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (artwork_id, tag_id)
);
grant select on public.artwork_tags to anon, authenticated;
grant insert, delete on public.artwork_tags to authenticated;
grant all on public.artwork_tags to service_role;
alter table public.artwork_tags enable row level security;
create policy "Artwork tags viewable by everyone" on public.artwork_tags for select to anon, authenticated using (true);
create policy "Artists tag own artworks" on public.artwork_tags for insert to authenticated
  with check (exists (select 1 from public.artworks a where a.id = artwork_id and a.artist_id = auth.uid()));
create policy "Artists untag own artworks" on public.artwork_tags for delete to authenticated
  using (exists (select 1 from public.artworks a where a.id = artwork_id and a.artist_id = auth.uid()));

-- Favorites
create table public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  artwork_id uuid not null references public.artworks(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, artwork_id)
);
grant select, insert, delete on public.favorites to authenticated;
grant all on public.favorites to service_role;
alter table public.favorites enable row level security;
create policy "Users view own favorites" on public.favorites for select to authenticated using (user_id = auth.uid());
create policy "Users add own favorites" on public.favorites for insert to authenticated with check (user_id = auth.uid());
create policy "Users remove own favorites" on public.favorites for delete to authenticated using (user_id = auth.uid());

-- Commission requests
create table public.commission_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  artist_id uuid not null references public.profiles(id) on delete cascade,
  description text not null check (char_length(description) between 20 and 2000),
  budget numeric(10,2) not null check (budget > 0),
  deadline date,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.commission_requests to authenticated;
grant all on public.commission_requests to service_role;
alter table public.commission_requests enable row level security;
create policy "Parties view own requests" on public.commission_requests for select to authenticated
  using (customer_id = auth.uid() or artist_id = auth.uid());
create policy "Customers create requests" on public.commission_requests for insert to authenticated
  with check (customer_id = auth.uid() and artist_id <> auth.uid());
create policy "Artist responds to request" on public.commission_requests for update to authenticated
  using (artist_id = auth.uid() and status = 'pending')
  with check (artist_id = auth.uid() and status in ('accepted', 'declined'));
create policy "Customer cancels request" on public.commission_requests for update to authenticated
  using (customer_id = auth.uid() and status = 'pending')
  with check (customer_id = auth.uid() and status = 'cancelled');

-- Commission request <-> tag links
create table public.commission_request_tags (
  request_id uuid not null references public.commission_requests(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (request_id, tag_id)
);
grant select, insert on public.commission_request_tags to authenticated;
grant all on public.commission_request_tags to service_role;
alter table public.commission_request_tags enable row level security;
create policy "Parties view request tags" on public.commission_request_tags for select to authenticated
  using (exists (select 1 from public.commission_requests r where r.id = request_id and (r.customer_id = auth.uid() or r.artist_id = auth.uid())));
create policy "Customers tag own requests" on public.commission_request_tags for insert to authenticated
  with check (exists (select 1 from public.commission_requests r where r.id = request_id and r.customer_id = auth.uid()));

-- Storage policies for the private 'artworks' bucket.
-- Reads are open so guests can view published artwork via signed URLs;
-- writes are limited to the uploader's own folder (<uid>/<file>).
create policy "Anyone can read artwork images" on storage.objects for select to anon, authenticated using (bucket_id = 'artworks');
create policy "Artists upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'artworks' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Artists update own images" on storage.objects for update to authenticated
  using (bucket_id = 'artworks' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Artists delete own images" on storage.objects for delete to authenticated
  using (bucket_id = 'artworks' and (storage.foldername(name))[1] = auth.uid()::text);