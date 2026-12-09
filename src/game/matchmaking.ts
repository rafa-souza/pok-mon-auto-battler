import { z } from "zod";

export const MATCH_SIZE = 8;
export const QUEUE_TIMEOUT_SECONDS = 20;
export const LOBBY_COUNTDOWN_SECONDS = 5;

const matchPlayerSchema = z.object({
  slot: z.number().int().min(0).max(MATCH_SIZE - 1),
  displayName: z.string(),
  avatarId: z.number().int().min(1).max(65),
  isBot: z.boolean(),
  hp: z.number().int(),
  level: z.number().int(),
});

export const matchmakingStateSchema = z.object({
  status: z.enum(["idle", "queued", "countdown", "playing", "finished"]),
  ticketId: z.string().uuid().optional(),
  matchId: z.string().uuid().optional(),
  seed: z.number().int().nonnegative().optional(),
  startsAt: z.string().optional(),
  queuedAt: z.string().optional(),
  expiresAt: z.string().optional(),
  slot: z.number().int().min(0).max(MATCH_SIZE - 1).optional(),
  queueSize: z.number().int().nonnegative(),
  players: z.array(matchPlayerSchema),
});

export type MatchPlayer = z.infer<typeof matchPlayerSchema>;
export type MatchmakingState = z.infer<typeof matchmakingStateSchema>;

export function queueSecondsRemaining(expiresAt: string | undefined, now: number) {
  if (!expiresAt) return QUEUE_TIMEOUT_SECONDS;
  return Math.max(0, Math.min(QUEUE_TIMEOUT_SECONDS, Math.ceil((Date.parse(expiresAt) - now) / 1000)));
}

export function lobbySecondsRemaining(startsAt: string | undefined, now: number) {
  if (!startsAt) return LOBBY_COUNTDOWN_SECONDS;
  return Math.max(0, Math.ceil((Date.parse(startsAt) - now) / 1000));
}

export function readyMatch(state: MatchmakingState) {
  return state.status === "playing" &&
    state.matchId != null && state.seed != null && state.slot != null &&
    state.players.length === MATCH_SIZE
    ? {
        matchId: state.matchId,
        seed: state.seed,
        slot: state.slot,
        players: state.players,
      }
    : null;
}
