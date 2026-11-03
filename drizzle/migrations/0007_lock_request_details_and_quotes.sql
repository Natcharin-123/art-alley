ALTER TABLE public.commission_requests
  ADD COLUMN quote_price numeric,
  ADD COLUMN quote_deadline date,
  ADD COLUMN quote_status text NOT NULL DEFAULT 'none',
  ADD COLUMN quote_proposed_at timestamptz,
  ADD COLUMN quote_agreed_at timestamptz;
ALTER TABLE public.commission_requests
  ADD CONSTRAINT commission_requests_quote_status_check CHECK (quote_status IN ('none','proposed','agreed')),
  ADD CONSTRAINT commission_requests_quote_price_check CHECK (quote_price IS NULL OR (quote_price > 0 AND quote_price <= 10000000));

CREATE POLICY "Artist proposes quote on pending request" ON public.commission_requests FOR UPDATE TO authenticated
  USING (artist_id = auth.uid() AND status = 'pending') WITH CHECK (artist_id = auth.uid() AND status = 'pending');
CREATE POLICY "Customer agrees to quote" ON public.commission_requests FOR UPDATE TO authenticated
  USING (customer_id = auth.uid() AND status = 'pending') WITH CHECK (customer_id = auth.uid() AND status = 'pending');

CREATE OR REPLACE FUNCTION public.enforce_request_transition()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  quote_changed boolean;
BEGIN
  IF uid IS NULL THEN RETURN NEW; END IF;
  IF NEW.customer_id IS DISTINCT FROM OLD.customer_id OR NEW.artist_id IS DISTINCT FROM OLD.artist_id THEN
    RAISE EXCEPTION 'Request parties cannot change';
  END IF;
  -- Original request details are locked after submission.
  IF NEW.description IS DISTINCT FROM OLD.description
     OR NEW.budget IS DISTINCT FROM OLD.budget
     OR NEW.deadline IS DISTINCT FROM OLD.deadline
     OR NEW.art_type IS DISTINCT FROM OLD.art_type
     OR NEW.delivery_method IS DISTINCT FROM OLD.delivery_method
     OR NEW.reference_image_path IS DISTINCT FROM OLD.reference_image_path
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Original request details cannot be changed';
  END IF;
  IF NEW.quote_proposed_at IS DISTINCT FROM OLD.quote_proposed_at
     OR NEW.quote_agreed_at IS DISTINCT FROM OLD.quote_agreed_at THEN
    RAISE EXCEPTION 'Quote timestamps are set automatically';
  END IF;

  quote_changed := NEW.quote_price IS DISTINCT FROM OLD.quote_price
    OR NEW.quote_deadline IS DISTINCT FROM OLD.quote_deadline;

  -- Artist proposes or revises a quote (pending only). Any revision needs a new agreement.
  IF quote_changed OR (NEW.quote_status IS DISTINCT FROM OLD.quote_status AND NEW.quote_status = 'proposed') THEN
    IF uid <> OLD.artist_id OR OLD.status <> 'pending' OR NEW.status <> 'pending' THEN
      RAISE EXCEPTION 'Only the artist can propose a quote on a pending request';
    END IF;
    IF NEW.quote_price IS NULL THEN RAISE EXCEPTION 'Quote needs a price'; END IF;
    NEW.quote_status := 'proposed';
    NEW.quote_proposed_at := now();
    NEW.quote_agreed_at := NULL;
    RETURN NEW;
  END IF;

  -- Customer agrees to the current quote.
  IF NEW.quote_status IS DISTINCT FROM OLD.quote_status THEN
    IF uid = OLD.customer_id AND OLD.status = 'pending' AND NEW.status = 'pending'
       AND OLD.quote_status = 'proposed' AND NEW.quote_status = 'agreed' THEN
      NEW.quote_agreed_at := now();
      RETURN NEW;
    END IF;
    RAISE EXCEPTION 'Quote change not allowed';
  END IF;

  IF NEW.status = OLD.status THEN RETURN NEW; END IF;
  IF uid = OLD.artist_id AND (
       (OLD.status = 'pending' AND NEW.status = 'accepted' AND OLD.quote_status = 'agreed') OR
       (OLD.status = 'pending' AND NEW.status = 'declined') OR
       (OLD.status = 'accepted' AND NEW.status = 'delivered')) THEN RETURN NEW; END IF;
  IF uid = OLD.customer_id AND (
       (OLD.status = 'pending' AND NEW.status = 'cancelled') OR
       (OLD.status = 'delivered' AND NEW.status = 'completed')) THEN RETURN NEW; END IF;
  IF uid = OLD.artist_id AND OLD.status = 'pending' AND NEW.status = 'accepted' THEN
    RAISE EXCEPTION 'The customer must agree to a quote before the artist can accept';
  END IF;
  RAISE EXCEPTION 'Status change % -> % not allowed', OLD.status, NEW.status;
END $$;

-- Tags can only be attached right after the request is created, while still pending.
DROP POLICY "Customers tag own requests" ON public.commission_request_tags;
CREATE POLICY "Customers tag own new requests" ON public.commission_request_tags FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.commission_requests r
    WHERE r.id = request_id AND r.customer_id = auth.uid() AND r.status = 'pending'
      AND r.quote_status = 'none' AND r.created_at > now() - interval '10 minutes'));