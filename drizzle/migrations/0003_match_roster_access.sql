CREATE OR REPLACE FUNCTION public.is_match_player(_match_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.match_players mp
    WHERE mp.match_id = _match_id AND mp.user_id = (SELECT auth.uid())
  );
$$;
REVOKE EXECUTE ON FUNCTION public.is_match_player(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_match_player(uuid) TO authenticated, service_role;

DROP POLICY "Players read their matches" ON public.matches;
CREATE POLICY "Players read their matches" ON public.matches FOR SELECT TO authenticated
  USING (public.is_match_player(id));

DROP POLICY "Players read their match roster" ON public.match_players;
CREATE POLICY "Players read their match roster" ON public.match_players FOR SELECT TO authenticated
  USING (public.is_match_player(match_id));