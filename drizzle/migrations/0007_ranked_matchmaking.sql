CREATE TABLE public.player_ranks (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  lp integer NOT NULL DEFAULT 0 CHECK (lp >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.player_ranks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Players read own rank" ON public.player_ranks FOR SELECT TO authenticated USING (user_id = auth.uid());
GRANT SELECT ON public.player_ranks TO authenticated;

ALTER TABLE public.matches DROP CONSTRAINT IF EXISTS matches_mode_check;
ALTER TABLE public.matches ADD CONSTRAINT matches_mode_check CHECK (mode IN ('normal','ranked'));
ALTER TABLE public.matchmaking_tickets DROP CONSTRAINT IF EXISTS matchmaking_tickets_mode_check;
ALTER TABLE public.matchmaking_tickets ADD CONSTRAINT matchmaking_tickets_mode_check CHECK (mode IN ('normal','ranked'));
ALTER TABLE public.matchmaking_tickets ADD COLUMN rank_index smallint NOT NULL DEFAULT 1;
ALTER TABLE public.match_players ADD COLUMN rank_index smallint;
ALTER TABLE public.match_players ADD COLUMN placement smallint;
ALTER TABLE public.match_players ADD COLUMN lp_delta integer;

CREATE OR REPLACE FUNCTION public.rank_index_for_lp(p_lp integer)
RETURNS smallint LANGUAGE sql IMMUTABLE SET search_path TO '' AS $$
  SELECT least(25, greatest(0, p_lp) / 100 + 1)::smallint
$$;

CREATE OR REPLACE FUNCTION public.form_ranked_matches()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  v_anchor public.matchmaking_tickets%ROWTYPE;
  v_found boolean;
  v_count integer;
  v_match_id uuid;
BEGIN
  PERFORM pg_advisory_xact_lock(1836217442);
  UPDATE public.matchmaking_tickets t SET status = 'cancelled'
   WHERE t.status = 'queued' AND t.last_seen_at < now() - interval '10 seconds';
  LOOP
    v_found := false;
    FOR v_anchor IN SELECT * FROM public.matchmaking_tickets t
       WHERE t.mode = 'ranked' AND t.status = 'queued' ORDER BY t.queued_at, t.id LOOP
      SELECT count(*) INTO v_count FROM public.matchmaking_tickets t
       WHERE t.mode = 'ranked' AND t.status = 'queued' AND abs(t.rank_index - v_anchor.rank_index) <= 3;
      IF v_count >= 8 OR v_anchor.queued_at <= now() - interval '20 seconds' THEN
        v_found := true; EXIT;
      END IF;
    END LOOP;
    EXIT WHEN NOT v_found;

    INSERT INTO public.matches (mode, seed, starts_at)
    VALUES ('ranked', floor(random() * 2147483647)::integer, now() + interval '5 seconds')
    RETURNING id INTO v_match_id;

    WITH selected AS (
      SELECT t.id, t.user_id, t.queued_at, t.rank_index FROM public.matchmaking_tickets t
       WHERE t.mode = 'ranked' AND t.status = 'queued' AND abs(t.rank_index - v_anchor.rank_index) <= 3
       ORDER BY (t.id = v_anchor.id) DESC, t.queued_at, t.id LIMIT 8 FOR UPDATE SKIP LOCKED
    ), numbered AS (
      SELECT s.*, (row_number() OVER (ORDER BY s.queued_at, s.id) - 1)::smallint AS slot FROM selected s
    ), inserted AS (
      INSERT INTO public.match_players (match_id, user_id, slot, display_name, avatar_id, is_bot, rank_index)
      SELECT v_match_id, n.user_id, n.slot, COALESCE(p.display_name, 'Tamer'), COALESCE(p.avatar_id, 1), false, n.rank_index
        FROM numbered n LEFT JOIN public.profiles p ON p.id = n.user_id
      RETURNING slot
    )
    UPDATE public.matchmaking_tickets t SET status = 'matched', match_id = v_match_id
      FROM selected s WHERE t.id = s.id;

    INSERT INTO public.match_players (match_id, user_id, slot, display_name, avatar_id, is_bot, rank_index)
    SELECT v_match_id, NULL, g::smallint,
      'Bot ' || (ARRAY['Taichi', 'Yamato', 'Sora', 'Koushiro', 'Mimi', 'Jou', 'Takeru', 'Hikari'])[g + 1],
      ((g * 7 + 1) % 65) + 1, true,
      least(25, greatest(1, v_anchor.rank_index + (g % 7) - 3))::smallint
      FROM generate_series((SELECT count(*) FROM public.match_players mp WHERE mp.match_id = v_match_id), 7) AS g;
  END LOOP;
END;
$$;
REVOKE ALL ON FUNCTION public.form_ranked_matches() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.join_matchmaking(p_mode text DEFAULT 'normal'::text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_rank smallint;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF p_mode NOT IN ('normal', 'ranked') THEN RAISE EXCEPTION 'Unsupported matchmaking mode'; END IF;
  PERFORM pg_advisory_xact_lock(1836217442);
  PERFORM public.expire_stale_matches();
  IF EXISTS (
    SELECT 1 FROM public.matchmaking_tickets t JOIN public.matches m ON m.id = t.match_id
     WHERE t.user_id = v_user_id AND t.status = 'matched' AND m.status IN ('countdown', 'playing') AND m.mode = p_mode
  ) THEN RETURN public.matchmaking_state(); END IF;
  -- Joining one queue releases any other queue or abandoned match.
  UPDATE public.matchmaking_tickets t SET status = 'cancelled'
   WHERE t.user_id = v_user_id AND t.status IN ('queued', 'matched');
  INSERT INTO public.player_ranks (user_id) VALUES (v_user_id) ON CONFLICT DO NOTHING;
  SELECT public.rank_index_for_lp(r.lp) INTO v_rank FROM public.player_ranks r WHERE r.user_id = v_user_id;
  INSERT INTO public.matchmaking_tickets (user_id, mode, rank_index) VALUES (v_user_id, p_mode, v_rank);
  PERFORM public.form_normal_matches();
  PERFORM public.form_ranked_matches();
  RETURN public.matchmaking_state();
END;
$$;

CREATE OR REPLACE FUNCTION public.refresh_matchmaking()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  UPDATE public.matchmaking_tickets t SET last_seen_at = now()
   WHERE t.user_id = v_user_id AND t.status = 'queued';
  PERFORM public.form_normal_matches();
  PERFORM public.form_ranked_matches();
  UPDATE public.matches m SET status = 'playing'
   WHERE m.status = 'countdown' AND m.starts_at <= now()
     AND EXISTS (SELECT 1 FROM public.match_players mp WHERE mp.match_id = m.id AND mp.user_id = v_user_id);
  RETURN public.matchmaking_state();
END;
$$;

CREATE OR REPLACE FUNCTION public.matchmaking_state()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_ticket public.matchmaking_tickets%ROWTYPE;
  v_match public.matches%ROWTYPE;
  v_slot smallint;
  v_queue_size integer;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  SELECT t.* INTO v_ticket FROM public.matchmaking_tickets t
   WHERE t.user_id = v_user_id AND t.status IN ('queued', 'matched')
   ORDER BY t.queued_at DESC LIMIT 1;
  IF v_ticket.id IS NULL THEN
    RETURN jsonb_build_object('status', 'idle', 'queueSize', 0, 'players', '[]'::jsonb);
  END IF;
  IF v_ticket.status = 'matched' AND v_ticket.match_id IS NOT NULL THEN
    SELECT m.* INTO v_match FROM public.matches m WHERE m.id = v_ticket.match_id;
    SELECT mp.slot INTO v_slot FROM public.match_players mp
     WHERE mp.match_id = v_match.id AND mp.user_id = v_user_id;
    RETURN jsonb_build_object(
      'status', v_match.status, 'mode', v_match.mode, 'ticketId', v_ticket.id, 'matchId', v_match.id,
      'seed', v_match.seed, 'startsAt', v_match.starts_at, 'slot', v_slot, 'queueSize', 8,
      'players', COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'slot', mp.slot, 'displayName', mp.display_name, 'avatarId', mp.avatar_id,
          'isBot', mp.is_bot, 'hp', mp.hp, 'level', mp.level, 'rankIndex', mp.rank_index
        ) ORDER BY mp.slot)
        FROM public.match_players mp WHERE mp.match_id = v_match.id
      ), '[]'::jsonb)
    );
  END IF;
  SELECT count(*) INTO v_queue_size FROM public.matchmaking_tickets t
   WHERE t.mode = v_ticket.mode AND t.status = 'queued'
     AND (t.mode = 'normal' OR abs(t.rank_index - v_ticket.rank_index) <= 3);
  RETURN jsonb_build_object(
    'status', 'queued', 'mode', v_ticket.mode, 'ticketId', v_ticket.id, 'queueSize', v_queue_size,
    'queuedAt', v_ticket.queued_at, 'expiresAt', v_ticket.queued_at + interval '20 seconds',
    'players', '[]'::jsonb
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.report_ranked_result(p_match_id uuid, p_placement integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_row public.match_players%ROWTYPE;
  v_delta integer;
  v_lp integer;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF p_placement < 1 OR p_placement > 8 THEN RAISE EXCEPTION 'Invalid placement'; END IF;
  SELECT mp.* INTO v_row FROM public.match_players mp JOIN public.matches m ON m.id = mp.match_id
   WHERE mp.match_id = p_match_id AND mp.user_id = v_user_id AND m.mode = 'ranked' FOR UPDATE OF mp;
  IF v_row.match_id IS NULL THEN RAISE EXCEPTION 'Not a ranked match player'; END IF;
  INSERT INTO public.player_ranks (user_id) VALUES (v_user_id) ON CONFLICT DO NOTHING;
  IF v_row.lp_delta IS NULL THEN
    v_delta := (ARRAY[40, 25, 15, 5, -5, -15, -25, -40])[p_placement];
    UPDATE public.match_players SET placement = p_placement, lp_delta = v_delta
     WHERE match_id = p_match_id AND user_id = v_user_id;
    UPDATE public.player_ranks SET lp = greatest(0, lp + v_delta), updated_at = now()
     WHERE user_id = v_user_id;
  ELSE
    v_delta := v_row.lp_delta;
  END IF;
  SELECT r.lp INTO v_lp FROM public.player_ranks r WHERE r.user_id = v_user_id;
  RETURN jsonb_build_object('lpDelta', v_delta, 'lp', v_lp);
END;
$$;
REVOKE ALL ON FUNCTION public.report_ranked_result(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.report_ranked_result(uuid, integer) TO authenticated;