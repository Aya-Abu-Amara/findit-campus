CREATE OR REPLACE FUNCTION public.is_university_email()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT coalesce(lower(auth.jwt() ->> 'email') ~ '^[^@[:space:]]+@([a-z0-9-]+\.)*asu\.edu\.jo$', false)
$$;
REVOKE EXECUTE ON FUNCTION public.is_university_email() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_university_email() TO authenticated, service_role;

CREATE TABLE public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  owner_email text NOT NULL DEFAULT '',
  item_name text NOT NULL CHECK (char_length(btrim(item_name)) BETWEEN 1 AND 60),
  description text NOT NULL CHECK (char_length(btrim(description)) BETWEEN 1 AND 300),
  location text NOT NULL CHECK (char_length(btrim(location)) BETWEEN 1 AND 80),
  lost_date date NOT NULL,
  image_path text,
  status text NOT NULL DEFAULT 'lost' CHECK (status IN ('lost', 'found')),
  created_at timestamptz NOT NULL DEFAULT now(),
  found_at timestamptz,
  CONSTRAINT reports_found_at_matches_status CHECK ((status = 'found') = (found_at IS NOT NULL))
);
CREATE INDEX reports_created_at_idx ON public.reports (created_at DESC);
CREATE INDEX reports_user_id_idx ON public.reports (user_id);

GRANT SELECT, INSERT, UPDATE ON public.reports TO authenticated;
GRANT ALL ON public.reports TO service_role;

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "University students can view live reports"
ON public.reports FOR SELECT TO authenticated
USING (
  public.is_university_email()
  AND (
    (status = 'lost' AND created_at > now() - interval '5 days')
    OR (status = 'found' AND found_at > now() - interval '24 hours')
  )
);

CREATE POLICY "University students can add their own reports"
ON public.reports FOR INSERT TO authenticated
WITH CHECK (public.is_university_email() AND user_id = auth.uid());

CREATE POLICY "Owners can update their own reports"
ON public.reports FOR UPDATE TO authenticated
USING (public.is_university_email() AND user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.reports_before_insert()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    NEW.user_id := auth.uid();
    NEW.owner_email := lower(auth.jwt() ->> 'email');
    NEW.status := 'lost';
    NEW.created_at := now();
    NEW.found_at := NULL;
    IF NEW.image_path IS NOT NULL AND NEW.image_path NOT LIKE auth.uid()::text || '/%' THEN
      RAISE EXCEPTION 'The photo must belong to the student adding the report.';
    END IF;
  END IF;
  IF NEW.lost_date > (now() + interval '1 day')::date THEN
    RAISE EXCEPTION 'The lost date cannot be in the future.';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.reports_before_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    NEW.id := OLD.id;
    NEW.user_id := OLD.user_id;
    NEW.owner_email := OLD.owner_email;
    NEW.created_at := OLD.created_at;
    NEW.image_path := OLD.image_path;
    IF OLD.status = 'found' THEN
      NEW.status := 'found';
      NEW.found_at := OLD.found_at;
    ELSIF NEW.status = 'found' THEN
      NEW.found_at := now();
    ELSE
      NEW.found_at := NULL;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.reports_before_insert() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.reports_before_update() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER reports_before_insert BEFORE INSERT ON public.reports
FOR EACH ROW EXECUTE FUNCTION public.reports_before_insert();
CREATE TRIGGER reports_before_update BEFORE UPDATE ON public.reports
FOR EACH ROW EXECUTE FUNCTION public.reports_before_update();

CREATE POLICY "University students can view report photos"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'report-images' AND public.is_university_email());

CREATE POLICY "Students can upload photos to their own folder"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'report-images'
  AND public.is_university_email()
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Students can remove their own photos"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'report-images' AND (storage.foldername(name))[1] = auth.uid()::text);