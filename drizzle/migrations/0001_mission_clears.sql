CREATE TABLE public.mission_clears (
  user_id uuid NOT NULL,
  mission_id text NOT NULL CHECK (mission_id IN ('devimon','etemon','myotismon')),
  star smallint NOT NULL CHECK (star BETWEEN 1 AND 3),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, mission_id)
);
GRANT SELECT, INSERT, UPDATE ON public.mission_clears TO authenticated;
GRANT ALL ON public.mission_clears TO service_role;
ALTER TABLE public.mission_clears ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Players read own clears" ON public.mission_clears FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Players add own clears" ON public.mission_clears FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Players update own clears" ON public.mission_clears FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);