REVOKE UPDATE ON public.purchase_inquiries FROM authenticated;
GRANT UPDATE (status) ON public.purchase_inquiries TO authenticated;