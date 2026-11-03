CREATE TABLE public.favorite_artists (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  artist_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, artist_id)
);
GRANT SELECT, INSERT, DELETE ON public.favorite_artists TO authenticated;
GRANT ALL ON public.favorite_artists TO service_role;
ALTER TABLE public.favorite_artists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own favorite artists" ON public.favorite_artists FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users add own favorite artists" ON public.favorite_artists FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND artist_id <> auth.uid());
CREATE POLICY "Users remove own favorite artists" ON public.favorite_artists FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Completion workflow: accepted -> delivered (artist) -> completed (customer confirms receipt)
CREATE POLICY "Artist marks accepted request delivered" ON public.commission_requests FOR UPDATE TO authenticated
  USING (artist_id = auth.uid() AND status = 'accepted') WITH CHECK (artist_id = auth.uid() AND status = 'delivered');
CREATE POLICY "Customer confirms delivered request" ON public.commission_requests FOR UPDATE TO authenticated
  USING (customer_id = auth.uid() AND status = 'delivered') WITH CHECK (customer_id = auth.uid() AND status = 'completed');

CREATE OR REPLACE FUNCTION public.enforce_request_transition()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN RETURN NEW; END IF;
  IF NEW.customer_id <> OLD.customer_id OR NEW.artist_id <> OLD.artist_id THEN
    RAISE EXCEPTION 'Request parties cannot change';
  END IF;
  IF NEW.status = OLD.status THEN RETURN NEW; END IF;
  IF uid = OLD.artist_id AND (
       (OLD.status = 'pending' AND NEW.status IN ('accepted','declined')) OR
       (OLD.status = 'accepted' AND NEW.status = 'delivered')) THEN RETURN NEW; END IF;
  IF uid = OLD.customer_id AND (
       (OLD.status = 'pending' AND NEW.status = 'cancelled') OR
       (OLD.status = 'delivered' AND NEW.status = 'completed')) THEN RETURN NEW; END IF;
  RAISE EXCEPTION 'Status change % -> % not allowed', OLD.status, NEW.status;
END $$;
CREATE TRIGGER commission_requests_transition BEFORE UPDATE ON public.commission_requests
  FOR EACH ROW EXECUTE FUNCTION public.enforce_request_transition();

CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL UNIQUE REFERENCES public.commission_requests(id),
  customer_id uuid NOT NULL REFERENCES public.profiles(id),
  artist_id uuid NOT NULL REFERENCES public.profiles(id),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body text NOT NULL DEFAULT '' CHECK (char_length(body) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (customer_id <> artist_id)
);
GRANT SELECT ON public.reviews TO anon;
GRANT SELECT, INSERT ON public.reviews TO authenticated;
GRANT UPDATE (rating, body, updated_at) ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reviews are public" ON public.reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Customers review completed commissions" ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (customer_id = auth.uid() AND artist_id <> auth.uid() AND EXISTS (
    SELECT 1 FROM public.commission_requests r
    WHERE r.id = reviews.request_id AND r.customer_id = auth.uid()
      AND r.artist_id = reviews.artist_id AND r.status = 'completed'));
CREATE POLICY "Customers edit own reviews" ON public.reviews FOR UPDATE TO authenticated
  USING (customer_id = auth.uid()) WITH CHECK (customer_id = auth.uid());