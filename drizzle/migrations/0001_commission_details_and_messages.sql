ALTER TABLE public.commission_requests
  ADD COLUMN art_type text CHECK (art_type IS NULL OR art_type IN ('traditional','digital')),
  ADD COLUMN delivery_method text CHECK (delivery_method IS NULL OR delivery_method IN ('digital_file','physical_shipping','pickup')),
  ADD COLUMN reference_image_path text;

CREATE TABLE public.request_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.commission_requests(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX request_messages_request_idx ON public.request_messages(request_id, created_at);
GRANT SELECT, INSERT ON public.request_messages TO authenticated;
GRANT ALL ON public.request_messages TO service_role;
ALTER TABLE public.request_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Parties read request messages" ON public.request_messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.commission_requests r WHERE r.id = request_id AND (r.customer_id = auth.uid() OR r.artist_id = auth.uid())));
CREATE POLICY "Parties post while request is open" ON public.request_messages FOR INSERT TO authenticated
  WITH CHECK (sender_id = auth.uid() AND EXISTS (SELECT 1 FROM public.commission_requests r WHERE r.id = request_id AND r.status IN ('pending','accepted') AND (r.customer_id = auth.uid() OR r.artist_id = auth.uid())));