ALTER TABLE public.artist_profiles ADD COLUMN art_types text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.artist_profiles ADD CONSTRAINT artist_profiles_art_types_check CHECK (art_types <@ ARRAY['traditional','digital']::text[]);

CREATE TABLE public.artist_profile_tags (
  artist_id uuid NOT NULL REFERENCES public.artist_profiles(user_id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (artist_id, tag_id)
);
GRANT SELECT ON public.artist_profile_tags TO anon;
GRANT SELECT, INSERT, DELETE ON public.artist_profile_tags TO authenticated;
GRANT ALL ON public.artist_profile_tags TO service_role;
ALTER TABLE public.artist_profile_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Artist tags are public" ON public.artist_profile_tags FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Artists add own tags" ON public.artist_profile_tags FOR INSERT TO authenticated WITH CHECK (artist_id = auth.uid());
CREATE POLICY "Artists remove own tags" ON public.artist_profile_tags FOR DELETE TO authenticated USING (artist_id = auth.uid());

ALTER TABLE public.artworks ADD COLUMN purpose text NOT NULL DEFAULT 'for_sale';
ALTER TABLE public.artworks ADD CONSTRAINT artworks_purpose_check CHECK (purpose IN ('for_sale','portfolio'));

DROP POLICY "Customers send inquiries on published work" ON public.purchase_inquiries;
CREATE POLICY "Customers send inquiries on published work" ON public.purchase_inquiries FOR INSERT TO authenticated
  WITH CHECK (customer_id = auth.uid() AND artist_id <> auth.uid() AND EXISTS (
    SELECT 1 FROM public.artworks a WHERE a.id = purchase_inquiries.artwork_id AND a.artist_id = purchase_inquiries.artist_id
      AND a.status = 'published' AND a.purpose = 'for_sale' AND a.availability <> 'unavailable'));

DROP POLICY "Customers create requests" ON public.commission_requests;
CREATE POLICY "Customers create requests" ON public.commission_requests FOR INSERT TO authenticated
  WITH CHECK (customer_id = auth.uid() AND artist_id <> auth.uid() AND EXISTS (
    SELECT 1 FROM public.artist_profiles p WHERE p.user_id = commission_requests.artist_id AND p.commission_open));