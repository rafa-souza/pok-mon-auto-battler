CREATE OR REPLACE FUNCTION public.leave_matchmaking()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  UPDATE public.matchmaking_tickets t SET status = 'cancelled'
   WHERE t.user_id = v_user_id AND t.status IN ('queued', 'matched');
  RETURN public.matchmaking_state();
END;
$$;