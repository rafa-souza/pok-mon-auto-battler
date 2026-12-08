CREATE TABLE public.matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mode text NOT NULL DEFAULT 'normal' CHECK (mode IN ('normal')),
  status text NOT NULL DEFAULT 'countdown' CHECK (status IN ('countdown', 'playing', 'finished')),
  seed integer NOT NULL CHECK (seed BETWEEN 0 AND 2147483647),
  starts_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.matches TO authenticated;
GRANT ALL ON public.matches TO service_role;

CREATE TABLE public.matchmaking_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  mode text NOT NULL DEFAULT 'normal' CHECK (mode IN ('normal')),
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'matched', 'cancelled')),
  match_id uuid REFERENCES public.matches(id),
  queued_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX one_active_matchmaking_ticket ON public.matchmaking_tickets (user_id) WHERE status = 'queued';
CREATE INDEX matchmaking_queue_order ON public.matchmaking_tickets (mode, status, queued_at);
GRANT SELECT ON public.matchmaking_tickets TO authenticated;
GRANT ALL ON public.matchmaking_tickets TO service_role;

CREATE TABLE public.match_players (
  match_id uuid NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  user_id uuid,
  slot smallint NOT NULL CHECK (slot BETWEEN 0 AND 7),
  display_name text NOT NULL,
  avatar_id integer NOT NULL DEFAULT 1,
  is_bot boolean NOT NULL DEFAULT false,
  hp smallint NOT NULL DEFAULT 100,
  level smallint NOT NULL DEFAULT 1,
  board jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (match_id, slot),
  UNIQUE (match_id, user_id)
);
GRANT SELECT ON public.match_players TO authenticated;
GRANT ALL ON public.match_players TO service_role;

ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matchmaking_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_players ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Players read their matches" ON public.matches FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.match_players mp WHERE mp.match_id = id AND mp.user_id = (SELECT auth.uid())));
CREATE POLICY "Players read their queue ticket" ON public.matchmaking_tickets FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Players read their match roster" ON public.match_players FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.match_players own WHERE own.match_id = match_players.match_id AND own.user_id = (SELECT auth.uid())));

CREATE OR REPLACE FUNCTION public.matchmaking_state()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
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
      'status', v_match.status,
      'ticketId', v_ticket.id,
      'matchId', v_match.id,
      'seed', v_match.seed,
      'startsAt', v_match.starts_at,
      'slot', v_slot,
      'queueSize', 8,
      'players', COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'slot', mp.slot, 'displayName', mp.display_name, 'avatarId', mp.avatar_id,
          'isBot', mp.is_bot, 'hp', mp.hp, 'level', mp.level
        ) ORDER BY mp.slot)
        FROM public.match_players mp WHERE mp.match_id = v_match.id
      ), '[]'::jsonb)
    );
  END IF;

  SELECT count(*) INTO v_queue_size FROM public.matchmaking_tickets t
   WHERE t.mode = v_ticket.mode AND t.status = 'queued';
  RETURN jsonb_build_object(
    'status', 'queued', 'ticketId', v_ticket.id, 'queueSize', v_queue_size,
    'queuedAt', v_ticket.queued_at, 'expiresAt', v_ticket.queued_at + interval '20 seconds',
    'players', '[]'::jsonb
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.form_normal_matches()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_count integer;
  v_oldest timestamptz;
  v_match_id uuid;
BEGIN
  PERFORM pg_advisory_xact_lock(1836217442);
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
$$;

CREATE OR REPLACE FUNCTION public.join_matchmaking(p_mode text DEFAULT 'normal')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF p_mode <> 'normal' THEN RAISE EXCEPTION 'Unsupported matchmaking mode'; END IF;
  IF EXISTS (
    SELECT 1 FROM public.matchmaking_tickets t JOIN public.matches m ON m.id = t.match_id
     WHERE t.user_id = v_user_id AND t.status = 'matched' AND m.status IN ('countdown', 'playing')
  ) THEN RETURN public.matchmaking_state(); END IF;

  PERFORM pg_advisory_xact_lock(1836217442);
  UPDATE public.matchmaking_tickets t SET status = 'cancelled'
   WHERE t.user_id = v_user_id AND t.status = 'queued';
  INSERT INTO public.matchmaking_tickets (user_id, mode) VALUES (v_user_id, p_mode);
  PERFORM public.form_normal_matches();
  RETURN public.matchmaking_state();
END;
$$;

CREATE OR REPLACE FUNCTION public.refresh_matchmaking()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  UPDATE public.matchmaking_tickets t SET last_seen_at = now()
   WHERE t.user_id = v_user_id AND t.status = 'queued';
  PERFORM public.form_normal_matches();
  UPDATE public.matches m SET status = 'playing'
   WHERE m.status = 'countdown' AND m.starts_at <= now()
     AND EXISTS (SELECT 1 FROM public.match_players mp WHERE mp.match_id = m.id AND mp.user_id = v_user_id);
  RETURN public.matchmaking_state();
END;
$$;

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
   WHERE t.user_id = v_user_id AND t.status = 'queued';
  RETURN public.matchmaking_state();
END;
$$;

REVOKE EXECUTE ON FUNCTION public.matchmaking_state() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.form_normal_matches() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.join_matchmaking(text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.refresh_matchmaking() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.leave_matchmaking() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.matchmaking_state() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.form_normal_matches() TO service_role;
GRANT EXECUTE ON FUNCTION public.join_matchmaking(text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.refresh_matchmaking() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.leave_matchmaking() TO authenticated, service_role;

ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;
ALTER PUBLICATION supabase_realtime ADD TABLE public.match_players;
ALTER PUBLICATION supabase_realtime ADD TABLE public.matchmaking_tickets;