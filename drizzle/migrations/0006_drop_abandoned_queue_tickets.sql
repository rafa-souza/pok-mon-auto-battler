CREATE OR REPLACE FUNCTION public.form_normal_matches()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $function$
DECLARE
  v_count integer;
  v_oldest timestamptz;
  v_match_id uuid;
BEGIN
  PERFORM pg_advisory_xact_lock(1836217442);
  UPDATE public.matchmaking_tickets t SET status = 'cancelled'
   WHERE t.status = 'queued' AND t.last_seen_at < now() - interval '10 seconds';
  LOOP
    SELECT count(*), min(t.queued_at) INTO v_count, v_oldest
      FROM public.matchmaking_tickets t
     WHERE t.mode = 'normal' AND t.status = 'queued';
    EXIT WHEN v_count = 0;
    EXIT WHEN v_count < 8 AND v_oldest > now() - interval '20 seconds';

    INSERT INTO public.matches (mode, seed, starts_at)
    VALUES ('normal', floor(random() * 2147483647)::integer, now() + interval '5 seconds')
    RETURNING id INTO v_match_id;

    WITH selected AS (
      SELECT t.id, t.user_id, t.queued_at FROM public.matchmaking_tickets t
       WHERE t.mode = 'normal' AND t.status = 'queued'
       ORDER BY t.queued_at, t.id LIMIT 8 FOR UPDATE SKIP LOCKED
    ), numbered AS (
      SELECT s.*, (row_number() OVER (ORDER BY s.queued_at, s.id) - 1)::smallint AS slot FROM selected s
    ), inserted AS (
      INSERT INTO public.match_players (match_id, user_id, slot, display_name, avatar_id, is_bot)
      SELECT v_match_id, n.user_id, n.slot, COALESCE(p.display_name, 'Tamer'), COALESCE(p.avatar_id, 1), false
        FROM numbered n LEFT JOIN public.profiles p ON p.id = n.user_id
      RETURNING slot
    )
    UPDATE public.matchmaking_tickets t SET status = 'matched', match_id = v_match_id
      FROM selected s WHERE t.id = s.id;

    INSERT INTO public.match_players (match_id, user_id, slot, display_name, avatar_id, is_bot)
    SELECT v_match_id, NULL, g::smallint,
      'Bot ' || (ARRAY['Taichi', 'Yamato', 'Sora', 'Koushiro', 'Mimi', 'Jou', 'Takeru', 'Hikari'])[g + 1],
      ((g * 7 + 1) % 65) + 1, true
      FROM generate_series((SELECT count(*) FROM public.match_players mp WHERE mp.match_id = v_match_id), 7) AS g;
  END LOOP;
END;
$function$;