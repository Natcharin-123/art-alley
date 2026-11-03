ALTER TABLE public.reviews ADD COLUMN is_test boolean NOT NULL DEFAULT false;
ALTER TABLE public.commission_requests ADD COLUMN is_test boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.reviews.is_test IS 'Test record: excluded from public ratings and review lists.';
COMMENT ON COLUMN public.commission_requests.is_test IS 'Test record: labelled as a test to its participants.';

CREATE OR REPLACE FUNCTION public.lock_test_flag()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NEW.is_test IS DISTINCT FROM OLD.is_test THEN
    RAISE EXCEPTION 'Test flag cannot be changed';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER reviews_lock_test_flag BEFORE UPDATE ON public.reviews FOR EACH ROW EXECUTE FUNCTION public.lock_test_flag();
CREATE TRIGGER requests_lock_test_flag BEFORE UPDATE ON public.commission_requests FOR EACH ROW EXECUTE FUNCTION public.lock_test_flag();