CREATE TABLE public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 display_name text NOT NULL DEFAULT 'Tamer' CHECK (char_length(display_name) BETWEEN 1 AND 40),
 avatar_id integer NOT NULL DEFAULT 1 CHECK (avatar_id BETWEEN 1 AND 65),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (display_name, avatar_id) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Players read their profile" ON public.profiles FOR SELECT TO authenticated USING ((select auth.uid()) = id);
CREATE POLICY "Players edit their profile" ON public.profiles FOR UPDATE TO authenticated USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id);
CREATE FUNCTION public.create_player_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 INSERT INTO public.profiles (id, display_name) VALUES (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'display_name'),40),''), 'Tamer'));
 RETURN new;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.create_player_profile() FROM public, anon, authenticated;
CREATE TRIGGER create_player_profile_on_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_player_profile();
INSERT INTO public.profiles (id, display_name) SELECT id, 'Tamer' FROM auth.users ON CONFLICT (id) DO NOTHING;