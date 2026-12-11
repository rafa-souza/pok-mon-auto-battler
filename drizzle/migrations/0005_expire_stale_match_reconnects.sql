CREATE OR REPLACE FUNCTION public.expire_stale_matches()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
BEGIN
  UPDATE public.matches m SET status = 'finished'
   WHERE (m.status = 'countdown' AND m.starts_at < now() - interval '1 minute')
      OR (m.status = 'playing' AND m.starts_at < now() - interval '45 minutes');
  UPDATE public.matchmaking_tickets t SET status = 'cancelled'
    FROM public.matches m
   WHERE t.match_id = m.id AND t.status = 'matched' AND m.status = 'finished';
END;
$$;
REVOKE ALL ON FUNCTION public.expire_stale_matches() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.join_matchmaking(p_mode text DEFAULT 'normal'::text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF p_mode <> 'normal' THEN RAISE EXCEPTION 'Unsupported matchmaking mode'; END IF;
  PERFORM pg_advisory_xact_lock(1836217442);
  PERFORM public.expire_stale_matches();
  IF EXISTS (
    SELECT 1 FROM public.matchmaking_tickets t JOIN public.matches m ON m.id = t.match_id
     WHERE t.user_id = v_user_id AND t.status = 'matched' AND m.status IN ('countdown', 'playing')
  ) THEN RETURN public.matchmaking_state(); END IF;
  UPDATE public.matchmaking_tickets t SET status = 'cancelled'
   WHERE t.user_id = v_user_id AND t.status = 'queued';
  INSERT INTO public.matchmaking_tickets (user_id, mode) VALUES (v_user_id, p_mode);
  PERFORM public.form_normal_matches();
  RETURN public.matchmaking_state();
END;
$$;

SELECT public.expire_stale_matches();