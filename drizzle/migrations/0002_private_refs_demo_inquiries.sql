-- P1: reference images readable only by the two parties of the request
DROP POLICY IF EXISTS "Anyone can read artwork images" ON storage.objects;
CREATE POLICY "Anyone can read artwork images" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'artworks' AND coalesce((storage.foldername(name))[2], '') <> 'references');
CREATE POLICY "Request parties read reference images" ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'artworks'
    AND (storage.foldername(name))[2] = 'references'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR EXISTS (
        SELECT 1 FROM public.commission_requests r
        WHERE r.reference_image_path = storage.objects.name
          AND (r.customer_id = auth.uid() OR r.artist_id = auth.uid())
      )
    )
  );

-- P3: demo labeling, availability, Thai tag names
ALTER TABLE public.profiles ADD COLUMN is_demo boolean NOT NULL DEFAULT false;
ALTER TABLE public.artworks ADD COLUMN is_demo boolean NOT NULL DEFAULT false;
ALTER TABLE public.artworks ADD COLUMN availability text NOT NULL DEFAULT 'available'
  CHECK (availability IN ('available', 'reserved', 'unavailable'));
ALTER TABLE public.tags ADD COLUMN name_th text;

-- P4: purchase inquiries (not sales)
CREATE TABLE public.purchase_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artwork_id uuid NOT NULL REFERENCES public.artworks(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  artist_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 2000),
  contact text NOT NULL DEFAULT '' CHECK (char_length(contact) <= 200),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'replied', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX purchase_inquiries_artist_idx ON public.purchase_inquiries(artist_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE ON public.purchase_inquiries TO authenticated;
GRANT ALL ON public.purchase_inquiries TO service_role;
ALTER TABLE public.purchase_inquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Parties view inquiries" ON public.purchase_inquiries FOR SELECT TO authenticated
  USING (customer_id = auth.uid() OR artist_id = auth.uid());
CREATE POLICY "Customers send inquiries on published work" ON public.purchase_inquiries FOR INSERT TO authenticated
  WITH CHECK (
    customer_id = auth.uid() AND artist_id <> auth.uid()
    AND EXISTS (SELECT 1 FROM public.artworks a WHERE a.id = artwork_id AND a.artist_id = purchase_inquiries.artist_id AND a.status = 'published')
  );
CREATE POLICY "Artists update inquiry status" ON public.purchase_inquiries FOR UPDATE TO authenticated
  USING (artist_id = auth.uid()) WITH CHECK (artist_id = auth.uid());