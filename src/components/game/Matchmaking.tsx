import { useCallback, useEffect, useRef, useState } from "react";
import { Check, LoaderCircle, Search, Shield, Swords, X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  joinMatchmaking,
  leaveMatchmaking,
  refreshMatchmaking,
} from "@/game/matchmaking.functions";
import {
  lobbySecondsRemaining,
  MATCH_SIZE,
  queueSecondsRemaining,
  readyMatch,
  type MatchmakingState,
} from "@/game/matchmaking";
import { Sprite } from "./bits";

const EMPTY: MatchmakingState = { status: "idle", queueSize: 0, players: [] };

export function Matchmaking({
  userId,
  open,
  onClose,
  onStart,
}: {
  userId: string;
  open: boolean;
  onClose: () => void;
  onStart: (match: NonNullable<ReturnType<typeof readyMatch>>) => void;
}) {
  const [state, setState] = useState<MatchmakingState>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  const started = useRef<string | null>(null);
  const join = useServerFn(joinMatchmaking);
  const refresh = useServerFn(refreshMatchmaking);
  const leave = useServerFn(leaveMatchmaking);

  const poll = useCallback(async () => {
    try {
      const next = await refresh();
      setState(next);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Connection interrupted.");
    }
  }, [refresh]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setState(EMPTY);
    setError(null);
    setBusy(true);
    started.current = null;
    void join({ data: { mode: "normal" } })
      .then((next) => { if (active) setState(next); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Could not join matchmaking."); })
      .finally(() => { if (active) setBusy(false); });
    const pollId = window.setInterval(() => { if (active) void poll(); }, 1000);
    const clockId = window.setInterval(() => { if (active) setNow(Date.now()); }, 250);
    return () => {
      active = false;
      window.clearInterval(pollId);
      window.clearInterval(clockId);
    };
  }, [open, join, poll]);

  useEffect(() => {
    if (!open) return;
    const channel = supabase
      .channel(`queue-${userId}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "matchmaking_tickets", filter: `user_id=eq.${userId}` }, () => { void poll(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [open, userId, poll]);

  useEffect(() => {
    if (!open || !state.matchId) return;
    const matchId = state.matchId;
    const channel = supabase
      .channel(`match-${matchId}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "matches", filter: `id=eq.${matchId}` }, () => { void poll(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [open, state.matchId, poll]);

  const match = readyMatch(state);
  useEffect(() => {
    if (!match || started.current === match.matchId) return;
    started.current = match.matchId;
    onStart({
      ...match,
      players: match.players.map((player) => ({
        ...player,
        displayName: player.isBot ? player.displayName.replace(/^Bot\s+/i, "") : player.displayName,
      })),
    });
  }, [match, onStart]);

  const cancel = async () => {
    setBusy(true);
    try { await leave(); } catch { /* Closing locally is still safer than trapping the player. */ }
    setBusy(false);
    onClose();
  };

  const queued = state.status === "queued" || state.status === "idle";
  const seconds = queued ? queueSecondsRemaining(state.expiresAt, now) : lobbySecondsRemaining(state.startsAt, now);

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && queued) void cancel(); }}>
      <DialogContent className="matchmaking-panel max-w-2xl overflow-hidden border-accent/50 p-0 [&>button]:hidden">
        <div className="matchmaking-grid" aria-hidden="true" />
        <div className="relative p-6 md:p-8">
          <DialogHeader className="text-center">
            <p className="digi-code text-[10px]">FILE ISLAND · NORMAL MATCH</p>
            <DialogTitle className="digi-title font-display text-3xl md:text-4xl">
              {queued ? "Searching for tamers" : "Match found"}
            </DialogTitle>
            <DialogDescription className="mx-auto max-w-md">
              {queued
                ? "Eight tamers launch immediately once the lobby is full."
                : "The lobby is synchronized. Live opponent board syncing is the next online milestone."}
            </DialogDescription>
          </DialogHeader>

          {queued ? (
            <div className="mt-7 flex flex-col items-center">
              <div className="queue-radar"><Search className="h-8 w-8" /></div>
              <div className="mt-5 font-display text-4xl text-accent tabular-nums">{state.queueSize}<span className="text-xl text-muted-foreground"> / {MATCH_SIZE}</span></div>
              <p className="mt-1 text-sm text-muted-foreground">Tamers ready</p>
              <div className="mt-5 flex items-center gap-2 rounded-full border border-border bg-background/70 px-4 py-2 text-sm">
                {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <span className="h-2 w-2 rounded-full bg-accent" />}
                Match starts in <strong className="text-foreground tabular-nums">{seconds}s</strong>
              </div>
            </div>
          ) : (
            <div className="mt-6">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {state.players.map((player) => (
                  <div key={player.slot} className="match-player" data-you={player.slot === state.slot}>
                    <Sprite id={player.avatarId} star={1} size={50} />
                    <span className="mt-1 max-w-full truncate text-xs font-semibold">{player.isBot ? player.displayName.replace(/^Bot\s+/i, "") : player.displayName}</span>
                    <span className="mt-1 flex items-center gap-1 text-[10px] uppercase tracking-wide text-muted-foreground">
                      {player.slot === state.slot ? <><Check className="h-3 w-3 text-hp" /> You</> : <><Shield className="h-3 w-3 text-accent" /> Tamer</>}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-center gap-3 text-center">
                <Swords className="h-5 w-5 text-primary" />
                <span className="text-sm text-muted-foreground">Battle begins in</span>
                <strong className="font-display text-3xl text-gold tabular-nums">{seconds}</strong>
              </div>
            </div>
          )}

          {error && <p role="alert" className="mt-5 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-center text-sm text-destructive">{error}</p>}
          <div className="mt-6 flex justify-center gap-2">
            {error && queued && <Button onClick={() => { setError(null); void poll(); }}>Retry connection</Button>}
            {queued && <Button variant="secondary" disabled={busy} onClick={() => void cancel()}><X /> Cancel search</Button>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
